// FILE: render-room.js
// Draws the machine room: bells, almanac, hatch, pendulum sweep, chest, crate,
// lever. Pure function of (state, t): same state, same frame.
var TL = window.TL || (window.TL = {});

TL.C = {
  teak: "#6e4a2a", teakDark: "#4a3018", teakLight: "#96693c",
  brass: "#e8b44a", brassLight: "#ffd97a", iron: "#2b4258", ironLight: "#5a7694",
  parchment: "#f2e3b8", parchmentDark: "#c9b37e", ink: "#241a10",
  red: "#d94a36", green: "#57b868", amber: "#f09a34", cream: "#fff3d6",
  sweepBand: "rgba(240,154,52,0.22)", sweepLine: "#ffd97a",
  wallTop: "#226078", wallBot: "#173d52", wallLine: "rgba(255,243,214,0.07)",
  hudTeal: "#173a52", floorTop: "#96693c", floorBot: "#5e3d20",
  nightTop: "#10294a", nightBot: "#2a5a8a", moon: "#fff3d6",
  bookCols: ["#a03a2e", "#2e6b62", "#c98a2e", "#6b3a5e", "#4a7a3a", "#33507a", "#8a5a2e"]
};

TL.box = function (ctx, r, fill, stroke, lw) {
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
};

TL.text = function (ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || "bold") + " " + size + "px Arial, Helvetica, sans-serif";
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
};

TL.circle = function (ctx, x, y, r, fill, stroke, lw) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
};

// ---- v2.1 scenery: the room behind the panels ------------------------------
// Everything here is a pure function of (state, t, seed): no Math.random, no
// Date.now. Scenery draws first; every labeled panel draws over it, so no
// label can be covered. Prop rects live in layout-rects.js (TL.R) and are
// paired against labeled panels in test-rects.js.

TL.drawWallFloor = function (ctx, s) {
  var g = ctx.createLinearGradient(0, 58, 0, TL.FLOOR_Y);
  g.addColorStop(0, TL.C.wallTop); g.addColorStop(1, TL.C.wallBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 58, TL.W, TL.FLOOR_Y - 58);
  // diamond wallpaper, faint
  ctx.strokeStyle = TL.C.wallLine; ctx.lineWidth = 1;
  ctx.beginPath();
  for (var dx = -480; dx < TL.W + 480; dx += 48) {
    ctx.moveTo(dx, 58); ctx.lineTo(dx + 342, TL.FLOOR_Y);
    ctx.moveTo(dx + 342, 58); ctx.lineTo(dx, TL.FLOOR_Y);
  }
  ctx.stroke();
  // ceiling beam + crown line
  ctx.fillStyle = "#0f2c40";
  ctx.fillRect(0, 58, TL.W, 12);
  ctx.fillStyle = "rgba(217,164,65,0.35)";
  ctx.fillRect(0, 70, TL.W, 2);
  // wainscot: darker lower wall, rail at y330, stiles every 160 px
  ctx.fillStyle = "rgba(10,32,48,0.45)";
  ctx.fillRect(0, 336, TL.W, 24);
  ctx.fillStyle = TL.C.teakDark;
  ctx.fillRect(0, 330, TL.W, 6);
  ctx.fillStyle = "rgba(217,164,65,0.25)";
  ctx.fillRect(0, 330, TL.W, 1);
  ctx.fillStyle = "rgba(10,32,48,0.55)";
  for (var sx = 80; sx < TL.W; sx += 160) ctx.fillRect(sx, 336, 4, 24);
  // floor: perspective planks y360-400, seams fan from a vanishing point
  var fg = ctx.createLinearGradient(0, 360, 0, TL.FLOOR_Y);
  fg.addColorStop(0, TL.C.floorTop); fg.addColorStop(1, TL.C.floorBot);
  ctx.fillStyle = fg;
  ctx.fillRect(0, 360, TL.W, 40);
  ctx.strokeStyle = "rgba(36,26,16,0.5)"; ctx.lineWidth = 1.5;
  ctx.beginPath();
  [368, 380, 392].forEach(function (yy) { ctx.moveTo(0, yy); ctx.lineTo(TL.W, yy); });
  for (var fx = -200; fx <= TL.W + 200; fx += 90) {
    ctx.moveTo(640 + (fx - 640) * 0.45, 360); ctx.lineTo(fx, TL.FLOOR_Y);
  }
  ctx.stroke();
  // skirting board
  ctx.fillStyle = "#0f2c40";
  ctx.fillRect(0, 356, TL.W, 4);
  // oval rug leading to the escapement machine
  var rug = TL.R.rug;
  ctx.beginPath();
  ctx.ellipse(rug.x + rug.w / 2, rug.y + rug.h / 2, rug.w / 2, rug.h / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#8a2c3c"; ctx.fill();
  ctx.strokeStyle = TL.C.brass; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(rug.x + rug.w / 2, rug.y + rug.h / 2, rug.w / 2 - 14, rug.h / 2 - 4, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(242,201,107,0.55)"; ctx.lineWidth = 1.5; ctx.stroke();
};

TL.drawWindow = function (ctx, s) {
  var r = TL.R.windowRound;
  var cx = r.x + r.w / 2, cy = r.y + r.h / 2, rad = r.w / 2 - 3;
  // night sky inside the porthole
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.clip();
  var g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, TL.C.nightTop); g.addColorStop(1, TL.C.nightBot);
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // stars, seeded positions
  for (var i = 0; i < 14; i++) {
    var sxp = r.x + 6 + TL.wobble(s.gen.seed, 40 + i, 1) * (r.w - 12);
    var syp = r.y + 6 + TL.wobble(s.gen.seed, 40 + i, 2) * (r.h - 12);
    var tw = 0.5 + 0.5 * TL.wobble(s.gen.seed, 40 + i, Math.floor(s.t * 2));
    ctx.fillStyle = "rgba(244,234,210," + (0.35 + 0.55 * tw).toFixed(3) + ")";
    ctx.fillRect(sxp, syp, 3, 3);
  }
  // crescent moon, upper right
  TL.circle(ctx, cx + rad * 0.36, cy - rad * 0.38, rad * 0.44, "rgba(255,243,214,0.35)");
  TL.circle(ctx, cx + rad * 0.36, cy - rad * 0.38, rad * 0.34, TL.C.moon);
  TL.circle(ctx, cx + rad * 0.52, cy - rad * 0.46, rad * 0.29, TL.C.nightTop);
  // distant tower silhouette at the bottom of the glass
  ctx.fillStyle = "rgba(6,12,20,0.85)";
  ctx.fillRect(cx - 26, cy + 16, 14, 26);
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy + 16); ctx.lineTo(cx - 19, cy + 4); ctx.lineTo(cx - 10, cy + 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = TL.C.brassLight;
  ctx.fillRect(cx - 21, cy + 22, 3, 4);
  ctx.restore();
  // brass porthole ring + rivets + cross mullion
  TL.circle(ctx, cx, cy, rad, null, TL.C.brass, 7);
  TL.circle(ctx, cx, cy, rad - 4, null, TL.C.ink, 1.5);
  ctx.strokeStyle = TL.C.brass; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx - rad + 3, cy); ctx.lineTo(cx + rad - 3, cy);
  ctx.moveTo(cx, cy - rad + 3); ctx.lineTo(cx, cy + rad - 3);
  ctx.stroke();
  for (var k = 0; k < 8; k++) {
    var a = k * Math.PI / 4 + Math.PI / 8;
    TL.circle(ctx, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 3, TL.C.ink);
  }
};

