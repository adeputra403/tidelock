// FILE: render-hud.js
// The heads-up display: big title + volume strip, lock pips, final-bell
// timer, sweep meter, the clue-chain strip with its sweep forecast, message
// line, large inventory icons, lever/casebook buttons, 24-tile shift strip,
// tooltip, banner/hold pill and toast. Few labels, all large.
var TL = window.TL || (window.TL = {});

// Pictorial inventory icons, drawn large enough to read at 768 px: a filled
// shape per item (steel wrench, amber oil can, tan rope coil...), label below.
TL.drawItemIcon = function (ctx, id, cx, cy) {
  ctx.save();
  if (id === "wkey" || id === "windkey") {
    var kc = id === "windkey" ? TL.C.brassLight : "#b9c2cc";
    TL.circle(ctx, cx - 13, cy, 8, null, kc, 4);
    ctx.strokeStyle = kc; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx + 17, cy); ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + 9, cy); ctx.lineTo(cx + 9, cy + 8);
    ctx.moveTo(cx + 17, cy); ctx.lineTo(cx + 17, cy + 8);
    ctx.stroke();
    if (id === "windkey") TL.circle(ctx, cx - 13, cy, 4.5, TL.C.red, TL.C.ink, 1);
  } else if (id === "wrench") {
    ctx.strokeStyle = "#b9c2cc"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx - 14, cy + 11); ctx.lineTo(cx + 7, cy - 7); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + 12, cy - 11, 7.5, 0.9, 5.2); ctx.stroke();
    TL.circle(ctx, cx - 15, cy + 12, 3.5, "#8b95a1", TL.C.ink, 1);
  } else if (id === "oil") {
    TL.box(ctx, { x: cx - 12, y: cy - 3, w: 22, h: 15 }, "#c98a2e", TL.C.ink, 1.5);
    ctx.fillStyle = "#8a5a1e";
    ctx.fillRect(cx - 12, cy + 6, 22, 3);
    ctx.strokeStyle = "#c98a2e"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx + 4, cy - 3); ctx.lineTo(cx + 15, cy - 14); ctx.stroke();
    TL.circle(ctx, cx + 17, cy - 8, 2.6, TL.C.brassLight); // the drop
    TL.circle(ctx, cx - 2, cy + 4, 3, TL.C.brassLight, TL.C.ink, 1);
  } else if (id === "rope" || id === "bellrope") {
    TL.circle(ctx, cx, cy, 12.5, null, "#c9a86a", 4);
    TL.circle(ctx, cx, cy, 7.5, null, "#b08d4e", 3);
    TL.circle(ctx, cx, cy, 3, null, "#c9a86a", 2);
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 10, cy + 8); ctx.lineTo(cx + 17, cy + 13); ctx.stroke();
    if (id === "bellrope") {
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + 2);
      ctx.quadraticCurveTo(cx - 5, cy - 5, cx, cy - 5);
      ctx.quadraticCurveTo(cx + 5, cy - 5, cx + 5, cy + 2);
      ctx.lineTo(cx + 6.5, cy + 4.5); ctx.lineTo(cx - 6.5, cy + 4.5);
      ctx.closePath();
      ctx.fillStyle = TL.C.brass; ctx.fill();
      ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 1; ctx.stroke();
    }
  } else if (id === "chalk") {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.55);
    ctx.fillStyle = "#f4f6f8"; ctx.fillRect(-16, -3.5, 30, 7);
    ctx.fillStyle = "#c9d2da"; ctx.fillRect(-16, 1.5, 30, 2);
    ctx.beginPath();
    ctx.moveTo(14, -3.5); ctx.lineTo(19, 0); ctx.lineTo(14, 3.5);
    ctx.closePath(); ctx.fillStyle = "#f4f6f8"; ctx.fill();
    ctx.restore();
    TL.circle(ctx, cx - 14, cy + 9, 1.6, "rgba(244,246,248,0.7)");
    TL.circle(ctx, cx - 9, cy + 11, 1.2, "rgba(244,246,248,0.55)");
  } else if (id === "hourhand") {
    ctx.fillStyle = TL.C.brassLight;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + 9); ctx.lineTo(cx + 13, cy - 7); ctx.lineTo(cx + 17, cy + 2);
    ctx.lineTo(cx - 6, cy + 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 1.5; ctx.stroke();
    TL.circle(ctx, cx - 12, cy + 7, 4, TL.C.brass, TL.C.ink, 1.5);
  }
  ctx.restore();
};

