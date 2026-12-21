// FILE: render-room.js
// Draws the machine room: bells, almanac, hatch, pendulum sweep, chest, crate,
// lever. Pure function of (state, t): same state, same frame.
var TL = window.TL || (window.TL = {});

TL.C = {
  teak: "#5a3d24", teakDark: "#3d2817", teakLight: "#7a5636",
  brass: "#d9a441", brassLight: "#f2c96b", iron: "#2b2f36", ironLight: "#4a505c",
  parchment: "#e8d9b0", parchmentDark: "#c9b37e", ink: "#241a10",
  red: "#c73e2e", green: "#4da35a", amber: "#e08a2e", cream: "#f4ead2",
  sweepBand: "rgba(224,138,46,0.20)", sweepLine: "#f2c96b"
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

TL.drawAlmanac = function (ctx, s, r, big) {
  TL.box(ctx, r, TL.C.parchment, TL.C.ink, 3);
  TL.text(ctx, "ALMANAC", r.x + r.w / 2, r.y + (big ? 26 : 16), big ? 26 : 15, TL.C.ink, "center");
  var cols = 7, rows = 4;
  var gw = r.w - 20, gh = r.h - (big ? 86 : 44);
  var cw = gw / cols, ch = gh / rows;
  var code = s.gen.dialCode;
  for (var d = 1; d <= 28; d++) {
    var cx = r.x + 10 + ((d - 1) % cols) * cw + cw / 2;
    var cy = r.y + (big ? 56 : 34) + Math.floor((d - 1) / cols) * ch + ch / 2;
    TL.text(ctx, String(d), cx, cy, big ? 22 : 13, TL.C.ink, "center");
    if (code.indexOf(d) >= 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, (big ? 20 : 12), 0, Math.PI * 2);
      ctx.strokeStyle = TL.C.red; ctx.lineWidth = big ? 5 : 3; ctx.stroke();
    }
  }
  if (big) TL.text(ctx, "RED CIRCLES: " + code.join(" · "), r.x + r.w / 2, r.y + r.h - 20, 20, TL.C.red, "center");
};

TL.drawBells = function (ctx, s, r) {
  TL.box(ctx, r, TL.C.teakDark, TL.C.brass, 2);
  TL.text(ctx, "CASTING YEARS", r.x + r.w / 2, r.y + 12, 12, TL.C.brassLight, "center");
  for (var i = 0; i < 4; i++) {
    var bx = r.x + 8 + i * 52, by = r.y + 22;
    ctx.beginPath();
    ctx.moveTo(bx + 6, by + 24);
    ctx.quadraticCurveTo(bx + 6, by + 4, bx + 22, by + 2);
    ctx.quadraticCurveTo(bx + 38, by + 4, bx + 38, by + 24);
    ctx.lineTo(bx + 42, by + 28); ctx.lineTo(bx + 2, by + 28);
    ctx.closePath();
    ctx.fillStyle = TL.C.brass; ctx.fill();
    ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2; ctx.stroke();
    TL.circle(ctx, bx + 22, by + 31, 3.5, TL.C.ink);
    TL.text(ctx, String(s.gen.bellDisplay[i]), bx + 22, by + 14, 12, TL.C.ink, "center");
  }
};

TL.drawClock = function (ctx, s, r) {
  var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  TL.circle(ctx, cx, cy, r.w / 2, TL.C.parchment, TL.C.brass, 5);
  for (var i = 0; i < 12; i++) {
    var a = i * Math.PI / 6;
    TL.text(ctx, String(i === 0 ? 12 : i), cx + Math.sin(a) * 30, cy - Math.cos(a) * 30, 11, TL.C.ink, "center");
  }
  var ha = -Math.PI / 2 + (s.elapsed / s.gen.timer) * Math.PI * 2;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ha) * 26, cy + Math.sin(ha) * 26);
  ctx.strokeStyle = TL.C.red; ctx.lineWidth = 4; ctx.stroke();
  TL.circle(ctx, cx, cy, 5, TL.C.ink);
  TL.box(ctx, { x: TL.R.clockLabel.x - 6, y: TL.R.clockLabel.y - 2, w: TL.R.clockLabel.w + 12, h: TL.R.clockLabel.h + 4 }, TL.C.teakDark);
  TL.text(ctx, "TOWER CLOCK", TL.R.clockLabel.x + 52, TL.R.clockLabel.y + 10, 13, TL.C.cream, "center");
};

