// FILE: render-hud.js
// The heads-up display: lock pips, shift counter, final-bell timer, sweep
// meter, gear count, inventory strip, lever and casebook buttons, the 24-tile
// shift strip, message line, tooltip, banner and toast.
var TL = window.TL || (window.TL = {});

TL.drawItemIcon = function (ctx, id, cx, cy) {
  ctx.save();
  ctx.strokeStyle = TL.C.brassLight; ctx.fillStyle = TL.C.brassLight; ctx.lineWidth = 3;
  if (id === "wkey" || id === "windkey") {
    TL.circle(ctx, cx - 8, cy, 7, null, TL.C.brassLight, 3);
    ctx.beginPath(); ctx.moveTo(cx - 2, cy); ctx.lineTo(cx + 16, cy); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 10, cy + 7);
    ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + 16, cy + 7);
    ctx.stroke();
    if (id === "windkey") TL.circle(ctx, cx - 8, cy, 4, TL.C.red);
  } else if (id === "wrench") {
    ctx.beginPath(); ctx.moveTo(cx - 12, cy + 10); ctx.lineTo(cx + 8, cy - 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 11, cy - 11, 6, 0.6, 5.4); ctx.stroke();
  } else if (id === "oil") {
    TL.box(ctx, { x: cx - 9, y: cy - 4, w: 18, h: 15 }, TL.C.brassLight);
    ctx.beginPath(); ctx.moveTo(cx, cy - 4); ctx.lineTo(cx + 8, cy - 14); ctx.stroke();
  } else if (id === "rope" || id === "bellrope") {
    TL.circle(ctx, cx, cy, 11, null, TL.C.brassLight, 3);
    TL.circle(ctx, cx, cy, 6, null, TL.C.brassLight, 2);
    if (id === "bellrope") TL.circle(ctx, cx, cy, 2.5, TL.C.brassLight);
  } else if (id === "chalk") {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.6);
    ctx.fillStyle = "#fff"; ctx.fillRect(-13, -3, 26, 6);
    ctx.restore();
  } else if (id === "hourhand") {
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 8); ctx.lineTo(cx + 12, cy - 6); ctx.lineTo(cx + 14, cy + 2); ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
};

