// FILE: layout-rects.js
// Single source of geometry for Gearhouse: every panel, label and hotspot rect
// lives here so renders and the worst-case intersection audit share one map.
var TL = window.TL || (window.TL = {});

TL.W = 1280;
TL.H = 480;
TL.FLOOR_Y = 400;

TL.R = {
  hudBar:      { x: 0,    y: 0,   w: 1280, h: 58 },
  title:       { x: 12,   y: 8,   w: 306,  h: 42 },
  locksPips:   { x: 330,  y: 10,  w: 212,  h: 38 },
  shiftLabel:  { x: 554,  y: 10,  w: 150,  h: 38 },
  timer:       { x: 716,  y: 4,   w: 168,  h: 50 },
  timerBar:    { x: 716,  y: 42,  w: 168,  h: 8 },
  sweepMeter:  { x: 896,  y: 10,  w: 148,  h: 38 },
  gears:       { x: 1056, y: 10,  w: 92,   h: 38 },
  alertTag:    { x: 1156, y: 6,   w: 116,  h: 46 },

  room:        { x: 0,    y: 58,  w: 1280, h: 342 },
  banner:      { x: 300,  y: 60,  w: 360,  h: 30 },
  toast:       { x: 250,  y: 366, w: 300,  h: 30 },

  almanac:     { x: 36,   y: 86,  w: 156,  h: 196 },
  bells:       { x: 322,  y: 104, w: 224,  h: 64 },
  clockFace:   { x: 548,  y: 104, w: 84,   h: 84 },
  clockLabel:  { x: 538,  y: 192, w: 104,  h: 20 },
  dialWall:    { x: 770,  y: 86,  w: 176,  h: 152 },
  lockerA:     { x: 884,  y: 296, w: 92,   h: 104 },
  keypadWall:  { x: 962,  y: 140, w: 58,   h: 108 },
  door:        { x: 1062, y: 104, w: 182,  h: 296 },
  doorPlaque:  { x: 1078, y: 146, w: 150,  h: 58 },
  doorLockA:   { x: 1052, y: 250, w: 34,   h: 44 },
  leverMachine:{ x: 700,  y: 316, w: 116,  h: 84 },
  chest:       { x: 118,  y: 350, w: 124,  h: 50 },
  toolbox:     { x: 296,  y: 318, w: 96,   h: 42 },
  bench:       { x: 284,  y: 360, w: 120,  h: 10 },
  shelfTop:    { x: 196,  y: 146, w: 110,  h: 10 },
  shelfMid:    { x: 196,  y: 206, w: 110,  h: 10 },
  shelfLow:    { x: 196,  y: 296, w: 110,  h: 10 },
  sweptTag:    { x: 104,  y: 322, w: 188,  h: 24 },
  sweptTag2:   { x: 282,  y: 286, w: 196,  h: 24 },
  holdBox:     { x: 700,  y: 268, w: 116,  h: 40 },

  // Scenery (v2.1 world-richness pass): background layers + wall props. Every
  // prop rect sits in a verified free gap; test-rects pairs each prop against
  // every labeled panel. wallBg/floorBg are full-bleed background layers and
  // are boundary-checked instead (panels are drawn on top of them).
  wallBg:      { x: 0,    y: 58,  w: 1280, h: 342 },
  floorBg:     { x: 0,    y: 360, w: 1280, h: 40 },
  windowRound: { x: 650,  y: 96,  w: 110,  h: 104 },
  painting:    { x: 950,  y: 80,  w: 104,  h: 56 },
  bookshelf:   { x: 322,  y: 174, w: 116,  h: 104 },
  lamp:        { x: 676,  y: 60,  w: 48,   h: 34 },
  gearTrain:   { x: 520,  y: 214, w: 180,  h: 150 },
  plant:       { x: 76,   y: 348, w: 34,   h: 52 },
  benchBooks:  { x: 394,  y: 338, w: 26,   h: 22 },
  keyRack:     { x: 980,  y: 256, w: 40,   h: 64 },
  rug:         { x: 552,  y: 372, w: 146,  h: 26 },

  bottomStrip: { x: 0,    y: 400, w: 1280, h: 80 },
  msgLine:     { x: 12,   y: 402, w: 812,  h: 14 },
  invArea:     { x: 12,   y: 418, w: 812,  h: 54 },
  leverBtn:    { x: 836,  y: 418, w: 124,  h: 54 },
  casebookBtn: { x: 968,  y: 418, w: 124,  h: 54 },
  shiftStrip:  { x: 1100, y: 418, w: 168,  h: 54 },
  tooltip:     { x: 248,  y: 366, w: 300,  h: 30 },

  dialOverlay:    { x: 120, y: 66, w: 1040, h: 326 },
  dialCalPanel:   { x: 140, y: 100, w: 420,  h: 272 },
  dialPanel:      { x: 580, y: 100, w: 560,  h: 272 },
  keypadOverlay:  { x: 340, y: 66, w: 600,  h: 326 },
  casebookOverlay:{ x: 26,  y: 62, w: 1228, h: 406 }
};

TL.invSlot = function (i) {
  return { x: 12 + i * 102, y: 418, w: 96, h: 54 };
};

// Sweep line per pressure level (1..4). Level 2 line 343 puts the tool chest
// (lid at 350) inside the pendulum's swept zone.
TL.SWEEP_Y = { 1: 394, 2: 343, 3: 296, 4: 206 };

// Tick's perch base (feet) per pressure level: the owl climbs as sweep widens.
TL.TICK_BASE = { 1: 296, 2: 206, 3: 156, 4: 156 };
TL.TICK_X = 222;

// Hanging tool crate on its pulley chain: rises as the counterweight descends.
TL.CRATE_X = 452;
TL.CRATE_W = 58;
TL.CRATE_H = 52;

TL.crateRect = function (level) {
  var tops = { 1: 348, 2: 292, 3: 238, 4: 184 };
  return { x: TL.CRATE_X, y: tops[level], w: TL.CRATE_W, h: TL.CRATE_H };
};

TL.rectsOverlap = function (a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
};

TL.pointIn = function (px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
};