// The clue chain as the player has actually walked it: done steps checked,
// the live step lit, the rest dim. Read from real state, never staged text.
TL.chainSteps = function (s, meta) {
  return [
    { name: "ALMANAC", done: !!(meta.clues[5] || s.locks.B) },
    { name: "DIAL",    done: !!s.locks.B },
    { name: "BELLS",   done: !!(meta.clues[2] || s.locks.C) },
    { name: "KEYPAD",  done: !!s.locks.C },
    { name: "HATCH",   done: s.phase === "won" }
  ];
};

// Decision forecast, computed from the sweep schedule itself: when the arc
// next widens and what it takes, or the keypad seal once the sweep is full.
TL.forecastText = function (s) {
  var raw = 1;
  for (var i = 0; i < TL.SWEEP_AT.length; i++) {
    if (s.elapsed >= TL.SWEEP_AT[i]) raw = i + 1;
  }
  if (raw < 4) {
    var secs = TL.SWEEP_AT[raw] - s.elapsed;
    var eff = raw + 1 - (s.leverUsed ? 1 : 0);
    var what = eff >= 4 ? "SWEEP AT FULL WIDTH"
      : eff === 3 ? "BENCH TOOLS SWEPT"
      : eff === 2 ? "FLOOR TOOLS SWEPT" : "SWEEP WIDENS";
    return "NEXT SWEEP " + TL.fmtTime(secs) + " · " + what;
  }
  var left = TL.timeLeft(s);
  if (!s.locks.C) {
    return left <= TL.KEYPAD_SEAL_AT
      ? "KEYPAD SEALED · " + TL.fmtTime(left) + " LEFT"
      : "KEYPAD SEALS AT 0:43 · " + TL.fmtTime(left) + " LEFT";
  }
  return "ALL LOCKS OPEN · " + TL.fmtTime(left) + " LEFT";
};

TL.drawChainStrip = function (ctx, s, meta) {
  var r = TL.R.chainStrip;
  TL.box(ctx, r, TL.C.chainTeal);
  ctx.fillStyle = "rgba(232,180,74,0.6)";
  ctx.fillRect(0, r.y, TL.W, 2);
  TL.text(ctx, "THE CHAIN", 12, r.y + 15, 15, TL.C.brassLight, "left");
  var steps = TL.chainSteps(s, meta);
  var live = -1;
  for (var i = 0; i < steps.length; i++) if (!steps[i].done) { live = i; break; }
  var x = 112;
  for (var j = 0; j < steps.length; j++) {
    var w = 118;
    var isLive = j === live;
    TL.box(ctx, { x: x, y: r.y + 4, w: w, h: 21 },
      steps[j].done ? "#1d4a2e" : (isLive ? "#5a3c14" : TL.C.iron),
      steps[j].done ? TL.C.green : (isLive ? TL.C.amber : TL.C.ironLight), isLive ? 2.5 : 1.5);
    TL.text(ctx, (steps[j].done ? "✓ " : "") + steps[j].name, x + w / 2, r.y + 15, 15.5,
      steps[j].done ? "#a8e6b0" : (isLive ? TL.C.brassLight : "#9db4c6"), "center");
    x += w;
    if (j < steps.length - 1) {
      TL.text(ctx, "→", x + 9, r.y + 15, 16, TL.C.brassLight, "center");
      x += 18;
    }
  }
  // a selected item's use-line takes the forecast zone while it is held;
  // deselect and the sweep forecast returns
  if (s.selected != null && s.inventory[s.selected]) {
    TL.fitText(ctx, TL.ITEMS[s.inventory[s.selected]].use, 1268, r.y + 15, 16,
      1268 - x - 14, TL.C.brassLight, "right");
  } else {
    var fc = TL.forecastText(s);
    var urgent = TL.sweepLevel(s) >= 4 || TL.timeLeft(s) <= 90;
    TL.fitText(ctx, fc, 1268, r.y + 15, 16, 1268 - x - 14,
      urgent ? "#ff8a76" : TL.C.amber, "right");
  }
};

