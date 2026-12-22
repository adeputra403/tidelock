// FILE: layout-rects.js
// Single source of geometry for Gearhouse: every panel, label and hotspot rect
// lives here so renders and the worst-case intersection audit share one map.
// v-final staging: one giant tower clock owns the center of the frame, labels
// are few and large, and a clue-chain strip runs under the room.
var TL = window.TL || (window.TL = {});

TL.W = 1280;
TL.H = 480;
TL.FLOOR_Y = 384;              // room band ends here; chain strip begins

TL.R = {
  hudBar:      { x: 0,    y: 0,   w: 1280, h: 64 },
  title:       { x: 10,   y: 4,   w: 364,  h: 56 },
  locksPips:   { x: 384,  y: 8,   w: 228,  h: 48 },
  timer:       { x: 624,  y: 4,   w: 176,  h: 56 },
  sweepMeter:  { x: 812,  y: 8,   w: 144,  h: 48 },
  gears:       { x: 968,  y: 8,   w: 96,   h: 48 },
  alertTag:    { x: 1076, y: 8,   w: 192,  h: 48 },

  room:        { x: 0,    y: 64,  w: 1280, h: 320 },
  banner:      { x: 480,  y: 350, w: 296,  h: 32 },
  holdBox:     { x: 480,  y: 350, w: 296,  h: 32 },
  toast:       { x: 470,  y: 68,  w: 340,  h: 28 },

  almanac:     { x: 20,   y: 84,  w: 168,  h: 200 },
  bells:       { x: 204,  y: 76,  w: 304,  h: 80 },
  clockFace:   { x: 522,  y: 78,  w: 236,  h: 236 },
  dialWall:    { x: 796,  y: 84,  w: 188,  h: 168 },
  keypadWall:  { x: 992,  y: 84,  w: 84,   h: 168 },
  door:        { x: 1088, y: 76,  w: 176,  h: 300 },
  doorPlaque:  { x: 1100, y: 92,  w: 152,  h: 64 },
  lockerA:     { x: 776,  y: 268, w: 120,  h: 108 },
  leverMachine:{ x: 912,  y: 268, w: 132,  h: 108 },
  chest:       { x: 20,   y: 316, w: 168,  h: 64 },
  toolbox:     { x: 356,  y: 324, w: 120,  h: 56 },
  sweptTag:    { x: 20,   y: 288, w: 236,  h: 26 },

  // Background layers: full-bleed, boundary-checked; panels draw on top.
  wallBg:      { x: 0,    y: 64,  w: 1280, h: 320 },
  floorBg:     { x: 0,    y: 336, w: 1280, h: 48 },
  rug:         { x: 450,  y: 352, w: 380,  h: 28 },

  chainStrip:  { x: 0,    y: 384, w: 1280, h: 28 },
  bottomStrip: { x: 0,    y: 412, w: 1280, h: 68 },
  msgLine:     { x: 12,   y: 414, w: 812,  h: 14 },
  invArea:     { x: 12,   y: 428, w: 812,  h: 50 },
  leverBtn:    { x: 836,  y: 428, w: 124,  h: 50 },
  casebookBtn: { x: 968,  y: 428, w: 124,  h: 50 },
  shiftStrip:  { x: 1100, y: 428, w: 168,  h: 50 },
  tooltip:     { x: 796,  y: 384, w: 472,  h: 28 },  // forecast zone of the chain strip

  dialOverlay:    { x: 90,  y: 72, w: 1100, h: 304 },
  dialCalPanel:   { x: 120, y: 104, w: 400,  h: 256 },
  dialPanel:      { x: 560, y: 104, w: 600,  h: 256 },
  keypadOverlay:  { x: 240, y: 72, w: 800,  h: 304 },
  casebookOverlay:{ x: 20,  y: 66, w: 1240, h: 408 }
};

TL.invSlot = function (i) {
  return { x: 12 + i * 102, y: 428, w: 96, h: 50 };
};

// Sweep line per pressure level (1..4). Level 2 line 322 puts the tool chest
// (lid at 316) and toolbox inside the pendulum's swept zone; level 3 line 276
// reaches the bench; level 4 line 190 leaves only the wall tops clear.
TL.SWEEP_Y = { 1: 380, 2: 322, 3: 276, 4: 190 };

// Tick's perch base (feet) per pressure level: the owl climbs as sweep widens.
TL.TICK_BASE = { 1: 322, 2: 322, 3: 306, 4: 306 };
TL.TICK_X = 276;                // owl center x

// Hanging tool crate on its chain: it drops into reach as the sweep widens
// (searchable from level 2), ending in front of the toolbox lid at level 4.
TL.CRATE_X = 404;
TL.CRATE_W = 64;
TL.CRATE_H = 52;

TL.crateRect = function (level) {
  var tops = { 1: 176, 2: 232, 3: 264, 4: 296 };
  return { x: TL.CRATE_X, y: tops[level], w: TL.CRATE_W, h: TL.CRATE_H };
};

TL.rectsOverlap = function (a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
};

TL.pointIn = function (px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
};