TL.drawDialWall = function (ctx, s, r, glow) {
  if (glow) {
    ctx.save();
    ctx.shadowColor = TL.C.amber; ctx.shadowBlur = 22;
    TL.box(ctx, r, TL.C.iron, TL.C.amber, 3);
    ctx.restore();
  } else {
    TL.box(ctx, r, TL.C.iron, TL.C.ironLight, 3);
  }
  TL.text(ctx, "LOCK B · DIAL", r.x + r.w / 2, r.y + 16, 14, TL.C.brassLight, "center");
  for (var i = 0; i < 3; i++) {
    var wx = r.x + 22 + i * 48;
    TL.box(ctx, { x: wx, y: r.y + 34, w: 40, h: 52 }, TL.C.parchment, TL.C.ink, 2);
    TL.text(ctx, String(s.dial[i]), wx + 20, r.y + 60, 30, TL.C.ink, "center");
  }
  var st = s.locks.B ? "OPEN" : (s.dialWound ? "WOUND — CLICK TO TURN" : "NEEDS WINDING KEY");
  TL.text(ctx, st, r.x + r.w / 2, r.y + 104, 13, s.locks.B ? TL.C.green : TL.C.amber, "center");
  TL.circle(ctx, r.x + r.w / 2, r.y + 128, 9, s.locks.B ? TL.C.green : TL.C.red, TL.C.ink, 2);
};

TL.drawDoor = function (ctx, s, r) {
  TL.box(ctx, r, TL.C.iron, TL.C.ironLight, 4);
  ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + r.w / 2, r.y); ctx.lineTo(r.x + r.w / 2, r.y + r.h);
  ctx.moveTo(r.x, r.y + 96); ctx.lineTo(r.x + r.w, r.y + 96);
  ctx.moveTo(r.x, r.y + 210); ctx.lineTo(r.x + r.w, r.y + 210);
  ctx.stroke();
  var p = TL.R.doorPlaque;
  TL.box(ctx, p, TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, "READ THE YEARS", p.x + p.w / 2, p.y + 16, 15, TL.C.ink, "center");
  TL.text(ctx, "ON THE BELLS", p.x + p.w / 2, p.y + 36, 15, TL.C.ink, "center");
  var locks = [["A", s.locks.A], ["B", s.locks.B], ["C", s.locks.C]];
  for (var i = 0; i < 3; i++) {
    var ly = r.y + 130 + i * 44;
    TL.circle(ctx, r.x + 30, ly, 13, locks[i][1] ? TL.C.green : TL.C.red, TL.C.ink, 2);
    TL.text(ctx, locks[i][0], r.x + 30, ly + 1, 14, "#fff", "center");
    TL.text(ctx, locks[i][1] ? "OPEN" : "LOCKED", r.x + 50, ly + 1, 13, TL.C.cream, "left");
  }
  TL.text(ctx, "IRON HATCH · EXIT", r.x + r.w / 2, r.y + r.h - 16, 14, TL.C.brassLight, "center");
};

