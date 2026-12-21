// FILE: render-keypad.js
// Lock C close-up: a 4-digit keypad whose code is the last digit of each bell
// year read oldest-first. Wrong entries flash red; the pad seals at 0:43.
var TL = window.TL || (window.TL = {});

TL.drawKeypadOverlay = function (ctx, s, meta) {
  ctx.fillStyle = "rgba(20,12,6,0.72)";
  ctx.fillRect(0, 58, TL.W, TL.FLOOR_Y - 58);
  var ov = TL.R.keypadOverlay;
  TL.box(ctx, ov, TL.C.teakDark, TL.C.brass, 3);
  TL.text(ctx, "LOCK C — THE KEYPAD", ov.x + ov.w / 2, ov.y + 24, 24, TL.C.brassLight, "center");
  TL.text(ctx, "READ THE YEARS ON THE BELLS — OLDEST FIRST", ov.x + ov.w / 2, ov.y + 48, 14, TL.C.cream, "center");

  var err = s.keypadError > 0;
  TL.box(ctx, { x: ov.x + 150, y: ov.y + 62, w: 300, h: 52 }, err ? "#5a1d14" : TL.C.iron, err ? TL.C.red : TL.C.ironLight, 3);
  var shown = "";
  for (var i = 0; i < 4; i++) shown += (s.keypadEntry[i] || "·") + " ";
  TL.text(ctx, shown.trim(), ov.x + 300, ov.y + 88, 34, err ? "#ff8a76" : TL.C.brassLight, "center");
  if (err) TL.text(ctx, "WRONG CODE", ov.x + 300, ov.y + 126, 15, "#ff8a76", "center");

  var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "ENTER"];
  for (var k = 0; k < 12; k++) {
    var kx = ov.x + 170 + (k % 3) * 92, ky = ov.y + 134 + Math.floor(k / 3) * 44;
    var kr = { x: kx, y: ky, w: 84, h: 40 };
    var isEnter = keys[k] === "ENTER";
    TL.box(ctx, kr, isEnter ? TL.C.brass : TL.C.teakLight, TL.C.ink, 2);
    TL.text(ctx, keys[k], kx + 42, ky + 20, isEnter ? 15 : 20, isEnter ? TL.C.ink : TL.C.cream, "center");
    TL.buttons.push({ id: "kp", data: keys[k], rect: kr });
  }
  var left = TL.timeLeft(s);
  TL.text(ctx, left <= TL.KEYPAD_SEAL_AT ? "KEYPAD SEALED" : "KEYPAD SEALS AT 0:43 — " + TL.fmtTime(left) + " LEFT",
    ov.x + ov.w / 2, ov.y + ov.h - 9, 13, left <= TL.KEYPAD_SEAL_AT ? "#ff8a76" : TL.C.cream, "center");

  var close = { x: ov.x + ov.w - 44, y: ov.y + 10, w: 34, h: 34 };
  TL.box(ctx, close, TL.C.red, TL.C.ink, 2);
  TL.text(ctx, "×", close.x + 17, close.y + 17, 22, "#fff", "center");
  TL.buttons.push({ id: "closeOverlay", rect: close });
};
