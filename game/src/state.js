// FILE: state.js
// Game state for Gearhouse: one shift in play, the 24-shift meta progress, and
// the pure step function that advances time. Rendering reads state; only this
// file and input.js mutate it.
var TL = window.TL || (window.TL = {});

TL.newMeta = function () {
  return {
    done: {},            // shiftIndex -> { timeLeft, gears, score }
    clues: {},           // clue card index -> true once found
    bestTimeLeft: 0,
    totalGears: 0,
    solverOk: 0          // filled at boot: how many of 24 proofs passed
  };
};

TL.newShiftState = function (gen) {
  return {
    gen: gen,
    phase: "play",           // play | won | lost
    elapsed: 0,
    t: 0,                    // animation clock, seconds
    idle: 0,                 // seconds since last meaningful click (Tick's hint)
    locks: { A: false, B: false, C: false },
    inventory: [],           // item ids, max 8
    selected: null,          // selected inventory index
    searched: {},            // spot -> true once searched
    gears: 0,
    gearSpots: {},           // spot -> true once its gear is taken
    leverUsed: false,
    dial: [0, 0, 0],
    dialWound: false,
    keypadEntry: "",
    keypadError: 0,          // seconds of red feedback remaining
    overlay: null,           // null | dial | keypad | casebook
    hold: 0,                 // HOLD countdown while grabbing swept gear
    msg: "The hatch is locked three ways. The pendulum is widening.",
    msgT: 6,
    toast: null,             // { text, t }
    highlight: null,         // hotspot id Tick is staring at
    score: 0
  };
};

TL.timeLeft = function (s) { return Math.max(0, s.gen.timer - s.elapsed); };

TL.sweepLevel = function (s) {
  return TL.sweepAtElapsed(s.elapsed, s.leverUsed);
};

TL.hasItem = function (s, id) { return s.inventory.indexOf(id) >= 0; };

TL.addItem = function (s, id) {
  if (TL.hasItem(s, id) || s.inventory.length >= 8) return false;
  s.inventory.push(id);
  return true;
};

TL.removeItem = function (s, id) {
  var i = s.inventory.indexOf(id);
  if (i >= 0) s.inventory.splice(i, 1);
  if (s.selected != null && s.selected >= s.inventory.length) s.selected = null;
};

TL.setMsg = function (s, text) { s.msg = text; s.msgT = 7; };

TL.setToast = function (s, text) { s.toast = { text: text, t: 2.6 }; };

// The next hotspot the clue chain needs: Tick stares here after 45 s idle,
// and the H key asks him directly. This is the hint that remembers.
TL.nextTarget = function (s) {
  if (s.phase !== "play") return null;
  if (!s.locks.A) {
    if (TL.hasItem(s, "wkey")) return "lockerA";
    var lvl = TL.sweepLevel(s);
    if (!TL.spotReachable(s.gen.keySpot, lvl)) return "lever";
    return s.gen.keySpot;
  }
  if (!s.locks.B) {
    if (!TL.hasItem(s, "windkey") && !s.dialWound) return "lockerA";
    return "dial";
  }
  if (!s.locks.C) return "keypad";
  return "door";
};

// Fixed-step simulation. dt is always 1/60 from the loop or advanceTime.
TL.step = function (s, dt) {
  s.t += dt;
  if (s.msgT > 0) s.msgT -= dt;
  if (s.toast) { s.toast.t -= dt; if (s.toast.t <= 0) s.toast = null; }
  if (s.keypadError > 0) s.keypadError -= dt;
  if (s.phase !== "play") return;
  s.elapsed += dt;
  s.idle += dt;
  if (s.hold > 0) {
    s.hold -= dt;
    if (s.hold <= 0) { s.hold = 0; TL.setMsg(s, "The pendulum swept your hand back. Hold again."); }
  }
  s.highlight = s.idle >= 45 ? TL.nextTarget(s) : null;
  if (TL.timeLeft(s) <= 0) {
    s.phase = "lost";
    s.overlay = null;
    TL.setMsg(s, "The final bell. The sweep took the whole room.");
  }
};

TL.winShift = function (s, meta) {
  s.phase = "won";
  s.overlay = null;
  var left = Math.round(TL.timeLeft(s));
  s.score = left * 10 + s.gears * 150;
  meta.done[s.gen.index] = { timeLeft: left, gears: s.gears, score: s.score };
  if (left > meta.bestTimeLeft) meta.bestTimeLeft = left;
  meta.totalGears += s.gears;
  TL.setMsg(s, "Out. The bell rings on an empty room.");
};

TL.stateToText = function (s, meta) {
  return JSON.stringify({
    shift: s.gen.index + 1, name: s.gen.name, phase: s.phase,
    timeLeft: Math.round(TL.timeLeft(s)), sweep: TL.sweepLevel(s),
    locks: s.locks, inventory: s.inventory, gears: s.gears,
    dial: s.dial, keypad: s.keypadEntry, overlay: s.overlay,
    shiftsDone: Object.keys(meta.done).length, solverOk: meta.solverOk
  });
};
