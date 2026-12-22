// FILE: input.js
// Pointer and keyboard input: hotspot clicks, inventory use, dial wheels,
// keypad digits, the escapement lever, and Tick's hint. Every action answers
// at once with a message, a toast, or a state change the next frame shows.
var TL = window.TL || (window.TL = {});

TL.hotspots = function (s) {
  var lvl = TL.sweepLevel(s);
  return [
    { id: "almanac", rect: TL.R.almanac },
    { id: "bells", rect: TL.R.bells },
    { id: "clock", rect: TL.R.clockFace },
    { id: "dial", rect: TL.R.dialWall },
    { id: "lockerA", rect: TL.R.lockerA },
    { id: "keypad", rect: TL.R.keypadWall },
    { id: "door", rect: TL.R.door },
    { id: "lever", rect: TL.R.leverMachine },
    { id: "chest", rect: TL.R.chest },
    { id: "toolbox", rect: TL.R.toolbox },
    { id: "crate", rect: TL.crateRect(lvl) },
    { id: "tick", rect: { x: TL.TICK_X - 60, y: TL.TICK_BASE[lvl] - 148, w: 120, h: 182 } }
  ];
};

TL.findClue = function (s, meta, idx) {
  if (!meta.clues[idx]) {
    meta.clues[idx] = true;
    TL.setToast(s, "CASEBOOK: " + TL.CLUE_CARDS[idx]);
  }
};

TL.searchSpot = function (s, meta, spot) {
  var lvl = TL.sweepLevel(s);
  var swept = (spot === "chest" && lvl >= 2) || (spot === "toolbox" && lvl >= 3);
  if (swept && s.hold <= 0) {
    if (lvl >= 4 && spot === "chest") {
      s.hold = 21;
      TL.setMsg(s, "HOLD: brace against the sweep and reach in — 21 seconds.");
      return;
    }
    TL.setMsg(s, "The pendulum sweeps there. Pull the escapement lever first.");
    return;
  }
  if (spot === "crate" && lvl < 2) {
    TL.setMsg(s, "The tool crate hangs too high. It drops as the sweep widens.");
    return;
  }
  s.searched[spot] = true;
  if (s.gen.keySpot === spot && !TL.hasItem(s, "wkey") && !s.locks.A) {
    TL.addItem(s, "wkey");
    TL.findClue(s, meta, 0);
    TL.setMsg(s, "A wrought key, stamped with the bell-founder's mark.");
    TL.setToast(s, "FOUND: WROUGHT KEY");
    return;
  }
  if (spot === "toolbox" && !TL.hasItem(s, "wrench")) {
    TL.addItem(s, "wrench");
    TL.findClue(s, meta, 4);
    TL.setMsg(s, "A wrench — and a cracked gear tooth beside it.");
    TL.setToast(s, "FOUND: WRENCH");
    return;
  }
  if (spot === "crate" && !TL.hasItem(s, "rope")) {
    TL.addItem(s, "rope");
    TL.findClue(s, meta, 8);
    TL.setMsg(s, "A rope coil, and the last bell's rope end with it.");
    TL.setToast(s, "FOUND: ROPE COIL");
    return;
  }
  if (!s.gearSpots[spot]) {
    s.gearSpots[spot] = true;
    s.gears++;
    TL.setMsg(s, "A brass gear, still warm from the works. (" + s.gears + "/3)");
    TL.setToast(s, "BRASS GEAR +" + s.gears);
    return;
  }
  TL.setMsg(s, "Nothing more here. Tick watches the pendulum, unimpressed.");
};

TL.useOnTarget = function (s, meta, itemId, targetId) {
  if (itemId === "wkey" && (targetId === "lockerA" || targetId === "door")) {
    if (s.locks.A) { TL.setMsg(s, "Lock A is already open."); return true; }
    s.locks.A = true;
    TL.removeItem(s, "wkey");
    TL.addItem(s, "windkey");
    TL.findClue(s, meta, 6);
    TL.setToast(s, "LOCK A OPEN");
    TL.setMsg(s, "Lock A turns. Inside: a wax-sealed winding key for the dial.");
    return true;
  }
  if (itemId === "windkey" && targetId === "dial") {
    s.dialWound = true;
    TL.removeItem(s, "windkey");
    s.overlay = "dial";
    TL.setMsg(s, "The winding key bites. The dial is live.");
    return true;
  }
  if (itemId === "wrench" && targetId === "dial") {
    TL.setMsg(s, "The wrench fits the cracked gear — cosmetic, but satisfying.");
    TL.findClue(s, meta, 4);
    return true;
  }
  if (itemId === "oil" && targetId === "dial") {
    TL.setMsg(s, "A drop of oil. The dial turns like it remembers being young.");
    return true;
  }
  if (itemId === "rope" && targetId === "door") {
    TL.setMsg(s, "You could climb out — if the hatch were not locked three ways.");
    return true;
  }
  if (itemId === "chalk" && targetId === "clock") {
    TL.findClue(s, meta, 3);
    TL.setMsg(s, "You chalk an arrow on the beam. Tick approves of the system.");
    return true;
  }
  return false;
};