TL.drawHud = function (ctx, s, meta) {
  TL.box(ctx, TL.R.hudBar, TL.C.teakDark);
  TL.text(ctx, "GEARHOUSE", TL.R.title.x + 4, 22, 26, TL.C.brassLight, "left");
  TL.text(ctx, "3 LOCKS · 24 SHIFTS · 9 CLUES", TL.R.title.x + 4, 43, 12, TL.C.cream, "left");

  var locks = [["A", s.locks.A], ["B", s.locks.B], ["C", s.locks.C]];
  var next = !s.locks.A ? "A" : (!s.locks.B ? "B" : (!s.locks.C ? "C" : ""));
  for (var i = 0; i < 3; i++) {
    var px = TL.R.locksPips.x + i * 72;
    var col = locks[i][1] ? TL.C.green : (locks[i][0] === next ? TL.C.amber : TL.C.ironLight);
    TL.box(ctx, { x: px, y: 12, w: 64, h: 34 }, TL.C.iron, col, 3);
    TL.text(ctx, "LOCK " + locks[i][0], px + 32, 23, 13, TL.C.cream, "center");
    TL.text(ctx, locks[i][1] ? "OPEN" : "SHUT", px + 32, 38, 11, col, "center");
  }

  TL.text(ctx, "SHIFT " + (s.gen.index + 1) + " / 24", TL.R.shiftLabel.x + 75, 21, 17, TL.C.cream, "center");
  TL.text(ctx, s.gen.name.toUpperCase(), TL.R.shiftLabel.x + 75, 39, 11, TL.C.brassLight, "center");

  var left = TL.timeLeft(s);
  TL.text(ctx, "FINAL BELL", TL.R.timer.x + 84, 13, 11, TL.C.cream, "center");
  TL.text(ctx, TL.fmtTime(left), TL.R.timer.x + 84, 30, 26, left <= 60 ? "#ff8a76" : TL.C.cream, "center");
  TL.box(ctx, TL.R.timerBar, TL.C.iron);
  var tw = TL.R.timerBar.w * TL.clamp(left / s.gen.timer, 0, 1);
  ctx.fillStyle = left <= 60 ? TL.C.red : TL.C.brass;
  ctx.fillRect(TL.R.timerBar.x, TL.R.timerBar.y, tw, TL.R.timerBar.h);

  var lvl = TL.sweepLevel(s);
  TL.text(ctx, "SWEEP " + lvl + "/4", TL.R.sweepMeter.x + 74, 18, 15, TL.C.cream, "center");
  for (var b = 0; b < 4; b++) {
    TL.box(ctx, { x: TL.R.sweepMeter.x + 14 + b * 32, y: 30, w: 26, h: 12 },
      b < lvl ? TL.C.amber : TL.C.iron, TL.C.ink, 1);
  }

  TL.drawGear(ctx, TL.R.gears.x + 14, 29, 9, s.t);
  TL.text(ctx, "GEARS " + s.gears + "/3", TL.R.gears.x + 60, 29, 14, TL.C.cream, "center");

  var at = TL.R.alertTag;
  if (!s.locks.C && left <= 90 && s.phase === "play") {
    TL.box(ctx, at, "#16100c", TL.C.red, 2);
    TL.text(ctx, "KEYPAD LOCKS", at.x + at.w / 2, at.y + 15, 12, "#ff8a76", "center");
    TL.text(ctx, "AT 0:43", at.x + at.w / 2, at.y + 32, 15, "#ff8a76", "center");
  } else {
    TL.box(ctx, at, TL.C.iron, TL.C.brass, 2);
    TL.text(ctx, "ESCAPE", at.x + at.w / 2, at.y + 15, 12, TL.C.brassLight, "center");
    TL.text(ctx, "3 LOCKS", at.x + at.w / 2, at.y + 32, 14, TL.C.cream, "center");
  }

  if (lvl >= 4 && s.phase === "play") {
    TL.box(ctx, TL.R.banner, "#16100c", TL.C.red, 3);
    TL.text(ctx, "LAST BELL — THE SWEEP IS WIDE", TL.R.banner.x + TL.R.banner.w / 2, TL.R.banner.y + 15, 17, "#ff8a76", "center");
  }
  if (s.toast) {
    TL.box(ctx, TL.R.toast, TL.C.brass, TL.C.ink, 2);
    TL.text(ctx, s.toast.text, TL.R.toast.x + TL.R.toast.w / 2, TL.R.toast.y + 15, 13, TL.C.ink, "center");
  }

  TL.box(ctx, TL.R.bottomStrip, TL.C.teakDark);
  TL.text(ctx, s.msg, TL.R.msgLine.x + 2, TL.R.msgLine.y + 7, 12.5, TL.C.cream, "left");
  for (var k = 0; k < 8; k++) {
    var slot = TL.invSlot(k);
    var sel = s.selected === k;
    TL.box(ctx, slot, sel ? "#6e4a2a" : TL.C.iron, sel ? TL.C.amber : TL.C.ironLight, sel ? 3 : 2);
    if (k < s.inventory.length) {
      TL.drawItemIcon(ctx, s.inventory[k], slot.x + slot.w / 2, slot.y + 20);
      TL.text(ctx, TL.ITEMS[s.inventory[k]].short, slot.x + slot.w / 2, slot.y + 42, 11, TL.C.cream, "center");
    } else {
      TL.text(ctx, "·", slot.x + slot.w / 2, slot.y + 27, 16, TL.C.ironLight, "center");
    }
    TL.buttons.push({ id: "inv", data: k, rect: slot });
  }
  TL.text(ctx, "KIT " + s.inventory.length + "/8", 812, 409, 11, TL.C.brassLight, "right");

  var lb = TL.R.leverBtn;
  TL.box(ctx, lb, s.leverUsed ? TL.C.iron : TL.C.teakLight, TL.C.brass, 2);
  TL.text(ctx, s.leverUsed ? "LEVER USED" : "ESCAPEMENT", lb.x + lb.w / 2, lb.y + 19, 13, TL.C.cream, "center");
  TL.text(ctx, s.leverUsed ? "SPENT" : "LEVER [P]", lb.x + lb.w / 2, lb.y + 37, 12, TL.C.brassLight, "center");
  TL.buttons.push({ id: "leverBtn", rect: lb });

  var cb = TL.R.casebookBtn;
  TL.box(ctx, cb, TL.C.teakLight, TL.C.brass, 2);
  TL.text(ctx, "CASEBOOK", cb.x + cb.w / 2, cb.y + 19, 14, TL.C.cream, "center");
  TL.text(ctx, "24 SHIFTS [C]", cb.x + cb.w / 2, cb.y + 37, 11, TL.C.brassLight, "center");
  TL.buttons.push({ id: "caseBtn", rect: cb });

  var ss = TL.R.shiftStrip;
  TL.text(ctx, "24 SHIFTS", ss.x + ss.w / 2, ss.y - 7, 10, TL.C.brassLight, "center");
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
    TL.text(ctx, item.use, tip.x + tip.w / 2, tip.y + 15, 12.5, TL.C.ink, "center");
  }
};