TL.drawPainting = function (ctx, s) {
  var r = TL.R.painting;
  TL.box(ctx, r, TL.C.teakDark, TL.C.brass, 3);
  var ix = r.x + 6, iy = r.y + 6, iw = r.w - 12, ih = r.h - 12;
  var g = ctx.createLinearGradient(0, iy, 0, iy + ih);
  g.addColorStop(0, TL.C.nightTop); g.addColorStop(1, TL.C.nightBot);
  ctx.fillStyle = g;
  ctx.fillRect(ix, iy, iw, ih);
  TL.circle(ctx, ix + iw - 13, iy + 11, 6, TL.C.moon);
  TL.circle(ctx, ix + iw - 10, iy + 9.5, 5, TL.C.nightTop);
  // the tower, painted
  ctx.fillStyle = "#0a141f";
  ctx.fillRect(ix + 16, iy + 12, 16, ih - 12);
  ctx.beginPath();
  ctx.moveTo(ix + 13, iy + 12); ctx.lineTo(ix + 24, iy + 2); ctx.lineTo(ix + 35, iy + 12);
  ctx.closePath(); ctx.fill();
  TL.circle(ctx, ix + 24, iy + 21, 4.5, TL.C.parchment, TL.C.brass, 1);
  ctx.fillStyle = TL.C.brassLight;
  ctx.fillRect(ix + 21, iy + 30, 3, 4);
  ctx.fillRect(ix + 27, iy + 36, 3, 4);
};

