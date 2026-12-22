// FILE: render-room.js
// Draws the machine room around one focal object: the giant tower clock at
// frame center, its pendulum sweeping in front of the works, gears meshing
// behind the face. Few, large labels; everything else is the room itself —
// teak-grain plank walls in deep navy-teal, a perspective plank floor, a rug.
// Pure function of (state, t): same state, same frame.
var TL = window.TL || (window.TL = {});

TL.C = {
  teak: "#6e4a2a", teakDark: "#4a3018", teakLight: "#96693c",
  brass: "#e8b44a", brassLight: "#ffd97a", iron: "#2b4258", ironLight: "#5a7694",
  parchment: "#f2e3b8", parchmentDark: "#c9b37e", ink: "#241a10",
  red: "#d94a36", green: "#57b868", amber: "#f09a34", cream: "#fff3d6",
  sweepBand: "rgba(240,154,52,0.16)", sweepLine: "#ffd97a",
  wallTop: "#1b4a63", wallBot: "#102f42", plankA: "#17425a", plankB: "#1d4e68",
  grain: "rgba(255,243,214,0.06)", seam: "rgba(4,16,24,0.55)",
  hudTeal: "#12344a", chainTeal: "#0c283c", floorTop: "#8a5f34", floorBot: "#54371c",
  nightTop: "#10294a", nightBot: "#2a5a8a", moon: "#fff3d6"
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

// Shrink-to-fit text: start at size, step down until it fits maxW.
TL.fitText = function (ctx, str, x, y, size, maxW, color, align) {
  var s = size;
  ctx.font = "bold " + s + "px Arial, Helvetica, sans-serif";
  while (ctx.measureText(str).width > maxW && s > 11) {
    s -= 0.5;
    ctx.font = "bold " + s + "px Arial, Helvetica, sans-serif";
  }
  TL.text(ctx, str, x, y, s, color, align);
  return s;
};

TL.circle = function (ctx, x, y, r, fill, stroke, lw) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
};

// Clock geometry: the focal object. Face diameter 236 = 49% of frame height.
TL.CLOCK = { cx: 640, cy: 196, r: 118, pivotY: 84, pendLen: 226, bobR: 44 };

