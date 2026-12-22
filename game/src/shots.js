// FILE: shots.js
// Screenshot staging behind ?shot=hero|dial|flood|casebook and the worst-case
// frames ?shot=w1|w2|w3. Each scene builds a real game state through the same
// state functions play uses, so every frame is the game itself, staged.
var TL = window.TL || (window.TL = {});

TL.stageBase = function (shifts, proofs, shiftIdx) {
  var meta = TL.newMeta();
  meta.solverOk = proofs.filter(function (p) { return p.ok; }).length;
  var s = TL.newShiftState(shifts[shiftIdx || 0]);
  s.t = 10.1;                     // pendulum mid-sweep, crossing the clock
  return { s: s, meta: meta };
};

TL.stageShot = function (name, shifts, proofs) {
  var base = TL.stageBase(shifts, proofs, name === "casebook" ? 5 : 0);
  var s = base.s, meta = base.meta;
  TL.stagedGlow = null;

  if (name === "hero") {
    s.elapsed = 12;                       // FINAL BELL 05:48, sweep 2/4
    s.locks.A = true;
    s.dialWound = true;
    s.dial = [3, 5, 0];
    s.inventory = ["wrench", "oil", "rope", "chalk"];
    s.selected = null;                    // forecast stays visible in the chain strip
    s.gears = 1;
    s.gearSpots = { crate: true };
    s.searched = { chest: true, toolbox: true, crate: true };
    s.highlight = "almanac";              // Tick stares at the next clue
    TL.stagedGlow = "dial";               // Lock B is the live target
    TL.setMsg(s, "Lock A is open. Tick stares at the almanac — the dial wants its red circles.");
    meta.clues = { 0: true, 4: true, 5: true, 6: true };
  } else if (name === "dial") {
    s.elapsed = 96;
    s.locks.A = true;
    s.dialWound = true;
    s.dial = s.gen.dialCode.slice();
    s.locks.B = true;
    s.inventory = ["wrench", "oil", "rope"];
    s.gears = 2;
    s.gearSpots = { crate: true, toolbox: true };
    s.overlay = "dial";
    TL.setMsg(s, "3-5-2. The almanac's red circles turn the dial — Lock B is open.");
    meta.clues = { 0: true, 4: true, 5: true, 6: true };
  } else if (name === "flood") {
    s.elapsed = 288;                      // FINAL BELL 01:12, sweep 4/4
    s.locks.A = true;
    s.locks.B = true;
    s.dialWound = true;
    s.dial = s.gen.dialCode.slice();
    s.inventory = ["wrench", "oil", "rope", "chalk", "hourhand"];
    s.gears = 2;
    s.gearSpots = { crate: true, toolbox: true };
    s.hold = 21;
    s.highlight = "keypad";
    TL.setMsg(s, "LAST BELL. One lock left — the keypad seals at 0:43.");
    meta.clues = { 0: true, 1: true, 2: true, 4: true, 5: true, 6: true };
  } else if (name === "casebook") {
    s.elapsed = 40;                       // shift 6 in progress: HUD matches the ladder
    s.locks.A = true;
    for (var i = 0; i < 5; i++) meta.done[i] = { timeLeft: 150 + i * 17, gears: 2, score: 1800 + i * 120 };
    meta.bestTimeLeft = 218;
    meta.totalGears = 9;
    meta.clues = { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true };
    s.overlay = "casebook";
    TL.setMsg(s, "The casebook: every shift, clue and badge the tower has taught you.");
  } else if (name === "w1") {
    s.elapsed = 12;
    s.locks.A = true;
    s.dialWound = false;
    s.inventory = ["wkey", "windkey", "wrench", "oil", "rope", "chalk", "hourhand", "bellrope"];
    s.selected = 1;                       // longest tooltip: wax-sealed winding key
    s.gears = 3;
    s.highlight = "dial";
    TL.setMsg(s, "Worst case W1: full 8/8 kit, longest tooltip active.");
  } else if (name === "w2") {
    s.elapsed = 288;
    s.locks.A = true;
    s.locks.B = true;
    s.dialWound = true;
    s.dial = s.gen.dialCode.slice();
    s.inventory = ["wrench", "oil", "rope", "chalk"];
    s.gears = 1;
    s.hold = 21;
    s.highlight = "keypad";
    TL.setMsg(s, "Worst case W2: sweep 4/4, all swept tags, banner and HOLD together.");
  } else if (name === "w3") {
    s.elapsed = 200;
    s.locks.A = true;
    s.locks.B = true;
    s.dialWound = true;
    s.dial = s.gen.dialCode.slice();
    s.inventory = ["wrench", "oil", "rope"];
    s.leverUsed = true;
    s.overlay = "keypad";
    s.keypadEntry = "";
    s.keypadError = 1.4;                  // red WRONG CODE feedback
    s.highlight = "bells";
    TL.setMsg(s, "Worst case W3: wrong keypad code, lever spent, Tick staring.");
  }
  s.msgT = 99;
  return base;
};
