// FILE: generator.js
// Generates the 24 seeded shifts of Gearhouse. Each shift rearranges the dial
// code, the bell years, the wrought key's hiding spot and the shift name, then
// the solver (solver.js) must prove it escapable before it is accepted.
var TL = window.TL || (window.TL = {});

TL.TIMER_BASE = 360;          // seconds to the final bell
TL.KEYPAD_SEAL_AT = 43;       // keypad seals when this many seconds remain
TL.SWEEP_AT = [0, 10, 150, 260]; // elapsed seconds where sweep 1..4 begins

TL.SHIFT_NAMES = [
  "Slack Hour", "First Bell", "Oil and Oak", "The Long Swing",
  "Cracked Tooth", "Chalk Arrow", "Wax and Iron", "Half Past Dread",
  "The Founder's Mark", "Narrow Arc", "Bell Rope", "Scratched Hours",
  "The Wide Sweep", "Tally Marks", "Gear and Grain", "Almost Midnight",
  "The Counterweight", "Dust on Brass", "The Ninth Hour", "Iron Lullaby",
  "The Last Winding", "Pendulum's Due", "Before the Bell", "Final Bell"
];

TL.CLUE_CARDS = [
  "Bell-founder's mark", "Oil-can tally", "1873 casting date",
  "Chalk arrow on the beam", "Cracked gear tooth", "Almanac red circle",
  "Wax-sealed winding key", "Scratched hour numerals", "The last bell's rope"
];

TL.BADGES = [
  { id: "first",  name: "FIRST ESCAPE",  hint: "Escape any shift" },
  { id: "swift",  name: "SWIFT HANDS",   hint: "Escape with half the bell left" },
  { id: "gears",  name: "GEAR HOARDER",  hint: "Take all 3 brass gears" },
  { id: "solver", name: "SOLVER SEAL",   hint: "24/24 shifts machine-verified" },
  { id: "bell",   name: "LAST BELL",     hint: "Escape in the final 30 seconds" }
];

TL.ITEMS = {
  wkey:   { name: "Wrought Key",            short: "IRON KEY",  use: "USE WROUGHT KEY ON LOCK A" },
  windkey:{ name: "Wax-Sealed Winding Key", short: "WAX KEY",   use: "USE WAX-SEALED WINDING KEY ON THE DIAL" },
  wrench: { name: "Wrench",                 short: "WRENCH",    use: "USE WRENCH ON THE CRACKED GEAR" },
  oil:    { name: "Oil Can",                short: "OIL CAN",   use: "USE OIL CAN ON THE DIAL" },
  rope:   { name: "Rope Coil",              short: "ROPE",      use: "USE ROPE COIL ON THE BELL ROPE" },
  chalk:  { name: "Chalk Stick",            short: "CHALK",     use: "USE CHALK STICK ON THE BEAM" },
  hourhand:{ name: "Loose Hour Hand",       short: "HOUR HAND", use: "USE LOOSE HOUR HAND ON THE CLOCK" },
  bellrope:{ name: "Bell Rope End",         short: "BELL ROPE", use: "USE BELL ROPE END ON THE HATCH" }
};

TL.generateShift = function (index, seedOverride) {
  var seed = (seedOverride != null ? seedOverride : 1000 + index * 7919) >>> 0;
  var rng = TL.makeRng(seed);
  var dial, years, keySpot, displayYears;
  if (index === 0) {
    dial = [3, 5, 2];
    years = [1873, 1902, 1946, 1981];
    keySpot = "chest";
  } else {
    dial = [TL.rngInt(rng, 1, 9), TL.rngInt(rng, 1, 9), TL.rngInt(rng, 1, 9)];
    var seen = {}, ys = [];
    while (ys.length < 4) {
      var y = TL.rngInt(rng, 1801, 1999);
      if (!seen[y]) { seen[y] = 1; ys.push(y); }
    }
    years = ys.sort(function (a, b) { return a - b; });
    keySpot = TL.rngPick(rng, ["chest", "toolbox", "crate"]);
  }
  displayYears = TL.shuffle(rng, years);
  var timer = TL.TIMER_BASE - Math.floor(index / 6) * 15;
  return {
    index: index,
    seed: seed,
    name: TL.SHIFT_NAMES[index],
    dialCode: dial,
    bellYears: years,               // ascending: the keypad reads them this way
    bellDisplay: displayYears,      // wall order the player sees
    keypadCode: years.map(function (y) { return y % 10; }),
    keySpot: keySpot,
    timer: timer
  };
};

// Builds all 24 shifts, retrying with the next seed whenever the solver cannot
// prove a shift escapable. Deterministic: same result on every run.
TL.buildAllShifts = function () {
  var shifts = [], proofs = [];
  for (var i = 0; i < 24; i++) {
    var gen = null, proof = null;
    for (var attempt = 0; attempt < 60; attempt++) {
      var cand = TL.generateShift(i, attempt === 0 ? null : 1000 + i * 7919 + attempt * 131);
      var p = TL.solveShift(cand);
      if (p.ok) { gen = cand; proof = p; break; }
      if (!gen) { gen = cand; proof = p; }
    }
    shifts.push(gen);
    proofs.push(proof);
  }
  return { shifts: shifts, proofs: proofs };
};
