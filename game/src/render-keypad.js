// FILE: render-keypad.js
// Lock C close-up: the four bells with their casting years on the left, a
// giant 4-digit keypad on the right. The code is the last digit of each bell
// year read oldest-first. Wrong entries flash red; the pad seals at 0:43.
var TL = window.TL || (window.TL = {});

TL.drawKeypadOverlay = function (ctx, s, meta) {
  ctx.fillStyle = "rgba(10,24,34,0.78)";
  ctx.fillRect(0, 64, TL.W, TL.FLOOR_Y - 64);
  var ov = TL.R.keypadOverlay;
  TL.box(ctx, ov, TL.C.hudTeal, TL.C.brass, 3.5);
  TL.text(ctx, "LOCK C — THE KEYPAD", ov.x + ov.w / 2, ov.y + 24, 27, TL.C.brassLight, "center");

  // left: the bells themselves, years large — the clue, in plain sight
  var bp = { x: ov.x + 28, y: ov.y + 52, w: 360, h: 196 };
  TL.box(ctx, bp, TL.C.teakDark, TL.C.brass, 2.5);
  TL.text(ctx, "CASTING YEARS", bp.x + bp.w / 2, bp.y + 22, 19, TL.C.brassLight, "center");
  for (var i = 0; i < 4; i++) {
    TL.drawBell(ctx, bp.x + 48 + i * 88, bp.y + 52, 68, s.gen.bellDisplay[i], 23);
  }
  TL.text(ctx, "READ OLDEST FIRST", bp.x + bp.w / 2, bp.y + 172, 18, TL.C.cream, "center");

  // right: entry display + giant keys
  var err = s.keypadError > 0;
  var dx = ov.x + 428;
  TL.box(ctx, { x: dx, y: ov.y + 52, w: 344, h: 58 }, err ? "#5a1d14" : TL.C.iron, err ? TL.C.red : TL.C.ironLight, 3);
  var shown = "";
  for (var j = 0; j < 4; j++) shown += (s.keypadEntry[j] || "·") + " ";
  TL.text(ctx, shown.trim(), dx + 172, ov.y + 81, 40, err ? "#ff8a76" : TL.C.brassLight, "center");
  if (err) TL.text(ctx, "WRONG CODE", dx + 172, ov.y + 124, 18, "#ff8a76", "center");

  var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "ENTER"];
  for (var k = 0; k < 12; k++) {
    var kx = dx + (k % 3) * 118, ky = ov.y + 138 + Math.floor(k / 3) * 36;
    var kr = { x: kx, y: ky, w: 108, h: 30 };
    var isEnter = keys[k] === "ENTER";
    TL.box(ctx, kr, isEnter ? TL.C.brass : TL.C.teakLight, TL.C.ink, 2);
    TL.text(ctx, keys[k], kx + 54, ky + 15, isEnter ? 17 : 22, isEnter ? TL.C.ink : TL.C.cream, "center");
    TL.buttons.push({ id: "kp", data: keys[k], rect: kr });
  }
  var left = TL.timeLeft(s);
  TL.text(ctx, left <= TL.KEYPAD_SEAL_AT ? "KEYPAD SEALED" : "KEYPAD SEALS AT 0:43 — " + TL.fmtTime(left) + " LEFT",
    ov.x + ov.w / 2, ov.y + ov.h - 14, 16, left <= TL.KEYPAD_SEAL_AT ? "#ff8a76" : TL.C.cream, "center");

  var close = { x: ov.x + ov.w - 48, y: ov.y + 10, w: 38, h: 38 };
  TL.box(ctx, close, TL.C.red, TL.C.ink, 2);
  TL.text(ctx, "×", close.x + 19, close.y + 19, 26, "#fff", "center");
  TL.buttons.push({ id: "closeOverlay", rect: close });
};
