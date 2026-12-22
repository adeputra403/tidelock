// FILE: render-hud.js
// The heads-up display: lock pips, shift counter, final-bell timer, sweep
// meter, gear count, inventory strip, lever and casebook buttons, the 24-tile
// shift strip, message line, tooltip, banner and toast.
var TL = window.TL || (window.TL = {});

// Pictorial inventory icons, drawn large enough to read at 768 px: a filled
// shape per item (steel wrench, amber oil can, tan rope coil...), label below.
TL.drawItemIcon = function (ctx, id, cx, cy) {
  ctx.save();
  if (id === "wkey" || id === "windkey") {
    var kc = id === "windkey" ? TL.C.brassLight : "#b9c2cc";
    TL.circle(ctx, cx - 13, cy, 8, null, kc, 4);
    ctx.strokeStyle = kc; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx + 17, cy); ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + 9, cy); ctx.lineTo(cx + 9, cy + 8);
    ctx.moveTo(cx + 17, cy); ctx.lineTo(cx + 17, cy + 8);
    ctx.stroke();
    if (id === "windkey") TL.circle(ctx, cx - 13, cy, 4.5, TL.C.red, TL.C.ink, 1);
  } else if (id === "wrench") {
    ctx.strokeStyle = "#b9c2cc"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx - 14, cy + 11); ctx.lineTo(cx + 7, cy - 7); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + 12, cy - 11, 7.5, 0.9, 5.2); ctx.stroke();
    TL.circle(ctx, cx - 15, cy + 12, 3.5, "#8b95a1", TL.C.ink, 1);
  } else if (id === "oil") {
    TL.box(ctx, { x: cx - 12, y: cy - 3, w: 22, h: 15 }, "#c98a2e", TL.C.ink, 1.5);
    ctx.fillStyle = "#8a5a1e";
    ctx.fillRect(cx - 12, cy + 6, 22, 3);
    ctx.strokeStyle = "#c98a2e"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx + 4, cy - 3); ctx.lineTo(cx + 15, cy - 14); ctx.stroke();
    TL.circle(ctx, cx + 17, cy - 8, 2.6, TL.C.brassLight); // the drop
    TL.circle(ctx, cx - 2, cy + 4, 3, TL.C.brassLight, TL.C.ink, 1);
  } else if (id === "rope" || id === "bellrope") {
    TL.circle(ctx, cx, cy, 12.5, null, "#c9a86a", 4);
    TL.circle(ctx, cx, cy, 7.5, null, "#b08d4e", 3);
    TL.circle(ctx, cx, cy, 3, null, "#c9a86a", 2);
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 10, cy + 8); ctx.lineTo(cx + 17, cy + 13); ctx.stroke();
    if (id === "bellrope") {
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + 2);
      ctx.quadraticCurveTo(cx - 5, cy - 5, cx, cy - 5);
      ctx.quadraticCurveTo(cx + 5, cy - 5, cx + 5, cy + 2);
      ctx.lineTo(cx + 6.5, cy + 4.5); ctx.lineTo(cx - 6.5, cy + 4.5);
      ctx.closePath();
      ctx.fillStyle = TL.C.brass; ctx.fill();
      ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 1; ctx.stroke();
    }
  } else if (id === "chalk") {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.55);
    ctx.fillStyle = "#f4f6f8"; ctx.fillRect(-16, -3.5, 30, 7);
    ctx.fillStyle = "#c9d2da"; ctx.fillRect(-16, 1.5, 30, 2);
    ctx.beginPath();
    ctx.moveTo(14, -3.5); ctx.lineTo(19, 0); ctx.lineTo(14, 3.5);
    ctx.closePath(); ctx.fillStyle = "#f4f6f8"; ctx.fill();
    ctx.restore();
    TL.circle(ctx, cx - 14, cy + 9, 1.6, "rgba(244,246,248,0.7)");
    TL.circle(ctx, cx - 9, cy + 11, 1.2, "rgba(244,246,248,0.55)");
  } else if (id === "hourhand") {
    ctx.fillStyle = TL.C.brassLight;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + 9); ctx.lineTo(cx + 13, cy - 7); ctx.lineTo(cx + 17, cy + 2);
    ctx.lineTo(cx - 6, cy + 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = TL.C.ink; ctx.lineWidth = 1.5; ctx.stroke();
    TL.circle(ctx, cx - 12, cy + 7, 4, TL.C.brass, TL.C.ink, 1.5);
  }
  ctx.restore();
};

