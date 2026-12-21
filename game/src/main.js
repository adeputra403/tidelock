// FILE: main.js
// Boot and the one loop for Gearhouse. Fixed 1/60 s steps, pure rendering,
// pointer and keyboard routing, and the deterministic verification hooks
// (advanceTime, render_game_to_text). ?shot=hero|dial|flood|casebook|w1|w2|w3
// stages the screenshot scenes; ?shift=N starts at shift N.
var TL = window.TL || (window.TL = {});

TL.buttons = [];
TL.stagedGlow = null;

TL.boot = function () {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var built = TL.buildAllShifts();
  var shifts = built.shifts, proofs = built.proofs;

  var params = new URLSearchParams(window.location.search);
  var shot = params.get("shot");
  var meta, state;
  if (shot) {
    var staged = TL.stageShot(shot, shifts, proofs);
    state = staged.s; meta = staged.meta;
  } else {
    meta = TL.loadMeta();
    meta.solverOk = proofs.filter(function (p) { return p.ok; }).length;
    var startIdx = TL.clamp(parseInt(params.get("shift") || "1", 10) - 1, 0, 23);
    state = TL.newShiftState(shifts[startIdx]);
  }

  function startShift(idx) {
    state = TL.newShiftState(shifts[TL.clamp(idx, 0, 23)]);
    TL.stagedGlow = null;
  }

  function render() {
    TL.buttons = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#16100c";
    ctx.fillRect(0, 0, TL.W, TL.H);
    TL.drawRoom(ctx, state, meta);
    TL.drawHud(ctx, state, meta);
    if (state.overlay === "dial") TL.drawDialOverlay(ctx, state, meta);
    if (state.overlay === "keypad") TL.drawKeypadOverlay(ctx, state, meta);
    if (state.overlay === "casebook") TL.drawCasebook(ctx, state, meta);
    if (state.phase !== "play") TL.drawEndPanel(ctx, state, meta);
    var el = document.getElementById("status");
    if (el) el.textContent = TL.stateToText(state, meta);
  }

  function handleButton(b) {
    state.idle = 0;
    if (b.id === "inv") {
      if (b.data < state.inventory.length) {
        state.selected = state.selected === b.data ? null : b.data;
        if (state.selected != null) {
          var it = TL.ITEMS[state.inventory[b.data]];
          TL.setMsg(state, it.name + " — now click where it belongs.");
        }
      }
    } else if (b.id === "leverBtn") {
      if (state.phase === "play" && !state.overlay) TL.pullLever(state);
    } else if (b.id === "caseBtn") {
      state.overlay = state.overlay === "casebook" ? null : "casebook";
    } else if (b.id === "closeOverlay") {
      state.overlay = null;
    } else if (b.id === "dialPlus") {
      state.dial[b.data] = (state.dial[b.data] + 1) % 10;
    } else if (b.id === "dialMinus") {
      state.dial[b.data] = (state.dial[b.data] + 9) % 10;
    } else if (b.id === "dialTurn") {
      if (!state.locks.B) TL.dialTurn(state, meta);
    } else if (b.id === "kp") {
      if (b.data === "CLR") state.keypadEntry = "";
      else if (b.data === "ENTER") TL.keypadEnter(state, meta);
      else if (state.keypadEntry.length < 4) state.keypadEntry += b.data;
    } else if (b.id === "playShift") {
      startShift(b.data);
    } else if (b.id === "nextShift") {
      if (state.gen.index < 23) startShift(state.gen.index + 1);
      else state.overlay = "casebook";
    } else if (b.id === "retryShift") {
      startShift(state.gen.index);
    }
    TL.saveMeta(meta);
    render();
  }

  function onPointer(ev) {
    var rect = canvas.getBoundingClientRect();
    var px = (ev.clientX - rect.left) * (TL.W / rect.width);
    var py = (ev.clientY - rect.top) * (TL.H / rect.height);
    for (var i = TL.buttons.length - 1; i >= 0; i--) {
      if (TL.pointIn(px, py, TL.buttons[i].rect)) { handleButton(TL.buttons[i]); return; }
    }
    if (state.overlay || state.phase !== "play") return;
    var spots = TL.hotspots(state);
    for (var j = spots.length - 1; j >= 0; j--) {
      if (TL.pointIn(px, py, spots[j].rect)) {
        TL.clickHotspot(state, meta, spots[j].id);
        TL.saveMeta(meta);
        render();
        return;
      }
    }
  }

  function onKey(ev) {
    var k = ev.key;
    if (k === "Escape") { state.overlay = null; render(); return; }
    if (state.phase !== "play") return;
    if (state.overlay === "keypad") {
      if (/^[0-9]$/.test(k) && state.keypadEntry.length < 4) state.keypadEntry += k;
      if (k === "Enter") TL.keypadEnter(state, meta);
      if (k === "Backspace") state.keypadEntry = state.keypadEntry.slice(0, -1);
      render(); return;
    }
    if (state.overlay === "dial") {
      if (k === "Enter") TL.dialTurn(state, meta);
      render(); return;
    }
    if (state.overlay) return;
    var lk = k.toLowerCase();
    if (lk === "p") TL.pullLever(state);
    else if (lk === "c") state.overlay = "casebook";
    else if (lk === "h") {
      state.highlight = TL.nextTarget(state);
      TL.setMsg(state, "Tick stares at the " + TL.targetName(state.highlight) + ".");
    } else if (/^[1-8]$/.test(k)) {
      var idx = parseInt(k, 10) - 1;
      if (idx < state.inventory.length) state.selected = idx;
    }
    render();
  }

  canvas.addEventListener("pointerdown", onPointer);
  window.addEventListener("keydown", onKey);

  var STEP = 1 / 60;
  window.advanceTime = function (ms) {
    var n = Math.round(ms / (1000 / 60));
    for (var i = 0; i < n; i++) TL.step(state, STEP);
    render();
  };
  window.render_game_to_text = function () { return TL.stateToText(state, meta); };
  window.TL_PROOFS = proofs;

  render();
  if (!shot) {
    var acc = 0, last = null;
    var frame = function (now) {
      if (last == null) last = now;
      acc += Math.min(0.25, (now - last) / 1000);
      last = now;
      var stepped = false;
      while (acc >= STEP) { TL.step(state, STEP); acc -= STEP; stepped = true; }
      if (stepped) render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
};

TL.loadMeta = function () {
  var meta = TL.newMeta();
  try {
    var raw = window.localStorage.getItem("gearhouse-meta");
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.done) meta = parsed;
    }
  } catch (e) { /* storage unavailable: play without persistence */ }
  return meta;
};

TL.saveMeta = function (meta) {
  try { window.localStorage.setItem("gearhouse-meta", JSON.stringify(meta)); } catch (e) { /* ignore */ }
};

window.addEventListener("DOMContentLoaded", TL.boot);
