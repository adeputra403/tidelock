// FILE: solver.js
// Automatic solver: proves a generated shift can be escaped by walking the
// intended clue chain and timing it at 1.5 s per click plus reading pauses.
// A shift passes when the chain finishes inside 60% of the bell clock and the
// keypad is entered before it seals at 0:43.
var TL = window.TL || (window.TL = {});

TL.CLICK_SEC = 1.5;
TL.READ_SEC = 3;

TL.sweepAtElapsed = function (elapsed, leverUsed) {
  var lvl = 1;
  for (var i = 0; i < TL.SWEEP_AT.length; i++) {
    if (elapsed >= TL.SWEEP_AT[i]) lvl = i + 1;
  }
  if (leverUsed) lvl = Math.max(1, lvl - 1);
  return lvl;
};

// Can the solver reach a hiding spot at this sweep level?
TL.spotReachable = function (spot, level) {
  if (spot === "chest") return level <= 1;    // floor chest is swept from level 2
  if (spot === "toolbox") return level <= 2;  // bench toolbox is swept from level 3
  if (spot === "crate") return level >= 2;    // crate rises into reach from level 2
  return false;
};

TL.solveShift = function (gen) {
  var steps = [], clicks = 0, elapsed = 0, leverUsed = false;
  function act(label, nClicks, reads) {
    clicks += nClicks;
    elapsed += nClicks * TL.CLICK_SEC + (reads || 0) * TL.READ_SEC;
    steps.push({ label: label, clicks: nClicks, at: Math.round(elapsed * 10) / 10 });
  }

  act("read hatch plaque: READ THE YEARS ON THE BELLS", 1, 1);

  // Reach the wrought key, pulling the escapement lever if the sweep blocks it.
  var lvl = TL.sweepAtElapsed(elapsed, leverUsed);
  if (!TL.spotReachable(gen.keySpot, lvl)) {
    act("pull escapement lever to narrow the sweep", 1, 0);
    leverUsed = true;
    lvl = TL.sweepAtElapsed(elapsed, leverUsed);
  }
  if (!TL.spotReachable(gen.keySpot, lvl)) {
    return { ok: false, reason: "key spot " + gen.keySpot + " unreachable at sweep " + lvl, steps: steps, clicks: clicks, seconds: elapsed };
  }
  act("search the " + gen.keySpot + " and take the wrought key", 2, 0);
  act("unlock Lock A, take the wax-sealed winding key", 3, 0);
  act("read the almanac's red circles", 1, 1);

  var wheelClicks = 0;
  for (var i = 0; i < 3; i++) {
    var d = gen.dialCode[i];
    wheelClicks += Math.min(d, 10 - d);
  }
  act("wind the dial and set " + gen.dialCode.join("-"), 1 + wheelClicks + 1, 0);
  act("read the four bell years in order", 1, 1);

  var keypadDoneAt = elapsed + 6 * TL.CLICK_SEC;
  act("enter the keypad code " + gen.keypadCode.join(""), 6, 0);
  act("open the iron hatch and escape", 1, 0);

  var sealAt = gen.timer - TL.KEYPAD_SEAL_AT;
  var budget = gen.timer * 0.6;
  if (keypadDoneAt > sealAt) {
    return { ok: false, reason: "keypad entered at " + Math.round(keypadDoneAt) + "s, seals at " + sealAt + "s", steps: steps, clicks: clicks, seconds: elapsed };
  }
  if (elapsed > budget) {
    return { ok: false, reason: "chain takes " + Math.round(elapsed) + "s, budget " + Math.round(budget) + "s", steps: steps, clicks: clicks, seconds: elapsed };
  }
  return {
    ok: true, steps: steps, clicks: clicks,
    seconds: Math.round(elapsed * 10) / 10,
    pct: Math.round((elapsed / gen.timer) * 1000) / 10,
    leverUsed: leverUsed
  };
};