TL.drawBookshelf = function (ctx, s) {
  var r = TL.R.bookshelf;
  TL.box(ctx, r, TL.C.teakDark, TL.C.ink, 3);
  ctx.fillStyle = "#241a10";
  ctx.fillRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
  var rows = [r.y + 8, r.y + 52];
  rows.forEach(function (ry, ri) {
    var bx = r.x + 9;
    var endX = r.x + r.w - 9;
    var i = 0;
    while (bx < endX - 8) {
      var bw = 7 + Math.floor(TL.wobble(s.gen.seed, ri * 31 + i, 3) * 5);
      var bh = 26 + Math.floor(TL.wobble(s.gen.seed, ri * 31 + i, 4) * 9);
      if (bx + bw > endX) bw = endX - bx;
      ctx.fillStyle = TL.C.bookCols[(ri * 3 + i) % TL.C.bookCols.length];
      ctx.fillRect(bx, ry + 36 - bh, bw, bh);
      ctx.fillStyle = "rgba(244,234,210,0.5)";
      ctx.fillRect(bx + 1, ry + 36 - bh + 3, bw - 2, 1.5);
      bx += bw + 1.5;
      i++;
    }
    ctx.fillStyle = TL.C.teakLight;
    ctx.fillRect(r.x + 5, ry + 36, r.w - 10, 4);
  });
  // a small brass bell keeps the top shelf
  ctx.beginPath();
  ctx.moveTo(r.x + r.w - 22, r.y + 16);
  ctx.quadraticCurveTo(r.x + r.w - 22, r.y + 8, r.x + r.w - 15, r.y + 8);
  ctx.quadraticCurveTo(r.x + r.w - 8, r.y + 8, r.x + r.w - 8, r.y + 16);
  ctx.lineTo(r.x + r.w - 6, r.y + 19); ctx.lineTo(r.x + r.w - 24, r.y + 19);
  ctx.closePath();
  ctx.fillStyle = TL.C.brass; ctx.fill();
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 1; ctx.stroke();
};

TL.drawLamp = function (ctx, s) {
  var r = TL.R.lamp;
  var cx = r.x + r.w / 2;
  var flick = 0.92 + 0.08 * TL.wobble(s.gen.seed, 77, Math.floor(s.t * 2));
  // warm wash on the wall around the lamp (panels draw over this)
  var g = ctx.createRadialGradient(cx, r.y + 30, 6, cx, r.y + 30, 200);
  g.addColorStop(0, "rgba(255,217,122," + (0.44 * flick).toFixed(3) + ")");
  g.addColorStop(1, "rgba(242,201,107,0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - 200, r.y - 30, 400, 330);
  // cord + brass shade + bulb
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(cx, 58); ctx.lineTo(cx, r.y + 14); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 29, r.y + 31); ctx.lineTo(cx - 10, r.y + 10);
  ctx.lineTo(cx + 10, r.y + 10); ctx.lineTo(cx + 29, r.y + 31);
  ctx.closePath();
  ctx.fillStyle = TL.C.brass; ctx.fill();
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = TL.C.brassLight; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 29, r.y + 31); ctx.lineTo(cx + 29, r.y + 31); ctx.stroke();
  TL.circle(ctx, cx, r.y + 33, 8, "#ffe9a8", TL.C.ink, 1);
};

TL.drawGearTrain = function (ctx, s) {
  var r = TL.R.gearTrain;
  // mounting plate behind the works
  TL.box(ctx, { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 }, "rgba(13,38,56,0.55)", "rgba(232,180,74,0.45)", 2);
  // one large gear behind the pendulum shaft, three meshing gears below it.
  // Phase mixes s.t with the elapsed fraction, so tooth angles differ between
  // shots (hero early, flood late) and the motion reads in a still frame.
  var ph = s.t + TL.clamp(s.elapsed / s.gen.timer, 0, 1) * 40;
  TL.drawGear(ctx, 632, 278, 60, ph * 0.45);
  TL.drawGear(ctx, 562, 324, 30, -ph * 1.6);
  TL.drawGear(ctx, 628, 336, 19, ph * 2.4);
  TL.drawGear(ctx, 682, 320, 25, -ph * 1.1);
  // brass axle caps
  TL.circle(ctx, 632, 278, 8, TL.C.brassLight, TL.C.ink, 1.5);
};