TL.drawChest = function (ctx, s, r) {
  TL.box(ctx, r, "#6e4a2a", TL.C.ink, 3);
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(r.x, r.y + 14); ctx.lineTo(r.x + r.w, r.y + 14); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 18, r.y); ctx.lineTo(r.x + 18, r.y + r.h);
  ctx.moveTo(r.x + r.w - 18, r.y); ctx.lineTo(r.x + r.w - 18, r.y + r.h);
  ctx.moveTo(r.x, r.y + 30); ctx.lineTo(r.x + r.w, r.y + 30);
  ctx.stroke();
  TL.box(ctx, { x: r.x + r.w / 2 - 10, y: r.y + 10, w: 20, h: 16 }, TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, "TOOL CHEST", r.x + r.w / 2, r.y + 40, 11, TL.C.cream, "center");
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
  ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
  TL.circle(ctx, bx, by, 27, TL.C.brass, TL.C.ink, 3);
  TL.circle(ctx, bx, by, 12, TL.C.brassLight, TL.C.ink, 2);
  TL.circle(ctx, px, py, 9, TL.C.iron, TL.C.brass, 2);

  var cwY = 120 + (lvl - 1) * 52;
  ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1043, 62); ctx.lineTo(1043, cwY); ctx.stroke();
  TL.box(ctx, { x: 1026, y: cwY, w: 34, h: 46 }, TL.C.iron, TL.C.brass, 2);
  TL.text(ctx, "WT", 1043, cwY + 23, 12, TL.C.brassLight, "center");
};

