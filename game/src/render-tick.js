// FILE: render-tick.js
// Tick the tower owl, drawn large at the left of the frame: the hint system
// with a memory. He perches higher as the sweep widens and, after 45 idle
// seconds, stares at the next thing the clue chain needs — his name tag
// names the target. Also holds the shared sprites (gear, highlight ring).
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
    ctx.strokeStyle = TL.C.amber; ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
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

// The owl stands ~148 px tall: a character, not a prop, at 768 px.
TL.drawTick = function (ctx, s) {
  var lvl = TL.sweepLevel(s);
  var base = TL.TICK_BASE[lvl];        // feet / branch height
  var cx = TL.TICK_X;
  var bobY = Math.sin(s.t * 2.1) * 2;
  var top = base - 148 + bobY;         // ear tufts
  var body = "#5a4630", belly = "#e8cf9a", dark = "#241708";

  // branch perch under his feet, with two leaves
  ctx.strokeStyle = "#3d2817"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 62, base + 2);
  ctx.quadraticCurveTo(cx, base - 4, cx + 62, base + 2);
  ctx.stroke();
  ctx.lineCap = "butt";
  ctx.strokeStyle = "#54381f"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 34, base - 1); ctx.lineTo(cx + 52, base - 14);
  ctx.stroke();
  ctx.fillStyle = "#3f7a4a";
  ctx.beginPath(); ctx.ellipse(cx + 56, base - 17, 9, 5, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 57, base - 6, 8, 4.5, -0.5, 0, Math.PI * 2); ctx.fill();
  // tail silhouette behind the body
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(cx - 30, top + 78);
  ctx.lineTo(cx - 56, base - 2);
  ctx.lineTo(cx - 14, base - 2);
  ctx.closePath(); ctx.fill();
  // body
  ctx.beginPath();
  ctx.ellipse(cx, top + 96, 45, 52, 0, 0, Math.PI * 2);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx + 3, top + 106, 27, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = belly; ctx.fill();
  // chest speckles
  ctx.strokeStyle = "rgba(29,20,9,0.75)"; ctx.lineWidth = 2.5;
  [[-12, 88], [5, 85], [19, 93], [-7, 104], [11, 107], [1, 120]].forEach(function (p) {
    ctx.beginPath();
    ctx.moveTo(cx + p[0] - 5.5, top + p[1]);
    ctx.lineTo(cx + p[0], top + p[1] + 5.5);
    ctx.lineTo(cx + p[0] + 5.5, top + p[1]);
    ctx.stroke();
  });
  // wing with feather lines
  ctx.beginPath();
  ctx.ellipse(cx - 28, top + 100, 15, 33, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = dark; ctx.fill();
  ctx.strokeStyle = "rgba(201,179,126,0.65)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 35, top + 84); ctx.lineTo(cx - 22, top + 118);
  ctx.moveTo(cx - 26, top + 80); ctx.lineTo(cx - 15, top + 112);
  ctx.stroke();
  // head with tall ear tufts
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(cx - 33, top + 34); ctx.lineTo(cx - 44, top); ctx.lineTo(cx - 13, top + 16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 33, top + 34); ctx.lineTo(cx + 44, top); ctx.lineTo(cx + 13, top + 16);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  TL.circle(ctx, cx, top + 44, 35, body, dark, 2.5);
  TL.circle(ctx, cx, top + 47, 26, belly);
  // eyes track the hint target; otherwise they watch the pendulum
  var tgt = TL.tickEyeTarget(s);
  var look = 0;
  if (tgt) look = TL.clamp((tgt.x - cx) / 220, -1, 1) * 6;
  else look = Math.sin(s.t * 1.9) * 5;
  TL.circle(ctx, cx - 13 + look, top + 42, 10.5, "#fff", dark, 1.5);
  TL.circle(ctx, cx + 13 + look, top + 42, 10.5, "#fff", dark, 1.5);
  TL.circle(ctx, cx - 13 + look * 1.5, top + 42, 5, dark);
  TL.circle(ctx, cx + 13 + look * 1.5, top + 42, 5, dark);
  TL.circle(ctx, cx - 14.5 + look * 1.5, top + 40, 1.8, "#fff");
  TL.circle(ctx, cx + 11.5 + look * 1.5, top + 40, 1.8, "#fff");
  // beak
  ctx.fillStyle = TL.C.amber;
  ctx.beginPath();
  ctx.moveTo(cx - 8, top + 55); ctx.lineTo(cx + 8, top + 55); ctx.lineTo(cx, top + 67);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 1.5; ctx.stroke();
  // feet gripping the branch
  ctx.strokeStyle = TL.C.amber; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 14, base - 8); ctx.lineTo(cx - 14, base);
  ctx.moveTo(cx + 14, base - 8); ctx.lineTo(cx + 14, base);
  ctx.stroke();
  ctx.lineCap = "butt";
  // name tag under the branch: names Tick and, when he stares, his target
  var tag = { x: cx - 80, y: base + 7, w: 160, h: 28 };
  TL.box(ctx, tag, TL.C.brass, TL.C.ink, 2.5);
  var tagText = s.highlight
    ? "TICK → " + TL.targetName(s.highlight).toUpperCase()
    : "TICK";
  TL.fitText(ctx, tagText, cx, tag.y + 14, 16.5, tag.w - 12, TL.C.ink, "center");
  // gaze line to the hinted hotspot
  if (tgt) {
    ctx.save();
    ctx.strokeStyle = "rgba(242,201,107,0.8)"; ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(cx + 18, top + 42); ctx.lineTo(tgt.x, tgt.y); ctx.stroke();
    ctx.restore();
  }
};