TL.drawPlant = function (ctx, s) {
  var r = TL.R.plant;
  var cx = r.x + r.w / 2;
  // leaves
  ctx.fillStyle = "#3f7a4a";
  for (var i = 0; i < 6; i++) {
    var a = -Math.PI / 2 + (i - 2.5) * 0.42 + TL.wobble(s.gen.seed, 60 + i, 5) * 0.12;
    var lx = cx + Math.cos(a) * 11, ly = r.y + 24 + Math.sin(a) * 11;
    ctx.save();
    ctx.translate(lx, ly); ctx.rotate(a + Math.PI / 2);
    ctx.beginPath(); ctx.ellipse(0, -7, 4, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#2e5c38";
  ctx.beginPath(); ctx.ellipse(cx, r.y + 22, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
  // terracotta pot
  ctx.beginPath();
  ctx.moveTo(cx - 12, r.y + 30); ctx.lineTo(cx + 12, r.y + 30);
  ctx.lineTo(cx + 9, r.y + r.h - 2); ctx.lineTo(cx - 9, r.y + r.h - 2);
  ctx.closePath();
  ctx.fillStyle = "#a85a38"; ctx.fill();
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "#7a3f26";
  ctx.fillRect(cx - 13, r.y + 27, 26, 5);
};

TL.drawBenchBooks = function (ctx, s) {
  var r = TL.R.benchBooks;
  var cols = ["#33507a", "#a03a2e", "#2e6b62"];
  for (var i = 0; i < 3; i++) {
    var bw = r.w - i * 3;
    ctx.fillStyle = cols[i];
    ctx.fillRect(r.x + i * 1.5, r.y + r.h - 5 - i * 5, bw, 5);
    ctx.fillStyle = "rgba(244,234,210,0.6)";
    ctx.fillRect(r.x + i * 1.5 + 2, r.y + r.h - 3.5 - i * 5, bw - 6, 1.2);
  }
  // rolled plan leaning on the stack
  ctx.save();
  ctx.translate(r.x + r.w - 4, r.y + 6); ctx.rotate(0.5);
  ctx.fillStyle = TL.C.parchment;
  ctx.fillRect(-2.5, -8, 5, 15);
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 1; ctx.strokeRect(-2.5, -8, 5, 15);
  ctx.restore();
};

TL.drawKeyRack = function (ctx, s) {
  var r = TL.R.keyRack;
  TL.box(ctx, r, TL.C.teakDark, TL.C.brass, 2);
  for (var i = 0; i < 3; i++) {
    var kx = r.x + r.w / 2, ky = r.y + 12 + i * 20;
    TL.circle(ctx, kx, ky, 2.5, TL.C.brassLight, TL.C.ink, 1); // hook
    if (i < 2) {
      // hanging key: bow + shaft + teeth
      TL.circle(ctx, kx, ky + 7, 5.5, null, i === 0 ? TL.C.brassLight : "#b9c2cc", 2.5);
      ctx.strokeStyle = i === 0 ? TL.C.brassLight : "#b9c2cc"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(kx, ky + 12); ctx.lineTo(kx, ky + 19); ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(kx, ky + 16); ctx.lineTo(kx + 5, ky + 16);
      ctx.moveTo(kx, ky + 19); ctx.lineTo(kx + 5, ky + 19);
      ctx.stroke();
    }
  }
};

TL.drawScenery = function (ctx, s) {
  TL.drawWallFloor(ctx, s);
  TL.drawWindow(ctx, s);
  TL.drawPainting(ctx, s);
  TL.drawBookshelf(ctx, s);
  TL.drawGearTrain(ctx, s);
  TL.drawPlant(ctx, s);
  TL.drawBenchBooks(ctx, s);
  TL.drawKeyRack(ctx, s);
  TL.drawLamp(ctx, s);
  // giant brass halo ring behind the tower clock: the room's focal object
  var ccx = TL.R.clockFace.x + TL.R.clockFace.w / 2, ccy = TL.R.clockFace.y + TL.R.clockFace.h / 2;
  TL.circle(ctx, ccx, ccy, 68, "rgba(255,243,214,0.10)", "rgba(232,180,74,0.85)", 9);
  TL.circle(ctx, ccx, ccy, 58, null, "rgba(255,217,122,0.5)", 2.5);
  // clock glow wash on the wall (the clock face draws over its center)
  var g = ctx.createRadialGradient(ccx, ccy, 10, ccx, ccy, 105);
  g.addColorStop(0, "rgba(242,201,107,0.16)");
  g.addColorStop(1, "rgba(242,201,107,0)");
  ctx.fillStyle = g;
  ctx.fillRect(ccx - 105, ccy - 105, 210, 210);
};

// Final light pass: a faint lamp overlay + corner vignette. Alphas stay low
// so every label keeps its contrast; Tick draws after this and stays crisp.
TL.drawLighting = function (ctx, s) {
  var r = TL.R.lamp, cx = r.x + r.w / 2;
  var flick = 0.92 + 0.08 * TL.wobble(s.gen.seed, 77, Math.floor(s.t * 2));
  var g = ctx.createRadialGradient(cx, r.y + 30, 8, cx, r.y + 30, 230);
  g.addColorStop(0, "rgba(242,201,107," + (0.10 * flick).toFixed(3) + ")");
  g.addColorStop(1, "rgba(242,201,107,0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - 230, 58, 460, 342);
  var v = ctx.createRadialGradient(640, 235, 430, 640, 235, 780);
  v.addColorStop(0, "rgba(5,9,7,0)");
  v.addColorStop(1, "rgba(5,9,7,0.20)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 58, TL.W, TL.FLOOR_Y - 58);
};

TL.drawAlmanac = function (ctx, s, r, big) {
  TL.box(ctx, r, TL.C.parchment, TL.C.ink, 3);
  TL.text(ctx, "ALMANAC", r.x + r.w / 2, r.y + (big ? 26 : 17), big ? 26 : 18, TL.C.ink, "center");
  var cols = 7, rows = 4;
  var gw = r.w - 20, gh = r.h - (big ? 106 : 44);
  var cw = gw / cols, ch = gh / rows;
  var code = s.gen.dialCode;
  for (var d = 1; d <= 28; d++) {
    var cx = r.x + 10 + ((d - 1) % cols) * cw + cw / 2;
    var cy = r.y + (big ? 56 : 34) + Math.floor((d - 1) / cols) * ch + ch / 2;
    TL.text(ctx, String(d), cx, cy, big ? 22 : 15, TL.C.ink, "center");
    if (code.indexOf(d) >= 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, (big ? 20 : 12.5), 0, Math.PI * 2);
      ctx.strokeStyle = TL.C.red; ctx.lineWidth = big ? 5 : 4; ctx.stroke();
    }
  }
  if (big) {
    TL.text(ctx, "THE CLUE HIDES IN PLAIN SIGHT", r.x + r.w / 2, r.y + r.h - 36, 12, TL.C.ink, "center");
    TL.text(ctx, "RED CIRCLES: " + code.join(" · "), r.x + r.w / 2, r.y + r.h - 14, 20, TL.C.red, "center");
  }
};

TL.drawBells = function (ctx, s, r) {
  TL.box(ctx, r, TL.C.teakDark, TL.C.brass, 2);
  TL.text(ctx, "CASTING YEARS", r.x + r.w / 2, r.y + 10, 14, TL.C.brassLight, "center");
  for (var i = 0; i < 4; i++) {
    var bx = r.x + 8 + i * 52, by = r.y + 17;
    ctx.beginPath();
    ctx.moveTo(bx + 6, by + 20);
    ctx.quadraticCurveTo(bx + 6, by + 3, bx + 22, by + 2);
    ctx.quadraticCurveTo(bx + 38, by + 3, bx + 38, by + 20);
    ctx.lineTo(bx + 42, by + 24); ctx.lineTo(bx + 2, by + 24);
    ctx.closePath();
    ctx.fillStyle = TL.C.brass; ctx.fill();
    ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2; ctx.stroke();
    TL.circle(ctx, bx + 22, by + 26, 3, TL.C.ink);
    // year on a parchment tag under the bell: reads at 768 px, unlike ink on brass
    TL.box(ctx, { x: bx - 1, y: by + 29, w: 46, h: 15 }, TL.C.parchment, TL.C.ink, 1);
    TL.text(ctx, String(s.gen.bellDisplay[i]), bx + 22, by + 36.5, 14.5, TL.C.ink, "center");
  }
};

TL.drawClock = function (ctx, s, r) {
  var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  // brass ring, parchment face
  TL.circle(ctx, cx, cy, r.w / 2, TL.C.parchment, TL.C.brass, 9);
  TL.circle(ctx, cx, cy, r.w / 2 - 6, null, TL.C.brass, 1.5);
  // Roman numerals at the quarters, tick marks between
  var roman = { 0: "XII", 3: "III", 6: "VI", 9: "IX" };
  for (var i = 0; i < 12; i++) {
    var a = i * Math.PI / 6;
    if (roman[i]) {
      TL.text(ctx, roman[i], cx + Math.sin(a) * 28, cy - Math.cos(a) * 28, 15, TL.C.ink, "center");
    } else {
      ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * 27, cy - Math.cos(a) * 27);
      ctx.lineTo(cx + Math.sin(a) * 33, cy - Math.cos(a) * 33);
      ctx.stroke();
    }
  }
  // hands: minute hand sweeps the full shift, hour hand creeps; the red
  // final-bell hand keeps its old meaning (one turn = the whole timer)
  var frac = TL.clamp(s.elapsed / s.gen.timer, 0, 1);
  var ma = -Math.PI / 2 + frac * Math.PI * 2;
  var ha = -Math.PI / 2 + frac * Math.PI * 2 / 6;
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ha) * 21, cy + Math.sin(ha) * 21); ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ma) * 31, cy + Math.sin(ma) * 31); ctx.stroke();
  ctx.strokeStyle = TL.C.red; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ma + Math.PI) * 12, cy + Math.sin(ma + Math.PI) * 12); ctx.stroke();
  TL.circle(ctx, cx, cy, 5.5, TL.C.brass, TL.C.ink, 2);
  TL.box(ctx, { x: TL.R.clockLabel.x - 6, y: TL.R.clockLabel.y - 2, w: TL.R.clockLabel.w + 12, h: TL.R.clockLabel.h + 4 }, TL.C.teakDark);
  TL.text(ctx, "TOWER CLOCK", TL.R.clockLabel.x + 52, TL.R.clockLabel.y + 10, 15, TL.C.cream, "center");
};