// ---- the room shell ---------------------------------------------------------
// Vertical teak planks washed deep navy-teal, grain strokes per plank, a
// ceiling beam, a teak wainscot rail, then the perspective floor and rug.
TL.drawWallFloor = function (ctx, s) {
  var top = 64, wallBot = 336;
  var g = ctx.createLinearGradient(0, top, 0, wallBot);
  g.addColorStop(0, TL.C.wallTop); g.addColorStop(1, TL.C.wallBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, top, TL.W, wallBot - top);
  // planks: alternating shades, dark seams, two grain strokes each (seeded)
  var pw = 80;
  for (var px = 0, pi = 0; px < TL.W; px += pw, pi++) {
    ctx.fillStyle = pi % 2 ? TL.C.plankA : TL.C.plankB;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(px, top, pw, wallBot - top);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = TL.C.grain; ctx.lineWidth = 2;
    ctx.beginPath();
    for (var gi = 0; gi < 2; gi++) {
      var gx = px + 14 + TL.wobble(s.gen.seed, pi * 7 + gi, 1) * (pw - 28);
      ctx.moveTo(gx, top + 16);
      ctx.bezierCurveTo(gx + 4, top + 90, gx - 4, top + 180, gx + 2, wallBot - 8);
    }
    ctx.stroke();
    ctx.fillStyle = TL.C.seam;
    ctx.fillRect(px, top, 2, wallBot - top);
    // nail heads top and bottom of each plank
    TL.circle(ctx, px + pw / 2, top + 22, 2.2, "rgba(232,180,74,0.5)");
    TL.circle(ctx, px + pw / 2, wallBot - 14, 2.2, "rgba(232,180,74,0.5)");
  }
  // ceiling beam + brass crown line
  ctx.fillStyle = "#0a2233";
  ctx.fillRect(0, top, TL.W, 14);
  ctx.fillStyle = "rgba(232,180,74,0.55)";
  ctx.fillRect(0, top + 14, TL.W, 2);
  // wainscot: teak rail where wall meets floor
  ctx.fillStyle = TL.C.teakDark;
  ctx.fillRect(0, wallBot - 8, TL.W, 8);
  ctx.fillStyle = "rgba(232,180,74,0.4)";
  ctx.fillRect(0, wallBot - 8, TL.W, 1.5);

  // floor: perspective planks fanning from a vanishing point under the clock
  var fg = ctx.createLinearGradient(0, wallBot, 0, TL.FLOOR_Y);
  fg.addColorStop(0, TL.C.floorTop); fg.addColorStop(1, TL.C.floorBot);
  ctx.fillStyle = fg;
  ctx.fillRect(0, wallBot, TL.W, TL.FLOOR_Y - wallBot);
  ctx.strokeStyle = "rgba(36,26,16,0.55)"; ctx.lineWidth = 1.5;
  ctx.beginPath();
  [348, 362, 375].forEach(function (yy) { ctx.moveTo(0, yy); ctx.lineTo(TL.W, yy); });
  for (var fx = -240; fx <= TL.W + 240; fx += 96) {
    ctx.moveTo(640 + (fx - 640) * 0.42, wallBot); ctx.lineTo(fx, TL.FLOOR_Y);
  }
  ctx.stroke();
  // rug under the pendulum's arc
  var rug = TL.R.rug;
  ctx.beginPath();
  ctx.ellipse(rug.x + rug.w / 2, rug.y + rug.h / 2, rug.w / 2, rug.h / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#8a2c3c"; ctx.fill();
  ctx.strokeStyle = TL.C.brass; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(rug.x + rug.w / 2, rug.y + rug.h / 2, rug.w / 2 - 20, rug.h / 2 - 5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,217,122,0.6)"; ctx.lineWidth = 2; ctx.stroke();
};

// Warm glow behind the clock + meshing gears peeking around the face. Gear
// phase mixes s.t with the elapsed fraction so tooth angles differ per shot.
TL.drawWorks = function (ctx, s) {
  var c = TL.CLOCK;
  var g = ctx.createRadialGradient(c.cx, c.cy, 20, c.cx, c.cy, 250);
  g.addColorStop(0, "rgba(255,217,122,0.30)");
  g.addColorStop(0.55, "rgba(242,201,107,0.12)");
  g.addColorStop(1, "rgba(242,201,107,0)");
  ctx.fillStyle = g;
  ctx.fillRect(c.cx - 250, 64, 500, 320);
  var ph = s.t + TL.clamp(s.elapsed / s.gen.timer, 0, 1) * 40;
  TL.drawGear(ctx, 548, 124, 62, ph * 0.5);
  TL.drawGear(ctx, 736, 140, 50, -ph * 0.8);
  TL.drawGear(ctx, 556, 296, 36, -ph * 1.3);
  TL.drawGear(ctx, 728, 292, 32, ph * 1.6);
  // brass halo ring around the face
  TL.circle(ctx, c.cx, c.cy, c.r + 16, null, "rgba(232,180,74,0.85)", 10);
  TL.circle(ctx, c.cx, c.cy, c.r + 24, null, "rgba(255,217,122,0.35)", 2.5);
};

// Final light pass: vignette only, alphas low so labels keep contrast.
TL.drawLighting = function (ctx, s) {
  var v = ctx.createRadialGradient(640, 224, 440, 640, 224, 820);
  v.addColorStop(0, "rgba(4,10,14,0)");
  v.addColorStop(1, "rgba(4,10,14,0.22)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 64, TL.W, TL.FLOOR_Y - 64);
};

TL.drawAlmanac = function (ctx, s, r, big) {
  TL.box(ctx, r, TL.C.parchment, TL.C.ink, 3);
  ctx.fillStyle = "rgba(160,58,46,0.9)";
  ctx.fillRect(r.x, r.y, r.w, big ? 8 : 6);
  TL.text(ctx, "ALMANAC", r.x + r.w / 2, r.y + (big ? 30 : 22), big ? 28 : 21, TL.C.ink, "center");
  var cols = 7, rows = 4;
  var gw = r.w - (big ? 36 : 16), gh = r.h - (big ? 118 : 48);
  var cw = gw / cols, ch = gh / rows;
  var code = s.gen.dialCode;
  for (var d = 1; d <= 28; d++) {
    var cx = r.x + (big ? 18 : 8) + ((d - 1) % cols) * cw + cw / 2;
    var cy = r.y + (big ? 58 : 40) + Math.floor((d - 1) / cols) * ch + ch / 2;
    TL.text(ctx, String(d), cx, cy, big ? 24 : 16, TL.C.ink, "center");
    if (code.indexOf(d) >= 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, big ? 20 : 11.5, 0, Math.PI * 2);
      ctx.strokeStyle = TL.C.red; ctx.lineWidth = big ? 5 : 3.5; ctx.stroke();
    }
  }
  if (big) {
    TL.text(ctx, "THE CLUE HIDES IN PLAIN SIGHT", r.x + r.w / 2, r.y + r.h - 40, 15, TL.C.ink, "center");
    TL.text(ctx, "RED CIRCLES: " + code.join(" · "), r.x + r.w / 2, r.y + r.h - 16, 22, TL.C.red, "center");
  }
};

// One bell with its casting year on a parchment tag. Shared by the wall row
// and the keypad close-up so the years read identically in both.
TL.drawBell = function (ctx, cx, top, w, year, yearSize) {
  var h = w * 0.62;
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, top - 6); ctx.lineTo(cx, top + 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.36, top + h * 0.78);
  ctx.quadraticCurveTo(cx - w * 0.36, top + h * 0.1, cx, top);
  ctx.quadraticCurveTo(cx + w * 0.36, top + h * 0.1, cx + w * 0.36, top + h * 0.78);
  ctx.lineTo(cx + w * 0.46, top + h * 0.94);
  ctx.lineTo(cx - w * 0.46, top + h * 0.94);
  ctx.closePath();
  var bg = ctx.createLinearGradient(cx - w / 2, top, cx + w / 2, top);
  bg.addColorStop(0, "#c98a2e"); bg.addColorStop(0.45, TL.C.brassLight); bg.addColorStop(1, "#c98a2e");
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2; ctx.stroke();
  TL.circle(ctx, cx, top + h + 2, w * 0.07, TL.C.ink);
  var tw = w * 1.04, th = yearSize + 7;
  TL.box(ctx, { x: cx - tw / 2, y: top + h + 6, w: tw, h: th }, TL.C.parchment, TL.C.ink, 1.5);
  TL.text(ctx, String(year), cx, top + h + 6 + th / 2, yearSize, TL.C.ink, "center");
};

