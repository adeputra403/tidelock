// FILE: render-casebook.js
// The casebook: meta-progression proof. A 24-shift ladder, nine named clue
// cards, five badges (LAST BELL still locked), the ending card and run stats —
// all in large blocks that survive the contact sheet's small cell.
var TL = window.TL || (window.TL = {});

TL.badgeEarned = function (meta, id) {
  var doneCount = Object.keys(meta.done).length;
  if (id === "first") return doneCount >= 1;
  if (id === "swift") return meta.bestTimeLeft >= 180;
  if (id === "gears") return meta.totalGears >= 3;
  if (id === "solver") return meta.solverOk >= 24;
  if (id === "bell") {
    for (var k in meta.done) { if (meta.done[k].timeLeft <= 30) return true; }
    return false;
  }
  return false;
};

TL.drawCasebook = function (ctx, s, meta) {
  ctx.fillStyle = "rgba(20,12,6,0.85)";
  ctx.fillRect(0, 58, TL.W, TL.H - 58);
  var ov = TL.R.casebookOverlay;
  TL.box(ctx, ov, TL.C.hudTeal, TL.C.brass, 3);
  TL.text(ctx, "CASEBOOK — 24 SHIFTS · 9 NAMED CLUES · 8-SLOT KIT", ov.x + ov.w / 2, ov.y + 24, 23, TL.C.brassLight, "center");
  TL.text(ctx, meta.solverOk + "/24 SHIFTS SOLVER-VERIFIED SOLVABLE", ov.x + ov.w / 2, ov.y + 48, 17, TL.C.green, "center");

  // shift ladder
  TL.text(ctx, "SHIFT LADDER", ov.x + 30, ov.y + 78, 16, TL.C.cream, "left");
  for (var i = 0; i < 24; i++) {
    var tx = ov.x + 30 + (i % 8) * 62, ty = ov.y + 92 + Math.floor(i / 8) * 56;
    var done = !!meta.done[i];
    var cur = i === s.gen.index;
    var playable = i === 0 || !!meta.done[i - 1] || done;
    TL.box(ctx, { x: tx, y: ty, w: 54, h: 48 }, done ? TL.C.green : (cur ? TL.C.amber : TL.C.iron),
      playable ? TL.C.brass : TL.C.ironLight, 2);
    TL.text(ctx, String(i + 1), tx + 27, ty + 18, 20, done || cur ? TL.C.ink : TL.C.cream, "center");
    TL.text(ctx, done ? "DONE" : (cur ? "NOW" : (playable ? "OPEN" : "LOCKED")), tx + 27, ty + 37, 11.5,
      done || cur ? TL.C.ink : TL.C.cream, "center");
    if (playable) TL.buttons.push({ id: "playShift", data: i, rect: { x: tx, y: ty, w: 54, h: 48 } });
  }

  // named clue cards
  var cx0 = ov.x + 560;
  TL.text(ctx, "NINE NAMED CLUES", cx0, ov.y + 78, 16, TL.C.cream, "left");
  for (var c = 0; c < 9; c++) {
    var cxx = cx0 + (c % 3) * 218, cyy = ov.y + 92 + Math.floor(c / 3) * 56;
    var found = !!meta.clues[c];
    TL.box(ctx, { x: cxx, y: cyy, w: 208, h: 48 }, found ? TL.C.parchment : TL.C.iron, TL.C.brass, 2);
    TL.text(ctx, found ? TL.CLUE_CARDS[c] : "— not yet found —", cxx + 104, cyy + 24, 15,
      found ? TL.C.ink : TL.C.ironLight, "center");
  }

  // badges
  TL.text(ctx, "BADGES", ov.x + 30, ov.y + 292, 16, TL.C.cream, "left");
  for (var b = 0; b < TL.BADGES.length; b++) {
    var bx = ov.x + 30 + b * 196;
    var earned = TL.badgeEarned(meta, TL.BADGES[b].id);
    TL.box(ctx, { x: bx, y: ov.y + 306, w: 186, h: 52 }, earned ? TL.C.brass : "#16100c", earned ? TL.C.ink : TL.C.red, 2);
    TL.text(ctx, TL.BADGES[b].name, bx + 93, ov.y + 323, 16.5, earned ? TL.C.ink : "#ff8a76", "center");
    TL.text(ctx, earned ? "EARNED" : "LOCKED", bx + 93, ov.y + 343, 12.5, earned ? TL.C.ink : "#ff8a76", "center");
  }

  // ending card + stats
  var ex = ov.x + 1010;
  TL.box(ctx, { x: ex, y: ov.y + 306, w: 188, h: 52 }, TL.C.iron, TL.C.brass, 2);
  TL.text(ctx, "ENDING: THE LAST BELL", ex + 94, ov.y + 323, 14.5, TL.C.brassLight, "center");
  TL.text(ctx, "escape shift 24", ex + 94, ov.y + 343, 12.5, TL.C.cream, "center");
  var doneCount = Object.keys(meta.done).length;
  TL.text(ctx, "SHIFTS DONE " + doneCount + "/24 · BEST " + TL.fmtTime(meta.bestTimeLeft) + " LEFT · GEARS " + meta.totalGears,
    ov.x + ov.w / 2, ov.y + 382, 15, TL.C.cream, "center");

  var close = { x: ov.x + ov.w - 44, y: ov.y + 10, w: 34, h: 34 };
  TL.box(ctx, close, TL.C.red, TL.C.ink, 2);
  TL.text(ctx, "×", close.x + 17, close.y + 17, 22, "#fff", "center");
  TL.buttons.push({ id: "closeOverlay", rect: close });
};

