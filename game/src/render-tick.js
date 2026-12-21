// FILE: render-tick.js
// Tick the tower owl: the hint system with a memory. He perches higher as the
// sweep widens and, after 45 idle seconds, stares at the next thing the clue
// chain needs. Also holds the small shared sprites (gear, highlight ring).
var TL = window.TL || (window.TL = {});

TL.drawGear = function (ctx, x, y, r, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.8);
  ctx.fillStyle = TL.C.brass;
  for (var i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 4);
    ctx.fillRect(-3, -r - 4, 6, 8);
    ctx.restore();
  }
  TL.circle(ctx, 0, 0, r, TL.C.brass, TL.C.ink, 2);
  TL.circle(ctx, 0, 0, r * 0.4, TL.C.teakDark, TL.C.ink, 1);
  ctx.restore();
};

TL.drawHighlight = function (ctx, s) {
  var list = TL.hotspots(s);
  for (var i = 0; i < list.length; i++) {
    if (list[i].id !== s.highlight) continue;
    var r = list[i].rect;
    ctx.save();
    ctx.strokeStyle = TL.C.amber; ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(r.x - 5, r.y - 5, r.w + 10, r.h + 10);
    ctx.restore();
  }
};

TL.tickEyeTarget = function (s) {
  if (!s.highlight) return null;
  var list = TL.hotspots(s);
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === s.highlight) {
      var r = list[i].rect;
      return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    }
  }
  return null;
};

TL.drawTick = function (ctx, s) {
  var lvl = TL.sweepLevel(s);
  var base = TL.TICK_BASE[lvl];
  var cx = TL.TICK_X + 30;
  var bobY = Math.sin(s.t * 2.1) * 2;
  var top = base - 68 + bobY;          // owl stands 68 px tall: reads at 768 px
  var body = "#3a2c1c", belly = "#c9b37e", dark = "#1d1409";

  // tail silhouette behind the body
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(cx - 16, top + 40);
  ctx.lineTo(cx - 30, base - 2);
  ctx.lineTo(cx - 8, base - 2);
  ctx.closePath(); ctx.fill();
  // body
  ctx.beginPath();
  ctx.ellipse(cx, top + 40, 24, 28, 0, 0, Math.PI * 2);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx + 2, top + 46, 14, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = belly; ctx.fill();
  // wing
  ctx.beginPath();
  ctx.ellipse(cx - 14, top + 42, 8, 18, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = dark; ctx.fill();
  // head with ear tufts
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(cx - 18, top + 12); ctx.lineTo(cx - 22, top - 4); ctx.lineTo(cx - 8, top + 4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 18, top + 12); ctx.lineTo(cx + 22, top - 4); ctx.lineTo(cx + 8, top + 4);
  ctx.closePath(); ctx.fill();
  TL.circle(ctx, cx, top + 16, 19, body, dark, 2);
  TL.circle(ctx, cx, top + 18, 14, belly);
  // eyes track the hint target; otherwise they watch the pendulum
  var tgt = TL.tickEyeTarget(s);
  var look = 0;
  if (tgt) look = TL.clamp((tgt.x - cx) / 220, -1, 1) * 4;
  else look = Math.sin(s.t * 1.9) * 3;
  TL.circle(ctx, cx - 7 + look, top + 15, 5.5, "#fff", dark, 1);
  TL.circle(ctx, cx + 7 + look, top + 15, 5.5, "#fff", dark, 1);
  TL.circle(ctx, cx - 7 + look * 1.5, top + 15, 2.6, dark);
  TL.circle(ctx, cx + 7 + look * 1.5, top + 15, 2.6, dark);
  // beak
  ctx.fillStyle = TL.C.amber;
  ctx.beginPath();
  ctx.moveTo(cx - 4, top + 22); ctx.lineTo(cx + 4, top + 22); ctx.lineTo(cx, top + 28);
  ctx.closePath(); ctx.fill();
  // feet
  ctx.strokeStyle = TL.C.amber; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 8, base - 4); ctx.lineTo(cx - 8, base);
  ctx.moveTo(cx + 8, base - 4); ctx.lineTo(cx + 8, base);
  ctx.stroke();
  // name tag
  TL.box(ctx, { x: cx - 24, y: top - 26, w: 48, h: 17 }, TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, "TICK", cx, top - 17, 12, TL.C.ink, "center");
  // gaze line to the hinted hotspot
  if (tgt) {
    ctx.save();
    ctx.strokeStyle = "rgba(242,201,107,0.75)"; ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(cx + 10, top + 15); ctx.lineTo(tgt.x, tgt.y); ctx.stroke();
    ctx.restore();
  }
};