TL.drawRoom = function (ctx, s, meta) {
  var lvl = TL.sweepLevel(s);
  ctx.fillStyle = TL.C.teak;
  ctx.fillRect(0, 58, TL.W, TL.FLOOR_Y - 58);
  ctx.strokeStyle = "rgba(36,26,16,0.35)"; ctx.lineWidth = 2;
  ctx.beginPath();
  for (var x = 80; x < TL.W; x += 80) { ctx.moveTo(x, 58); ctx.lineTo(x, TL.FLOOR_Y); }
  ctx.stroke();
  ctx.fillStyle = TL.C.teakDark;
  ctx.fillRect(0, 58, TL.W, 12);
  ctx.fillRect(0, TL.FLOOR_Y - 8, TL.W, 8);

  TL.box(ctx, { x: 240, y: 120, w: 12, h: 280 }, TL.C.teakDark, TL.C.ink, 1); // perch post
  [TL.R.shelfTop, TL.R.shelfMid, TL.R.shelfLow].forEach(function (sh) {
    TL.box(ctx, sh, TL.C.teakLight, TL.C.ink, 2);
  });
  TL.drawAlmanac(ctx, s, TL.R.almanac, false);
  TL.drawBells(ctx, s, TL.R.bells);
  TL.drawDialWall(ctx, s, TL.R.dialWall, s.highlight === "dial" || TL.stagedGlow === "dial");

  var la = TL.R.lockerA;
  TL.box(ctx, la, TL.C.teakDark, TL.C.brass, 3);
  TL.text(ctx, "LOCK A", la.x + la.w / 2, la.y + 16, 13, TL.C.brassLight, "center");
  TL.circle(ctx, la.x + la.w / 2, la.y + 46, 14, s.locks.A ? TL.C.green : TL.C.red, TL.C.ink, 2);
  TL.text(ctx, s.locks.A ? "OPEN" : "KEY", la.x + la.w / 2, la.y + 46, 11, "#fff", "center");
  TL.text(ctx, s.locks.A ? "WINDING KEY OUT" : "WROUGHT KEY", la.x + la.w / 2, la.y + 76, 11, TL.C.cream, "center");

  var kp = TL.R.keypadWall;
  var sealed = TL.timeLeft(s) <= TL.KEYPAD_SEAL_AT && !s.locks.C;
  TL.box(ctx, kp, TL.C.iron, sealed ? TL.C.red : TL.C.brass, 3);
  TL.text(ctx, "LOCK C", kp.x + kp.w / 2, kp.y + 14, 12, TL.C.brassLight, "center");
  for (var d = 0; d < 9; d++) {
    TL.box(ctx, { x: kp.x + 8 + (d % 3) * 15, y: kp.y + 26 + Math.floor(d / 3) * 16, w: 12, h: 13 }, TL.C.parchment, TL.C.ink, 1);
  }
  TL.circle(ctx, kp.x + kp.w / 2, kp.y + 88, 8, s.locks.C ? TL.C.green : TL.C.red, TL.C.ink, 2);
  TL.text(ctx, s.locks.C ? "OPEN" : (sealed ? "SEALED" : "KEYPAD"), kp.x + kp.w / 2, kp.y + 100, 10, TL.C.cream, "center");

  TL.drawDoor(ctx, s, TL.R.door);

  var lm = TL.R.leverMachine;
  TL.box(ctx, lm, TL.C.iron, TL.C.brass, 3);
  ctx.strokeStyle = TL.C.brassLight; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(lm.x + 58, lm.y + 66);
  ctx.lineTo(lm.x + (s.leverUsed ? 92 : 28), lm.y + 16);
  ctx.stroke();
  TL.circle(ctx, lm.x + (s.leverUsed ? 92 : 28), lm.y + 16, 9, TL.C.red, TL.C.ink, 2);
  TL.text(ctx, s.leverUsed ? "LEVER USED" : "ESCAPEMENT", lm.x + lm.w / 2, lm.y + 78, 11, TL.C.cream, "center");

  TL.box(ctx, TL.R.bench, TL.C.teakLight, TL.C.ink, 2);
  var tb = TL.R.toolbox;
  TL.box(ctx, tb, "#7a3b2e", TL.C.ink, 3);
  TL.text(ctx, "TOOLBOX", tb.x + tb.w / 2, tb.y + 21, 12, TL.C.cream, "center");

  var cr = TL.crateRect(lvl);
  ctx.strokeStyle = TL.C.ironLight; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cr.x + cr.w / 2, 62); ctx.lineTo(cr.x + cr.w / 2, cr.y); ctx.stroke();
  TL.box(ctx, cr, TL.C.teakLight, TL.C.ink, 3);
  ctx.beginPath();
  ctx.moveTo(cr.x, cr.y); ctx.lineTo(cr.x + cr.w, cr.y + cr.h);
  ctx.moveTo(cr.x + cr.w, cr.y); ctx.lineTo(cr.x, cr.y + cr.h);
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2; ctx.stroke();
  TL.text(ctx, "CRATE", cr.x + cr.w / 2, cr.y + cr.h / 2, 11, TL.C.cream, "center");

  TL.drawPendulum(ctx, s, lvl);
  TL.drawClock(ctx, s, TL.R.clockFace); // after pendulum: label stays readable
  TL.drawChest(ctx, s, TL.R.chest);

  if (lvl >= 2) {
    var tg = TL.R.sweptTag;
    TL.box(ctx, tg, "#16100c", TL.C.red, 2);
    TL.text(ctx, "FLOOR TOOLS SWEPT", tg.x + tg.w / 2, tg.y + 12, 13, "#ff8a76", "center");
  }
  if (lvl >= 3) {
    var tg2 = TL.R.sweptTag2;
    TL.box(ctx, tg2, "#16100c", TL.C.red, 2);
    TL.text(ctx, "BENCH TOOLS SWEPT", tg2.x + tg2.w / 2, tg2.y + 12, 13, "#ff8a76", "center");
  }
  if (s.hold > 0) {
    var hb = TL.R.holdBox;
    TL.box(ctx, hb, "#16100c", TL.C.amber, 3);
    TL.text(ctx, "HOLD 0:" + (Math.ceil(s.hold) < 10 ? "0" : "") + Math.ceil(s.hold), hb.x + hb.w / 2, hb.y + 20, 19, TL.C.amber, "center");
  }
  for (var m = 0; m < 14; m++) {
    var mx = 60 + TL.wobble(s.gen.seed, m, 0) * 1160;
    var my = 80 + ((TL.wobble(s.gen.seed, m, 7) * 300 + s.t * 9) % 300);
    TL.circle(ctx, mx, my, 2, "rgba(244,234,210,0.5)");
  }
  TL.drawTick(ctx, s);
  if (s.highlight) TL.drawHighlight(ctx, s);
};