TL.drawHud = function (ctx, s, meta) {
  TL.box(ctx, TL.R.hudBar, TL.C.hudTeal);
  ctx.fillStyle = "rgba(232,180,74,0.6)";
  ctx.fillRect(0, 62, TL.W, 2);
  TL.text(ctx, "GEARHOUSE", 14, 24, 35, TL.C.brassLight, "left");
  TL.fitText(ctx,
    meta.solverOk >= 24 ? "24 SHIFTS · 9 CLUES · SOLVER-PROVEN 24/24" : "3 LOCKS · 24 SHIFTS · 9 CLUES",
    14, 50, 14.5, 358, TL.C.cream, "left");

  var locks = [["A", s.locks.A], ["B", s.locks.B], ["C", s.locks.C]];
  var next = !s.locks.A ? "A" : (!s.locks.B ? "B" : (!s.locks.C ? "C" : ""));
  for (var i = 0; i < 3; i++) {
    var px = TL.R.locksPips.x + i * 78;
    var col = locks[i][1] ? TL.C.green : (locks[i][0] === next ? TL.C.amber : TL.C.ironLight);
    TL.box(ctx, { x: px, y: 8, w: 72, h: 48 }, TL.C.iron, col, 3);
    TL.text(ctx, "LOCK " + locks[i][0], px + 36, 22, 15, TL.C.cream, "center");
    TL.text(ctx, locks[i][1] ? "OPEN" : "SHUT", px + 36, 41, 16, col, "center");
  }

  var left = TL.timeLeft(s);
  TL.text(ctx, "FINAL BELL", TL.R.timer.x + 88, 13, 13.5, TL.C.cream, "center");
  TL.text(ctx, TL.fmtTime(left), TL.R.timer.x + 88, 37, 35, left <= 60 ? "#ff8a76" : TL.C.cream, "center");
  TL.box(ctx, { x: TL.R.timer.x, y: 56, w: TL.R.timer.w, h: 6 }, TL.C.iron);
  var tw = TL.R.timer.w * TL.clamp(left / s.gen.timer, 0, 1);
  ctx.fillStyle = left <= 60 ? TL.C.red : TL.C.brass;
  ctx.fillRect(TL.R.timer.x, 56, tw, 6);

  var lvl = TL.sweepLevel(s);
  TL.text(ctx, "SWEEP " + lvl + "/4", TL.R.sweepMeter.x + 72, 20, 20, TL.C.cream, "center");
  for (var b = 0; b < 4; b++) {
    TL.box(ctx, { x: TL.R.sweepMeter.x + 10 + b * 33, y: 36, w: 27, h: 13 },
      b < lvl ? TL.C.amber : TL.C.iron, TL.C.ink, 1);
  }

  TL.drawGear(ctx, TL.R.gears.x + 12, 24, 11, s.t);
  TL.text(ctx, "GEARS " + s.gears + "/3", TL.R.gears.x + 27, 24, 15, TL.C.cream, "left");
  TL.text(ctx, "SHIFT " + (s.gen.index + 1) + "/24", TL.R.gears.x + 48, 46, 14, TL.C.brassLight, "center");

  var at = TL.R.alertTag;
  if (!s.locks.C && left <= 90 && s.phase === "play") {
    TL.box(ctx, at, "#16100c", TL.C.red, 2.5);
    TL.text(ctx, "KEYPAD LOCKS AT 0:43", at.x + at.w / 2, at.y + 24, 17, "#ff8a76", "center");
  } else {
    TL.box(ctx, at, TL.C.iron, TL.C.brass, 2.5);
    TL.text(ctx, "ESCAPE · 3 LOCKS", at.x + at.w / 2, at.y + 24, 17, TL.C.brassLight, "center");
  }

  // center-floor pill: HOLD countdown outranks the last-bell banner
  if (s.phase === "play" && (s.hold > 0 || lvl >= 4)) {
    var pill = TL.R.banner;
    TL.box(ctx, pill, "#16100c", s.hold > 0 ? TL.C.amber : TL.C.red, 3);
    var pillText = s.hold > 0
      ? "HOLD " + TL.fmtTime(s.hold) + (lvl >= 4 ? " · LAST BELL" : " — BRACE!")
      : "LAST BELL — THE SWEEP IS WIDE";
    TL.fitText(ctx, pillText, pill.x + pill.w / 2, pill.y + 16, 23, pill.w - 20,
      s.hold > 0 ? TL.C.amber : "#ff8a76", "center");
  }
  if (s.toast) {
    TL.box(ctx, TL.R.toast, TL.C.brass, TL.C.ink, 2.5);
    TL.fitText(ctx, s.toast.text, TL.R.toast.x + TL.R.toast.w / 2, TL.R.toast.y + 14, 16,
      TL.R.toast.w - 16, TL.C.ink, "center");
  }

  TL.drawChainStrip(ctx, s, meta);

  TL.box(ctx, TL.R.bottomStrip, TL.C.hudTeal);
  TL.fitText(ctx, s.msg, 14, TL.R.msgLine.y + 8, 15, 806, TL.C.cream, "left");
  for (var k = 0; k < 8; k++) {
    var slot = TL.invSlot(k);
    var sel = s.selected === k;
    TL.box(ctx, slot, sel ? "#96693c" : TL.C.iron, sel ? TL.C.amber : TL.C.ironLight, sel ? 3.5 : 2);
    if (k < s.inventory.length) {
      ctx.save();
      ctx.translate(slot.x + slot.w / 2, slot.y + 18);
      ctx.scale(1.55, 1.55);
      ctx.translate(-(slot.x + slot.w / 2), -(slot.y + 18));
      TL.drawItemIcon(ctx, s.inventory[k], slot.x + slot.w / 2, slot.y + 18);
      ctx.restore();
      TL.text(ctx, TL.ITEMS[s.inventory[k]].short, slot.x + slot.w / 2, slot.y + 41, 14, TL.C.cream, "center");
    } else {
      TL.text(ctx, "·", slot.x + slot.w / 2, slot.y + 25, 18, TL.C.ironLight, "center");
    }
    TL.buttons.push({ id: "inv", data: k, rect: slot });
  }

  var lb = TL.R.leverBtn;
  TL.box(ctx, lb, s.leverUsed ? TL.C.iron : TL.C.teakLight, TL.C.brass, 2.5);
  TL.text(ctx, s.leverUsed ? "LEVER USED" : "ESCAPEMENT", lb.x + lb.w / 2, lb.y + 17, 15, TL.C.cream, "center");
  TL.text(ctx, s.leverUsed ? "SPENT" : "LEVER [P]", lb.x + lb.w / 2, lb.y + 37, 14, TL.C.brassLight, "center");
  TL.buttons.push({ id: "leverBtn", rect: lb });

  var cb = TL.R.casebookBtn;
  TL.box(ctx, cb, TL.C.teakLight, TL.C.brass, 2.5);
  TL.text(ctx, "CASEBOOK", cb.x + cb.w / 2, cb.y + 17, 16.5, TL.C.cream, "center");
  TL.text(ctx, "24 SHIFTS [C]", cb.x + cb.w / 2, cb.y + 37, 14, TL.C.brassLight, "center");
  TL.buttons.push({ id: "caseBtn", rect: cb });

  var ss = TL.R.shiftStrip;
  TL.text(ctx, "24 SHIFTS", ss.x + ss.w / 2, ss.y - 6, 14, TL.C.brassLight, "center");
  for (var tIdx = 0; tIdx < 24; tIdx++) {
    var tx = ss.x + 4 + (tIdx % 12) * 13.5, ty = ss.y + 4 + Math.floor(tIdx / 12) * 23;
    var done = !!meta.done[tIdx];
    var cur = tIdx === s.gen.index;
    TL.box(ctx, { x: tx, y: ty, w: 11, h: 19 }, done ? TL.C.green : (cur ? TL.C.amber : TL.C.iron), TL.C.ink, 1);
  }

};