TL.drawHud = function (ctx, s, meta) {
  TL.box(ctx, TL.R.hudBar, TL.C.hudTeal);
  TL.text(ctx, "GEARHOUSE", TL.R.title.x + 4, 21, 29, TL.C.brassLight, "left");
  TL.text(ctx, meta.solverOk >= 24 ? "24 SHIFTS · 9 CLUES · SOLVER 24/24" : "3 LOCKS · 24 SHIFTS · 9 CLUES",
    TL.R.title.x + 4, 44, 14, TL.C.cream, "left");

  var locks = [["A", s.locks.A], ["B", s.locks.B], ["C", s.locks.C]];
  var next = !s.locks.A ? "A" : (!s.locks.B ? "B" : (!s.locks.C ? "C" : ""));
  for (var i = 0; i < 3; i++) {
    var px = TL.R.locksPips.x + i * 72;
    var col = locks[i][1] ? TL.C.green : (locks[i][0] === next ? TL.C.amber : TL.C.ironLight);
    TL.box(ctx, { x: px, y: 12, w: 64, h: 34 }, TL.C.iron, col, 3);
    TL.text(ctx, "LOCK " + locks[i][0], px + 32, 22, 15, TL.C.cream, "center");
    TL.text(ctx, locks[i][1] ? "OPEN" : "SHUT", px + 32, 38, 13, col, "center");
  }

  TL.text(ctx, "SHIFT " + (s.gen.index + 1) + " / 24", TL.R.shiftLabel.x + 75, 20, 19, TL.C.cream, "center");
  TL.text(ctx, s.gen.name.toUpperCase(), TL.R.shiftLabel.x + 75, 39, 13, TL.C.brassLight, "center");

  var left = TL.timeLeft(s);
  TL.text(ctx, "FINAL BELL", TL.R.timer.x + 84, 12, 13, TL.C.cream, "center");
  TL.text(ctx, TL.fmtTime(left), TL.R.timer.x + 84, 30, 29, left <= 60 ? "#ff8a76" : TL.C.cream, "center");
  TL.box(ctx, TL.R.timerBar, TL.C.iron);
  var tw = TL.R.timerBar.w * TL.clamp(left / s.gen.timer, 0, 1);
  ctx.fillStyle = left <= 60 ? TL.C.red : TL.C.brass;
  ctx.fillRect(TL.R.timerBar.x, TL.R.timerBar.y, tw, TL.R.timerBar.h);

  var lvl = TL.sweepLevel(s);
  TL.text(ctx, "SWEEP " + lvl + "/4", TL.R.sweepMeter.x + 74, 17, 17, TL.C.cream, "center");
  for (var b = 0; b < 4; b++) {
    TL.box(ctx, { x: TL.R.sweepMeter.x + 14 + b * 32, y: 30, w: 26, h: 12 },
      b < lvl ? TL.C.amber : TL.C.iron, TL.C.ink, 1);
  }

  TL.drawGear(ctx, TL.R.gears.x + 10, 29, 9, s.t);
  TL.text(ctx, "GEARS " + s.gears + "/3", TL.R.gears.x + 24, 29, 13.5, TL.C.cream, "left");

  var at = TL.R.alertTag;
  if (!s.locks.C && left <= 90 && s.phase === "play") {
    TL.box(ctx, at, "#16100c", TL.C.red, 2);
    TL.text(ctx, "KEYPAD LOCKS", at.x + at.w / 2, at.y + 15, 13.5, "#ff8a76", "center");
    TL.text(ctx, "AT 0:43", at.x + at.w / 2, at.y + 33, 17, "#ff8a76", "center");
  } else {
    TL.box(ctx, at, TL.C.iron, TL.C.brass, 2);
    TL.text(ctx, "ESCAPE", at.x + at.w / 2, at.y + 15, 14, TL.C.brassLight, "center");
    TL.text(ctx, "3 LOCKS", at.x + at.w / 2, at.y + 33, 16, TL.C.cream, "center");
  }

  if (lvl >= 4 && s.phase === "play") {
    TL.box(ctx, TL.R.banner, "#16100c", TL.C.red, 3);
    TL.text(ctx, "LAST BELL — THE SWEEP IS WIDE", TL.R.banner.x + TL.R.banner.w / 2, TL.R.banner.y + 15, 19, "#ff8a76", "center");
  }
  if (s.toast) {
    TL.box(ctx, TL.R.toast, TL.C.brass, TL.C.ink, 2);
    TL.text(ctx, s.toast.text, TL.R.toast.x + TL.R.toast.w / 2, TL.R.toast.y + 15, 14, TL.C.ink, "center");
  }

  TL.box(ctx, TL.R.bottomStrip, TL.C.hudTeal);
  TL.text(ctx, s.msg, TL.R.msgLine.x + 2, TL.R.msgLine.y + 7, 14.5, TL.C.cream, "left");
  for (var k = 0; k < 8; k++) {
    var slot = TL.invSlot(k);
    var sel = s.selected === k;
    TL.box(ctx, slot, sel ? "#96693c" : TL.C.iron, sel ? TL.C.amber : TL.C.ironLight, sel ? 3 : 2);
    if (k < s.inventory.length) {
      ctx.save();
      ctx.translate(slot.x + slot.w / 2, slot.y + 19);
      ctx.scale(1.4, 1.4);
      ctx.translate(-(slot.x + slot.w / 2), -(slot.y + 19));
      TL.drawItemIcon(ctx, s.inventory[k], slot.x + slot.w / 2, slot.y + 19);
      ctx.restore();
      TL.text(ctx, TL.ITEMS[s.inventory[k]].short, slot.x + slot.w / 2, slot.y + 43, 13.5, TL.C.cream, "center");
    } else {
      TL.text(ctx, "·", slot.x + slot.w / 2, slot.y + 27, 16, TL.C.ironLight, "center");
    }
    TL.buttons.push({ id: "inv", data: k, rect: slot });
  }

  var lb = TL.R.leverBtn;
  TL.box(ctx, lb, s.leverUsed ? TL.C.iron : TL.C.teakLight, TL.C.brass, 2);
  TL.text(ctx, s.leverUsed ? "LEVER USED" : "ESCAPEMENT", lb.x + lb.w / 2, lb.y + 18, 14.5, TL.C.cream, "center");
  TL.text(ctx, s.leverUsed ? "SPENT" : "LEVER [P]", lb.x + lb.w / 2, lb.y + 38, 13.5, TL.C.brassLight, "center");
  TL.buttons.push({ id: "leverBtn", rect: lb });

  var cb = TL.R.casebookBtn;
  TL.box(ctx, cb, TL.C.teakLight, TL.C.brass, 2);
  TL.text(ctx, "CASEBOOK", cb.x + cb.w / 2, cb.y + 18, 16, TL.C.cream, "center");
  TL.text(ctx, "24 SHIFTS [C]", cb.x + cb.w / 2, cb.y + 38, 13.5, TL.C.brassLight, "center");
  TL.buttons.push({ id: "caseBtn", rect: cb });

  var ss = TL.R.shiftStrip;
  TL.text(ctx, "24 SHIFTS", ss.x + ss.w / 2, ss.y - 8, 14, TL.C.brassLight, "center");
  for (var tIdx = 0; tIdx < 24; tIdx++) {
    var tx = ss.x + 4 + (tIdx % 12) * 13.5, ty = ss.y + 6 + Math.floor(tIdx / 12) * 22;
    var done = !!meta.done[tIdx];
    var cur = tIdx === s.gen.index;
    TL.box(ctx, { x: tx, y: ty, w: 11, h: 18 }, done ? TL.C.green : (cur ? TL.C.amber : TL.C.iron), TL.C.ink, 1);
  }

  if (s.selected != null && s.inventory[s.selected]) {
    var item = TL.ITEMS[s.inventory[s.selected]];
    var tip = TL.R.tooltip; // fixed clear of chest, lever machine and lever button
    TL.box(ctx, tip, TL.C.brass, TL.C.ink, 2);
    var tipSize = 14;
    ctx.font = "bold " + tipSize + "px Arial, Helvetica, sans-serif";
    while (ctx.measureText(item.use).width > tip.w - 16 && tipSize > 10) {
      tipSize -= 0.5;
      ctx.font = "bold " + tipSize + "px Arial, Helvetica, sans-serif";
    }
    TL.text(ctx, item.use, tip.x + tip.w / 2, tip.y + 15, tipSize, TL.C.ink, "center");
  }
};