TL.drawBells = function (ctx, s, r) {
  TL.box(ctx, r, TL.C.teakDark, TL.C.brass, 2.5);
  TL.text(ctx, "CASTING YEARS", r.x + r.w / 2, r.y + 13, 16, TL.C.brassLight, "center");
  for (var i = 0; i < 4; i++) {
    TL.drawBell(ctx, r.x + 40 + i * 76, r.y + 26, 54, s.gen.bellDisplay[i], 19);
  }
};

TL.drawClock = function (ctx, s) {
  var c = TL.CLOCK, cx = c.cx, cy = c.cy, r = c.r;
  // brass ring, parchment face
  TL.circle(ctx, cx, cy, r, TL.C.parchment, TL.C.brass, 12);
  TL.circle(ctx, cx, cy, r - 10, null, "rgba(160,106,42,0.65)", 2);
  // Roman numerals at the quarters, bold ticks between
  var roman = { 0: "XII", 3: "III", 6: "VI", 9: "IX" };
  for (var i = 0; i < 12; i++) {
    var a = i * Math.PI / 6;
    if (roman[i]) {
      TL.text(ctx, roman[i], cx + Math.sin(a) * (r - 30), cy - Math.cos(a) * (r - 30), 27, TL.C.ink, "center");
    } else {
      ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * (r - 38), cy - Math.cos(a) * (r - 38));
      ctx.lineTo(cx + Math.sin(a) * (r - 20), cy - Math.cos(a) * (r - 20));
      ctx.stroke();
    }
  }
  // hands: minute hand sweeps the whole shift, hour hand creeps, the red
  // tail is the final-bell hand (one turn = the whole timer)
  var frac = TL.clamp(s.elapsed / s.gen.timer, 0, 1);
  var ma = -Math.PI / 2 + frac * Math.PI * 2;
  var ha = -Math.PI / 2 + frac * Math.PI * 2 / 6;
  ctx.strokeStyle = TL.C.ink; ctx.lineCap = "round";
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ha) * 58, cy + Math.sin(ha) * 58); ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ma) * 86, cy + Math.sin(ma) * 86); ctx.stroke();
  ctx.strokeStyle = TL.C.red; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ma + Math.PI) * 34, cy + Math.sin(ma + Math.PI) * 34); ctx.stroke();
  ctx.lineCap = "butt";
  TL.circle(ctx, cx, cy, 13, TL.C.brass, TL.C.ink, 3);
  TL.circle(ctx, cx, cy, 5, TL.C.ink);
};