TL.drawEndPanel = function (ctx, s, meta) {
  ctx.fillStyle = "rgba(20,12,6,0.78)";
  ctx.fillRect(0, 58, TL.W, TL.FLOOR_Y - 58);
  var r = { x: 340, y: 120, w: 600, h: 230 };
  TL.box(ctx, r, TL.C.hudTeal, TL.C.brass, 3);
  if (s.phase === "won") {
    TL.text(ctx, "ESCAPED — SHIFT " + (s.gen.index + 1) + " CLEAR", r.x + 300, r.y + 44, 26, TL.C.green, "center");
    TL.text(ctx, "Time left " + TL.fmtTime(TL.timeLeft(s)) + " · Gears " + s.gears + "/3 · Score " + s.score,
      r.x + 300, r.y + 84, 18, TL.C.cream, "center");
    TL.text(ctx, "Tick settles on the beam. The bell rings on an empty room.", r.x + 300, r.y + 114, 14, TL.C.brassLight, "center");
  } else {
    TL.text(ctx, "THE FINAL BELL", r.x + 300, r.y + 44, 26, "#ff8a76", "center");
    TL.text(ctx, "The sweep took the whole room. Tick escapes through the vent.", r.x + 300, r.y + 84, 16, TL.C.cream, "center");
    TL.text(ctx, "Locks opened: " + ((s.locks.A ? 1 : 0) + (s.locks.B ? 1 : 0) + (s.locks.C ? 1 : 0)) + " of 3", r.x + 300, r.y + 114, 14, TL.C.brassLight, "center");
  }
  var next = { x: r.x + 70, y: r.y + 150, w: 210, h: 48 };
  var retry = { x: r.x + 320, y: r.y + 150, w: 210, h: 48 };
  TL.box(ctx, next, TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, s.gen.index < 23 ? "NEXT SHIFT" : "CASEBOOK", next.x + 105, next.y + 24, 17, TL.C.ink, "center");
  TL.box(ctx, retry, TL.C.teakLight, TL.C.brass, 2);
  TL.text(ctx, "RETRY SHIFT", retry.x + 105, retry.y + 24, 17, TL.C.cream, "center");
  TL.buttons.push({ id: "nextShift", rect: next });
  TL.buttons.push({ id: "retryShift", rect: retry });
};