TL.drawDialWall = function (ctx, s, r, glow) {
  if (glow) {
    ctx.save();
    ctx.shadowColor = TL.C.amber; ctx.shadowBlur = 30;
    TL.box(ctx, r, TL.C.iron, TL.C.amber, 3);
    ctx.restore();
  } else {
    TL.box(ctx, r, TL.C.iron, TL.C.ironLight, 3);
  }
  TL.text(ctx, "LOCK B · DIAL", r.x + r.w / 2, r.y + 16, 17, TL.C.brassLight, "center");
  for (var i = 0; i < 3; i++) {
    var wx = r.x + 22 + i * 48;
    TL.box(ctx, { x: wx, y: r.y + 34, w: 40, h: 52 }, TL.C.parchment, TL.C.ink, 2);
    TL.text(ctx, String(s.dial[i]), wx + 20, r.y + 60, 36, TL.C.ink, "center");
  }
  var st = s.locks.B ? "OPEN" : (s.dialWound ? "WOUND — TURN IT" : "NEEDS WINDING KEY");
  TL.text(ctx, st, r.x + r.w / 2, r.y + 104, 14.5, s.locks.B ? TL.C.green : TL.C.amber, "center");
  TL.circle(ctx, r.x + r.w / 2, r.y + 128, 11, s.locks.B ? TL.C.green : TL.C.red, TL.C.ink, 2);
};