TL.drawDialWall = function (ctx, s, r, glow) {
  if (glow) {
    ctx.save();
    ctx.shadowColor = TL.C.amber; ctx.shadowBlur = 34;
    TL.box(ctx, r, TL.C.iron, TL.C.amber, 4);
    ctx.restore();
  } else {
    TL.box(ctx, r, TL.C.iron, TL.C.ironLight, 3);
  }
  TL.text(ctx, "LOCK B · DIAL", r.x + r.w / 2, r.y + 20, 20, TL.C.brassLight, "center");
  for (var i = 0; i < 3; i++) {
    var wx = r.x + 16 + i * 56;
    TL.box(ctx, { x: wx, y: r.y + 38, w: 48, h: 62 }, TL.C.parchment, TL.C.ink, 2.5);
    TL.text(ctx, String(s.dial[i]), wx + 24, r.y + 70, 44, TL.C.ink, "center");
  }
  var st = s.locks.B ? "OPEN" : (s.dialWound ? "WOUND — TURN IT" : "NEEDS WINDING KEY");
  TL.fitText(ctx, st, r.x + r.w / 2, r.y + 118, 16.5, r.w - 14,
    s.locks.B ? TL.C.green : TL.C.amber, "center");
  TL.circle(ctx, r.x + r.w / 2, r.y + 144, 12, s.locks.B ? TL.C.green : TL.C.red, TL.C.ink, 2.5);
};

TL.drawDoor = function (ctx, s, r) {
  // vertical planks, alternating shades, grain lines
  var planks = 5, pw = r.w / planks;
  for (var pi = 0; pi < planks; pi++) {
    ctx.fillStyle = pi % 2 ? "#6e4a2a" : "#7d5633";
    ctx.fillRect(r.x + pi * pw, r.y, pw, r.h);
    ctx.strokeStyle = "rgba(20,12,6,0.45)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    var gx = r.x + pi * pw + pw * (0.3 + 0.4 * TL.wobble(s.gen.seed, 90 + pi, 6));
    ctx.moveTo(gx, r.y + 8); ctx.lineTo(gx + 3, r.y + r.h - 8);
    ctx.stroke();
  }
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2;
  ctx.beginPath();
  for (var pj = 1; pj < planks; pj++) {
    ctx.moveTo(r.x + pj * pw, r.y); ctx.lineTo(r.x + pj * pw, r.y + r.h);
  }
  ctx.stroke();
  // three iron bands with rivets (plaque and lock pips draw over them)
  [70, 196, 268].forEach(function (by) {
    ctx.fillStyle = TL.C.iron;
    ctx.fillRect(r.x, r.y + by, r.w, 15);
    ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x, r.y + by, r.w, 15);
    for (var rv = 0; rv < 6; rv++) {
      TL.circle(ctx, r.x + 15 + rv * (r.w - 30) / 5, r.y + by + 7.5, 2.8, TL.C.ironLight, TL.C.ink, 1);
    }
  });
  TL.box(ctx, r, null, TL.C.ironLight, 4);
  var p = TL.R.doorPlaque;
  TL.box(ctx, p, TL.C.brass, TL.C.ink, 2.5);
  TL.text(ctx, "READ THE YEARS", p.x + p.w / 2, p.y + 19, 18, TL.C.ink, "center");
  TL.text(ctx, "ON THE BELLS", p.x + p.w / 2, p.y + 43, 18, TL.C.ink, "center");
  var locks = [["A", s.locks.A], ["B", s.locks.B], ["C", s.locks.C]];
  for (var i = 0; i < 3; i++) {
    var ly = r.y + 118 + i * 48;
    TL.circle(ctx, r.x + 38, ly, 19, locks[i][1] ? TL.C.green : TL.C.red, TL.C.ink, 2.5);
    TL.text(ctx, locks[i][0], r.x + 38, ly + 1, 19, "#fff", "center");
    TL.text(ctx, locks[i][1] ? "OPEN" : "LOCKED", r.x + 66, ly + 1, 18, TL.C.cream, "left");
  }
  TL.text(ctx, "IRON HATCH · EXIT", r.x + r.w / 2, r.y + r.h - 17, 16.5, TL.C.brassLight, "center");
};