TL.clickHotspot = function (s, meta, id) {
  s.idle = 0;
  if (s.phase !== "play") return;
  var sel = s.selected != null ? s.inventory[s.selected] : null;
  if (sel && TL.useOnTarget(s, meta, sel, id)) { s.selected = null; return; }
  if (id === "almanac") {
    TL.findClue(s, meta, 5);
    TL.setMsg(s, "Three dates circled in red: " + s.gen.dialCode.join(", ") + ". The dial wants them in order.");
  } else if (id === "bells") {
    TL.findClue(s, meta, 2);
    TL.setMsg(s, "Four bells, four casting years. Read them by year, oldest first.");
  } else if (id === "clock") {
    TL.findClue(s, meta, 7);
    TL.setMsg(s, "Scratched numerals under the hands. The final bell is at zero.");
  } else if (id === "dial") {
    if (s.locks.B) { TL.setMsg(s, "Lock B is open. The dial rests at " + s.gen.dialCode.join("-") + "."); return; }
    if (!s.dialWound && !TL.hasItem(s, "windkey")) {
      TL.setMsg(s, "The dial will not turn. It needs its winding key — Lock A first.");
      return;
    }
    if (!s.dialWound) { TL.useOnTarget(s, meta, "windkey", "dial"); return; }
    s.overlay = "dial";
  } else if (id === "keypad") {
    if (s.locks.C) { TL.setMsg(s, "Lock C is open."); return; }
    if (TL.timeLeft(s) <= TL.KEYPAD_SEAL_AT) {
      TL.setMsg(s, "The keypad has sealed. The final bell is too close.");
      return;
    }
    s.overlay = "keypad";
    s.keypadEntry = "";
  } else if (id === "lockerA") {
    if (s.locks.A) TL.setMsg(s, "Lock A's cabinet stands open and empty.");
    else if (TL.hasItem(s, "wkey")) TL.useOnTarget(s, meta, "wkey", "lockerA");
    else TL.setMsg(s, "Lock A: a wrought-iron padlock. It wants its key.");
  } else if (id === "door") {
    TL.findClue(s, meta, 1);
    if (s.locks.A && s.locks.B && s.locks.C) { TL.winShift(s, meta); return; }
    var open = (s.locks.A ? 1 : 0) + (s.locks.B ? 1 : 0) + (s.locks.C ? 1 : 0);
    TL.setMsg(s, "The iron hatch holds: " + open + " of 3 locks open. Its plaque reads READ THE YEARS ON THE BELLS.");
  } else if (id === "lever") {
    TL.pullLever(s);
  } else if (id === "chest" || id === "toolbox" || id === "crate") {
    TL.searchSpot(s, meta, id);
  } else if (id === "tick") {
    var t = TL.nextTarget(s);
    s.highlight = t;
    TL.setMsg(s, "Tick stares at the " + TL.targetName(t) + ". Owls are never subtle.");
  }
};

TL.targetName = function (id) {
  var names = {
    almanac: "almanac", bells: "bells", clock: "clock face", dial: "dial",
    lockerA: "Lock A cabinet", keypad: "keypad", door: "iron hatch",
    lever: "escapement lever", chest: "tool chest", toolbox: "toolbox", crate: "hanging crate"
  };
  return names[id] || "room";
};

TL.pullLever = function (s) {
  if (s.leverUsed) { TL.setMsg(s, "The escapement lever is spent. The sweep keeps its width."); return; }
  s.leverUsed = true;
  TL.setToast(s, "SWEEP NARROWED");
  TL.setMsg(s, "The escapement catches. The pendulum's arc narrows one step.");
};

TL.dialTurn = function (s, meta) {
  var ok = s.dial[0] === s.gen.dialCode[0] && s.dial[1] === s.gen.dialCode[1] && s.dial[2] === s.gen.dialCode[2];
  if (ok) {
    s.locks.B = true;
    TL.setToast(s, "LOCK B OPEN");
    TL.setMsg(s, "Somewhere in the works, a bolt slides home. Lock B is open.");
  } else {
    s.keypadError = 1.2;
    TL.setMsg(s, "The dial shudders and refuses. The almanac's red circles know the order.");
  }
};

TL.keypadEnter = function (s, meta) {
  var want = s.gen.keypadCode.join("");
  if (s.keypadEntry === want) {
    s.locks.C = true;
    s.overlay = null;
    TL.setToast(s, "LOCK C OPEN");
    TL.setMsg(s, "Lock C releases. Only the hatch itself remains.");
  } else {
    s.keypadError = 1.4;
    s.keypadEntry = "";
    TL.setMsg(s, "Wrong code. Read the bells by year — oldest first, last digit each.");
  }
};