TL.drawDoor = function (ctx, s, r) {
  // vertical planks, alternating shades, grain lines
  var planks = 5, pw = r.w / planks;
  for (var pi = 0; pi < planks; pi++) {
    ctx.fillStyle = pi % 2 ? "#6e4a2a" : "#7d5633";
    ctx.fillRect(r.x + pi * pw, r.y, pw, r.h);
    ctx.strokeStyle = "rgba(20,12,6,0.45)"; ctx.lineWidth = 1;
    ctx.beginPath();
    var gx = r.x + pi * pw + pw * (0.3 + 0.4 * TL.wobble(s.gen.seed, 90 + pi, 6));
    ctx.moveTo(gx, r.y + 6); ctx.lineTo(gx + 3, r.y + r.h - 6);
    ctx.stroke();
  }
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2;
  ctx.beginPath();
  for (var pj = 1; pj < planks; pj++) {
    ctx.moveTo(r.x + pj * pw, r.y); ctx.lineTo(r.x + pj * pw, r.y + r.h);
  }
  ctx.stroke();
  // three iron bands with rivets (plaque and lock pips draw over them)
  [42, 158, 262].forEach(function (by) {
    ctx.fillStyle = TL.C.iron;
    ctx.fillRect(r.x, r.y + by, r.w, 14);
    ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x, r.y + by, r.w, 14);
    for (var rv = 0; rv < 6; rv++) {
      TL.circle(ctx, r.x + 14 + rv * (r.w - 28) / 5, r.y + by + 7, 2.6, TL.C.ironLight, TL.C.ink, 1);
    }
  });
  TL.box(ctx, r, null, TL.C.ironLight, 4);
  var p = TL.R.doorPlaque;
  TL.box(ctx, p, TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, "READ THE YEARS", p.x + p.w / 2, p.y + 16, 17, TL.C.ink, "center");
  TL.text(ctx, "ON THE BELLS", p.x + p.w / 2, p.y + 37, 17, TL.C.ink, "center");
  var locks = [["A", s.locks.A], ["B", s.locks.B], ["C", s.locks.C]];
  for (var i = 0; i < 3; i++) {
    var ly = r.y + 130 + i * 44;
    TL.circle(ctx, r.x + 32, ly, 16, locks[i][1] ? TL.C.green : TL.C.red, TL.C.ink, 2);
    TL.text(ctx, locks[i][0], r.x + 32, ly + 1, 16, "#fff", "center");
    TL.text(ctx, locks[i][1] ? "OPEN" : "LOCKED", r.x + 56, ly + 1, 16, TL.C.cream, "left");
  }
  TL.text(ctx, "IRON HATCH · EXIT", r.x + r.w / 2, r.y + r.h - 16, 16, TL.C.brassLight, "center");
};

TL.drawChest = function (ctx, s, r) {
  TL.box(ctx, r, "#96693c", TL.C.ink, 3);
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(r.x, r.y + 14); ctx.lineTo(r.x + r.w, r.y + 14); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 18, r.y); ctx.lineTo(r.x + 18, r.y + r.h);
  ctx.moveTo(r.x + r.w - 18, r.y); ctx.lineTo(r.x + r.w - 18, r.y + r.h);
  ctx.moveTo(r.x, r.y + 30); ctx.lineTo(r.x + r.w, r.y + 30);
  ctx.stroke();
  TL.box(ctx, { x: r.x + r.w / 2 - 10, y: r.y + 10, w: 20, h: 16 }, TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, "TOOL CHEST", r.x + r.w / 2, r.y + 40, 14, TL.C.cream, "center");
  if (!s.gearSpots.chest) {
    ctx.save();
    ctx.shadowColor = TL.C.brassLight; ctx.shadowBlur = 14;
    TL.drawGear(ctx, r.x + 26, r.y + 24, 10, s.t);
    ctx.restore();
  }
};