TL.drawChest = function (ctx, s, r) {
  TL.box(ctx, r, "#96693c", TL.C.ink, 3);
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(r.x, r.y + 16); ctx.lineTo(r.x + r.w, r.y + 16); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 20, r.y); ctx.lineTo(r.x + 20, r.y + r.h);
  ctx.moveTo(r.x + r.w - 20, r.y); ctx.lineTo(r.x + r.w - 20, r.y + r.h);
  ctx.stroke();
  TL.box(ctx, { x: r.x + r.w / 2 - 11, y: r.y + 9, w: 22, h: 18 }, TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, "TOOL CHEST", r.x + r.w / 2 + 12, r.y + 44, 18, TL.C.cream, "center");
  if (!s.gearSpots.chest) {
    ctx.save();
    ctx.shadowColor = TL.C.brassLight; ctx.shadowBlur = 16;
    TL.drawGear(ctx, r.x + 26, r.y + 34, 12, s.t);
    ctx.restore();
  }
};

// The pendulum in front of the clock: dashed sweep line at the level's height,
// ghost bobs at both extremes and a dashed arc so the swing reads in a still.
TL.drawPendulum = function (ctx, s, lvl) {
  var surfY = TL.SWEEP_Y[lvl];
  ctx.fillStyle = TL.C.sweepBand;
  ctx.fillRect(0, surfY, TL.W, TL.FLOOR_Y - surfY);
  ctx.strokeStyle = "rgba(242,201,107,0.30)"; ctx.lineWidth = 2;
  ctx.beginPath();
  for (var x = -40; x < TL.W; x += 52) {
    ctx.moveTo(x, TL.FLOOR_Y); ctx.lineTo(x + 34, surfY);
  }
  ctx.stroke();
  ctx.strokeStyle = TL.C.sweepLine; ctx.lineWidth = 3;
  ctx.setLineDash([16, 9]);
  ctx.beginPath(); ctx.moveTo(0, surfY); ctx.lineTo(TL.W, surfY); ctx.stroke();
  ctx.setLineDash([]);

  var c = TL.CLOCK;
  var amp = [0, 0.16, 0.30, 0.44, 0.58][lvl];
  var ang = amp * Math.sin(s.t * 1.9);
  function bobAt(a) {
    return { x: c.cx + Math.sin(a) * c.pendLen, y: c.pivotY + Math.cos(a) * c.pendLen };
  }
  // dashed arc of travel + ghost bobs at the extremes
  ctx.strokeStyle = "rgba(255,217,122,0.75)"; ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.arc(c.cx, c.pivotY, c.pendLen, Math.PI / 2 - amp, Math.PI / 2 + amp);
  ctx.stroke();
  ctx.setLineDash([]);
  [-amp, amp].forEach(function (a) {
    var gp = bobAt(a);
    TL.circle(ctx, gp.x, gp.y, c.bobR, "rgba(232,180,74,0.20)", "rgba(255,217,122,0.55)", 2.5);
  });
  // escapement anchor rocking at the pivot
  ctx.save();
  ctx.translate(c.cx, c.pivotY);
  ctx.rotate(ang * 0.7);
  ctx.strokeStyle = TL.C.brass; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-52, 16); ctx.quadraticCurveTo(0, -22, 52, 16);
  ctx.stroke();
  ctx.fillStyle = TL.C.brass;
  ctx.fillRect(-60, 10, 14, 20);
  ctx.fillRect(46, 10, 14, 20);
  ctx.restore();
  // rod + bob, mid-sweep, glowing
  var bp = bobAt(ang);
  ctx.strokeStyle = TL.C.brassLight; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(c.cx, c.pivotY); ctx.lineTo(bp.x, bp.y); ctx.stroke();
  ctx.lineCap = "butt";
  ctx.save();
  ctx.shadowColor = TL.C.brassLight; ctx.shadowBlur = 34;
  TL.circle(ctx, bp.x, bp.y, c.bobR, TL.C.brass, TL.C.ink, 4);
  ctx.restore();
  TL.circle(ctx, bp.x, bp.y, c.bobR * 0.62, null, "rgba(36,26,16,0.45)", 2.5);
  TL.circle(ctx, bp.x, bp.y, 17, TL.C.brassLight, TL.C.ink, 2.5);
  TL.circle(ctx, c.cx, c.pivotY, 12, TL.C.iron, TL.C.brass, 3);

  // brass counterweight on its chain, descending with the elapsed fraction,
  // in the wall gap between the clock works and the dial panel
  var frac = TL.clamp(s.elapsed / s.gen.timer, 0, 1);
  var cwY = 108 + frac * 128, cwX = 775;
  ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(cwX, 64); ctx.lineTo(cwX, cwY); ctx.stroke();
  for (var lk = 70; lk < cwY - 4; lk += 10) {
    TL.circle(ctx, cwX, lk, 3.4, null, TL.C.ironLight, 1.5);
  }
  TL.box(ctx, { x: cwX - 20, y: cwY, w: 40, h: 62 }, TL.C.brass, TL.C.ink, 2.5);
  ctx.fillStyle = "rgba(36,26,16,0.35)";
  ctx.fillRect(cwX - 20, cwY + 42, 40, 5);
  TL.text(ctx, "WT", cwX, cwY + 21, 17, TL.C.ink, "center");
};

