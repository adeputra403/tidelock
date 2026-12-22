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
  var tw = Math.max(4, r * 0.22);
  for (var i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 4);
    ctx.fillRect(-tw / 2, -r - r * 0.18, tw, r * 0.3);
    ctx.restore();
  }
  TL.circle(ctx, 0, 0, r, TL.C.brass, TL.C.ink, 2);
  TL.circle(ctx, 0, 0, r * 0.72, null, "rgba(36,26,16,0.55)", 1.5);
  // spoke holes rotate with the gear, so motion reads in a still frame
  if (r >= 12) {
    for (var j = 0; j < 4; j++) {
      var a = j * Math.PI / 2 + Math.PI / 4;
      TL.circle(ctx, Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.16, TL.C.teakDark, TL.C.ink, 1);
    }
  }
  TL.circle(ctx, 0, 0, r * 0.34, TL.C.teakDark, TL.C.ink, 1);
  TL.circle(ctx, 0, 0, r * 0.14, TL.C.brassLight, TL.C.ink, 1);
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
  var body = "#5a4630", belly = "#e8cf9a", dark = "#241708";
  // v3: Tick drawn 1.24x around his feet so he reads as a character at 768 px
  ctx.save();
  ctx.translate(cx, base); ctx.scale(1.24, 1.24); ctx.translate(-cx, -base);

  // branch perch under his feet, with two leaves
  ctx.strokeStyle = "#3d2817"; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 36, base + 1);
  ctx.quadraticCurveTo(cx, base - 3, cx + 36, base + 1);
  ctx.stroke();
  ctx.strokeStyle = "#54381f"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 18, base - 1); ctx.lineTo(cx + 30, base - 9);
  ctx.stroke();
  ctx.fillStyle = "#3f7a4a";
  ctx.beginPath(); ctx.ellipse(cx + 32, base - 11, 6, 3.5, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 33, base - 4, 5.5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
  // tail silhouette behind the body
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(cx - 18, top + 40);
  ctx.lineTo(cx - 34, base - 2);
  ctx.lineTo(cx - 9, base - 2);
  ctx.closePath(); ctx.fill();
  // body, a touch larger so he reads as a character at 768 px
  ctx.beginPath();
  ctx.ellipse(cx, top + 40, 27, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx + 2, top + 47, 16, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = belly; ctx.fill();
  // chest speckles
  ctx.strokeStyle = "rgba(29,20,9,0.75)"; ctx.lineWidth = 2;
  [[-7, 38], [3, 36], [11, 41], [-4, 48], [6, 50], [0, 58]].forEach(function (p) {
    ctx.beginPath();
    ctx.moveTo(cx + p[0] - 3.5, top + p[1]);
    ctx.lineTo(cx + p[0], top + p[1] + 3.5);
    ctx.lineTo(cx + p[0] + 3.5, top + p[1]);
    ctx.stroke();
  });
  // wing with feather lines
  ctx.beginPath();
  ctx.ellipse(cx - 16, top + 43, 9, 19, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = dark; ctx.fill();
  ctx.strokeStyle = "rgba(201,179,126,0.6)"; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 20, top + 34); ctx.lineTo(cx - 13, top + 52);
  ctx.moveTo(cx - 15, top + 32); ctx.lineTo(cx - 9, top + 48);
  ctx.stroke();
  // head with taller ear tufts (tips stay below the name tag)
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(cx - 20, top + 13); ctx.lineTo(cx - 26, top - 7); ctx.lineTo(cx - 8, top + 3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 20, top + 13); ctx.lineTo(cx + 26, top - 7); ctx.lineTo(cx + 8, top + 3);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  TL.circle(ctx, cx, top + 16, 21, body, dark, 2);
  TL.circle(ctx, cx, top + 18, 15.5, belly);
  // eyes track the hint target; otherwise they watch the pendulum
  var tgt = TL.tickEyeTarget(s);
  var look = 0;
  if (tgt) look = TL.clamp((tgt.x - cx) / 220, -1, 1) * 4;
  else look = Math.sin(s.t * 1.9) * 3;
  TL.circle(ctx, cx - 8 + look, top + 15, 6.5, "#fff", dark, 1);
  TL.circle(ctx, cx + 8 + look, top + 15, 6.5, "#fff", dark, 1);
  TL.circle(ctx, cx - 8 + look * 1.5, top + 15, 3, dark);
  TL.circle(ctx, cx + 8 + look * 1.5, top + 15, 3, dark);
  // beak
  ctx.fillStyle = TL.C.amber;
  ctx.beginPath();
  ctx.moveTo(cx - 5, top + 23); ctx.lineTo(cx + 5, top + 23); ctx.lineTo(cx, top + 30);
  ctx.closePath(); ctx.fill();
  // feet
  ctx.strokeStyle = TL.C.amber; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 8, base - 4); ctx.lineTo(cx - 8, base);
  ctx.moveTo(cx + 8, base - 4); ctx.lineTo(cx + 8, base);
  ctx.stroke();
  ctx.restore();
  // name tag hangs under the branch: stays clear of the HUD at high sweep
  ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 20, base + 2); ctx.lineTo(cx - 20, base + 8);
  ctx.moveTo(cx + 20, base + 2); ctx.lineTo(cx + 20, base + 8);
  ctx.stroke();
  TL.box(ctx, { x: cx - 30, y: base + 8, w: 60, h: 21 }, TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, "TICK", cx, base + 18.5, 15, TL.C.ink, "center");
  // gaze line to the hinted hotspot
  if (tgt) {
    ctx.save();
    ctx.strokeStyle = "rgba(242,201,107,0.75)"; ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(cx + 12, base + (top + 15 - base) * 1.24); ctx.lineTo(tgt.x, tgt.y); ctx.stroke();
    ctx.restore();
  }
};