TL.drawPendulum = function (ctx, s, lvl) {
  var surfY = TL.SWEEP_Y[lvl];
  ctx.fillStyle = TL.C.sweepBand;
  ctx.fillRect(0, surfY, TL.W, TL.FLOOR_Y - surfY);
  ctx.strokeStyle = "rgba(242,201,107,0.35)"; ctx.lineWidth = 2;
  ctx.beginPath();
  for (var x = -40; x < TL.W; x += 46) {
    ctx.moveTo(x, TL.FLOOR_Y); ctx.lineTo(x + 30, surfY);
  }
  ctx.stroke();
  ctx.strokeStyle = TL.C.sweepLine; ctx.lineWidth = 3;
  ctx.setLineDash([14, 8]);
  ctx.beginPath(); ctx.moveTo(0, surfY); ctx.lineTo(TL.W, surfY); ctx.stroke();
  ctx.setLineDash([]);
  // dashed sweep line; the HUD meter names the level

  var amp = [0, 0.16, 0.30, 0.44, 0.58][lvl];
  var ang = amp * Math.sin(s.t * 1.9);
  var px = 640, py = 62, len = 292;
  var bx = px + Math.sin(ang) * len, by = py + Math.cos(ang) * len;
  ctx.strokeStyle = TL.C.brassLight; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
  ctx.save();
  ctx.shadowColor = TL.C.brassLight; ctx.shadowBlur = 26;
  TL.circle(ctx, bx, by, 40, TL.C.brass, TL.C.ink, 4);
  ctx.restore();
  TL.circle(ctx, bx, by, 18, TL.C.brassLight, TL.C.ink, 2.5);
  TL.circle(ctx, px, py, 11, TL.C.iron, TL.C.brass, 2.5);

  // brass counterweight on its chain: descends with the elapsed fraction,
  // so hero (early) and flood (late) frames show it at different heights
  var frac = TL.clamp(s.elapsed / s.gen.timer, 0, 1);
  var cwY = 100 + frac * 140;
  ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1043, 62); ctx.lineTo(1043, cwY); ctx.stroke();
  for (var lk = 66; lk < cwY - 4; lk += 9) {
    TL.circle(ctx, 1043, lk, 3, null, TL.C.ironLight, 1.5);
  }
  TL.box(ctx, { x: 1024, y: cwY, w: 38, h: 50 }, TL.C.brass, TL.C.ink, 2.5);
  ctx.fillStyle = "rgba(36,26,16,0.35)";
  ctx.fillRect(1024, cwY + 33, 38, 4);
  TL.text(ctx, "WT", 1043, cwY + 18, 15, TL.C.ink, "center");
};