TL.drawRoom = function (ctx, s, meta) {
  var lvl = TL.sweepLevel(s);
  TL.drawWallFloor(ctx, s);
  TL.drawWorks(ctx, s);          // glow, gears, halo — behind the face
  TL.drawClock(ctx, s);          // the focal object

  // Tick's perch post (the owl himself draws last, crisp)
  TL.box(ctx, { x: TL.TICK_X - 6, y: TL.TICK_BASE[lvl], w: 12, h: TL.FLOOR_Y - TL.TICK_BASE[lvl] },
    TL.C.teakDark, TL.C.ink, 1);

  TL.drawAlmanac(ctx, s, TL.R.almanac, false);
  TL.drawBells(ctx, s, TL.R.bells);
  TL.drawDialWall(ctx, s, TL.R.dialWall, s.highlight === "dial" || TL.stagedGlow === "dial");

  var la = TL.R.lockerA;
  TL.box(ctx, la, TL.C.teakDark, TL.C.brass, 3);
  TL.text(ctx, "LOCK A", la.x + la.w / 2, la.y + 20, 20, TL.C.brassLight, "center");
  TL.circle(ctx, la.x + la.w / 2, la.y + 56, 25, s.locks.A ? TL.C.green : TL.C.red, TL.C.ink, 2.5);
  TL.text(ctx, s.locks.A ? "OPEN" : "KEY", la.x + la.w / 2, la.y + 56, 15, "#fff", "center");
  TL.text(ctx, s.locks.A ? "KEY OUT" : "KEY INSIDE", la.x + la.w / 2, la.y + 94, 16.5, TL.C.cream, "center");

  var kp = TL.R.keypadWall;
  var sealed = TL.timeLeft(s) <= TL.KEYPAD_SEAL_AT && !s.locks.C;
  TL.box(ctx, kp, TL.C.iron, sealed ? TL.C.red : TL.C.brass, 3.5);
  TL.text(ctx, "LOCK C", kp.x + kp.w / 2, kp.y + 18, 17, TL.C.brassLight, "center");
  for (var d = 0; d < 9; d++) {
    TL.box(ctx, { x: kp.x + 11 + (d % 3) * 22, y: kp.y + 34 + Math.floor(d / 3) * 24, w: 18, h: 20 },
      TL.C.parchment, TL.C.ink, 1.5);
  }
  TL.circle(ctx, kp.x + kp.w / 2, kp.y + 122, 12, s.locks.C ? TL.C.green : TL.C.red, TL.C.ink, 2.5);
  TL.text(ctx, s.locks.C ? "OPEN" : (sealed ? "SEALED" : "KEYPAD"), kp.x + kp.w / 2, kp.y + 148, 15.5, TL.C.cream, "center");

  TL.drawDoor(ctx, s, TL.R.door);

  var lm = TL.R.leverMachine;
  TL.box(ctx, lm, TL.C.iron, TL.C.brass, 3);
  ctx.strokeStyle = TL.C.brassLight; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lm.x + 66, lm.y + 74);
  ctx.lineTo(lm.x + (s.leverUsed ? 104 : 30), lm.y + 20);
  ctx.stroke();
  ctx.lineCap = "butt";
  TL.circle(ctx, lm.x + (s.leverUsed ? 104 : 30), lm.y + 20, 11, TL.C.red, TL.C.ink, 2.5);
  TL.box(ctx, { x: lm.x + 6, y: lm.y + 80, w: lm.w - 12, h: 24 }, TL.C.teakDark, TL.C.ink, 1);
  TL.text(ctx, s.leverUsed ? "LEVER USED" : "ESCAPEMENT", lm.x + lm.w / 2, lm.y + 92, 15.5, TL.C.cream, "center");

  // toolbox on the floor, label low so the dropped crate never covers it
  var tb = TL.R.toolbox;
  TL.box(ctx, tb, "#a04a38", TL.C.ink, 3);
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tb.x + 34, tb.y + 12);
  ctx.quadraticCurveTo(tb.x + tb.w / 2, tb.y - 6, tb.x + tb.w - 34, tb.y + 12);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(tb.x, tb.y + 16); ctx.lineTo(tb.x + tb.w, tb.y + 16); ctx.stroke();
  TL.text(ctx, "TOOLBOX", tb.x + tb.w / 2, tb.y + 38, 19, TL.C.cream, "center");

  // hanging crate on its chain, dropping into reach as the sweep widens
  var cr = TL.crateRect(lvl);
  ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cr.x + cr.w / 2, 64); ctx.lineTo(cr.x + cr.w / 2, cr.y); ctx.stroke();
  for (var cl = 70; cl < cr.y - 4; cl += 11) {
    TL.circle(ctx, cr.x + cr.w / 2, cl, 3.4, null, TL.C.ironLight, 1.5);
  }
  TL.box(ctx, cr, TL.C.teakLight, TL.C.ink, 3);
  ctx.beginPath();
  ctx.moveTo(cr.x, cr.y); ctx.lineTo(cr.x + cr.w, cr.y + cr.h);
  ctx.moveTo(cr.x + cr.w, cr.y); ctx.lineTo(cr.x, cr.y + cr.h);
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2; ctx.stroke();
  TL.box(ctx, { x: cr.x + 5, y: cr.y + cr.h / 2 - 12, w: cr.w - 10, h: 24 }, TL.C.teakDark, TL.C.ink, 1);
  TL.text(ctx, "CRATE", cr.x + cr.w / 2, cr.y + cr.h / 2, 16, TL.C.cream, "center");

  TL.drawPendulum(ctx, s, lvl);  // sweep band + pendulum over the room
  TL.drawChest(ctx, s, TL.R.chest);

  if (lvl >= 2) {
    var tg = TL.R.sweptTag;
    TL.box(ctx, tg, "#16100c", TL.C.red, 2);
    TL.text(ctx, lvl >= 3 ? "FLOOR + BENCH SWEPT" : "FLOOR TOOLS SWEPT",
      tg.x + 104, tg.y + 13, 15.5, "#ff8a76", "center");
  }
  for (var m = 0; m < 14; m++) {
    var mx = 60 + TL.wobble(s.gen.seed, m, 0) * 1160;
    var my = 84 + ((TL.wobble(s.gen.seed, m, 7) * 280 + s.t * 9) % 280);
    TL.circle(ctx, mx, my, 2, "rgba(244,234,210,0.5)");
  }
  TL.drawLighting(ctx, s);
  TL.drawTick(ctx, s);
  if (s.highlight) TL.drawHighlight(ctx, s);
};