TL.drawRoom = function (ctx, s, meta) {
  var lvl = TL.sweepLevel(s);
  TL.drawScenery(ctx, s); // teal paneled wall, porthole moon, floor, rug, props

  TL.box(ctx, { x: 240, y: 120, w: 12, h: 280 }, TL.C.teakDark, TL.C.ink, 1); // perch post
  [TL.R.shelfTop, TL.R.shelfMid, TL.R.shelfLow].forEach(function (sh) {
    TL.box(ctx, sh, TL.C.teakLight, TL.C.ink, 2);
  });
  TL.drawAlmanac(ctx, s, TL.R.almanac, false);
  TL.drawBells(ctx, s, TL.R.bells);
  TL.drawDialWall(ctx, s, TL.R.dialWall, s.highlight === "dial" || TL.stagedGlow === "dial");

  var la = TL.R.lockerA;
  TL.box(ctx, la, TL.C.teakDark, TL.C.brass, 3);
  TL.text(ctx, "LOCK A", la.x + la.w / 2, la.y + 16, 16, TL.C.brassLight, "center");
  TL.circle(ctx, la.x + la.w / 2, la.y + 46, 17, s.locks.A ? TL.C.green : TL.C.red, TL.C.ink, 2);
  TL.text(ctx, s.locks.A ? "OPEN" : "KEY", la.x + la.w / 2, la.y + 46, 11.5, "#fff", "center");
  TL.text(ctx, s.locks.A ? "KEY OUT" : "KEY INSIDE", la.x + la.w / 2, la.y + 78, 14, TL.C.cream, "center");

  var kp = TL.R.keypadWall;
  var sealed = TL.timeLeft(s) <= TL.KEYPAD_SEAL_AT && !s.locks.C;
  TL.box(ctx, kp, TL.C.iron, sealed ? TL.C.red : TL.C.brass, 3);
  TL.text(ctx, "LOCK C", kp.x + kp.w / 2, kp.y + 14, 13.5, TL.C.brassLight, "center");
  for (var d = 0; d < 9; d++) {
    TL.box(ctx, { x: kp.x + 8 + (d % 3) * 15, y: kp.y + 26 + Math.floor(d / 3) * 16, w: 12, h: 13 }, TL.C.parchment, TL.C.ink, 1);
  }
  TL.circle(ctx, kp.x + kp.w / 2, kp.y + 86, 9, s.locks.C ? TL.C.green : TL.C.red, TL.C.ink, 2);
  TL.text(ctx, s.locks.C ? "OPEN" : (sealed ? "SEALED" : "KEYPAD"), kp.x + kp.w / 2, kp.y + 100, 12, TL.C.cream, "center");

  TL.drawDoor(ctx, s, TL.R.door);

  var lm = TL.R.leverMachine;
  TL.box(ctx, lm, TL.C.iron, TL.C.brass, 3);
  ctx.strokeStyle = TL.C.brassLight; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(lm.x + 58, lm.y + 66);
  ctx.lineTo(lm.x + (s.leverUsed ? 92 : 28), lm.y + 16);
  ctx.stroke();
  TL.circle(ctx, lm.x + (s.leverUsed ? 92 : 28), lm.y + 16, 9, TL.C.red, TL.C.ink, 2);
  TL.box(ctx, { x: lm.x + 6, y: lm.y + 66, w: lm.w - 12, h: 20 }, TL.C.teakDark, TL.C.ink, 1);
  TL.text(ctx, s.leverUsed ? "LEVER USED" : "ESCAPEMENT", lm.x + lm.w / 2, lm.y + 76, 13.5, TL.C.cream, "center");

  TL.box(ctx, TL.R.bench, TL.C.teakLight, TL.C.ink, 2);
  var tb = TL.R.toolbox;
  TL.box(ctx, tb, "#a04a38", TL.C.ink, 3);
  TL.text(ctx, "TOOLBOX", tb.x + tb.w / 2, tb.y + 21, 15, TL.C.cream, "center");

  var cr = TL.crateRect(lvl);
  ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cr.x + cr.w / 2, 62); ctx.lineTo(cr.x + cr.w / 2, cr.y); ctx.stroke();
  TL.box(ctx, cr, TL.C.teakLight, TL.C.ink, 3);
  ctx.beginPath();
  ctx.moveTo(cr.x, cr.y); ctx.lineTo(cr.x + cr.w, cr.y + cr.h);
  ctx.moveTo(cr.x + cr.w, cr.y); ctx.lineTo(cr.x, cr.y + cr.h);
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2; ctx.stroke();
  TL.text(ctx, "CRATE", cr.x + cr.w / 2, cr.y + cr.h / 2, 13, TL.C.cream, "center");

  TL.drawPendulum(ctx, s, lvl);
  TL.drawClock(ctx, s, TL.R.clockFace); // after pendulum: label stays readable
  // crate label redrawn after the pendulum rod, same pattern as TOWER CLOCK
  TL.box(ctx, { x: cr.x + 4, y: cr.y + cr.h / 2 - 10, w: cr.w - 8, h: 20 }, TL.C.teakDark, TL.C.ink, 1);
  TL.text(ctx, "CRATE", cr.x + cr.w / 2, cr.y + cr.h / 2, 13.5, TL.C.cream, "center");
  TL.drawChest(ctx, s, TL.R.chest);

  if (lvl >= 2) {
    var tg = TL.R.sweptTag;
    TL.box(ctx, tg, "#16100c", TL.C.red, 2);
    TL.text(ctx, "FLOOR TOOLS SWEPT", tg.x + tg.w / 2, tg.y + 12, 14.5, "#ff8a76", "center");
  }
  if (lvl >= 3) {
    var tg2 = TL.R.sweptTag2;
    TL.box(ctx, tg2, "#16100c", TL.C.red, 2);
    TL.text(ctx, "BENCH TOOLS SWEPT", tg2.x + tg2.w / 2, tg2.y + 12, 14.5, "#ff8a76", "center");
  }
  if (s.hold > 0) {
    var hb = TL.R.holdBox;
    TL.box(ctx, hb, "#16100c", TL.C.amber, 3);
    TL.text(ctx, "HOLD 0:" + (Math.ceil(s.hold) < 10 ? "0" : "") + Math.ceil(s.hold), hb.x + hb.w / 2, hb.y + 20, 22, TL.C.amber, "center");
  }
  for (var m = 0; m < 14; m++) {
    var mx = 60 + TL.wobble(s.gen.seed, m, 0) * 1160;
    var my = 80 + ((TL.wobble(s.gen.seed, m, 7) * 300 + s.t * 9) % 300);
    TL.circle(ctx, mx, my, 2, "rgba(244,234,210,0.5)");
  }
  TL.drawLighting(ctx, s); // lamp overlay + vignette, under Tick so he stays crisp
  TL.drawTick(ctx, s);
  if (s.highlight) TL.drawHighlight(ctx, s);
};


