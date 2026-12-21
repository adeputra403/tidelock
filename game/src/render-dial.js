// FILE: render-dial.js
// Lock B close-up: the almanac's red circles on the left, three big dial
// wheels on the right. Built from large blocks so the clue chain still reads
// when the contact sheet shrinks this shot to a small cell.
var TL = window.TL || (window.TL = {});

TL.drawDialOverlay = function (ctx, s, meta) {
  ctx.fillStyle = "rgba(20,12,6,0.72)";
  ctx.fillRect(0, 58, TL.W, TL.FLOOR_Y - 58);
  var ov = TL.R.dialOverlay;
  TL.box(ctx, ov, TL.C.teakDark, TL.C.brass, 3);
  TL.text(ctx, "LOCK B — THE DIAL", ov.x + ov.w / 2, ov.y + 20, 24, TL.C.brassLight, "center");

  TL.drawAlmanac(ctx, s, TL.R.dialCalPanel, true);
  TL.text(ctx, "THE CLUE HIDES IN PLAIN SIGHT", TL.R.dialCalPanel.x + TL.R.dialCalPanel.w / 2,
    TL.R.dialCalPanel.y + TL.R.dialCalPanel.h + 2, 13, TL.C.cream, "center");

  var p = TL.R.dialPanel;
  TL.box(ctx, p, TL.C.iron, s.keypadError > 0 ? TL.C.red : TL.C.ironLight, 3);
  TL.text(ctx, "SET THE THREE WHEELS", p.x + p.w / 2, p.y + 24, 19, TL.C.cream, "center");
  for (var i = 0; i < 3; i++) {
    var wx = p.x + 70 + i * 150;
    TL.box(ctx, { x: wx, y: p.y + 52, w: 110, h: 110 }, TL.C.parchment, TL.C.ink, 3);
    TL.text(ctx, String(s.dial[i]), wx + 55, p.y + 107, 64, TL.C.ink, "center");
    var plus = { x: wx, y: p.y + 170, w: 52, h: 44 };
    var minus = { x: wx + 58, y: p.y + 170, w: 52, h: 44 };
    TL.box(ctx, plus, TL.C.teakLight, TL.C.brass, 2);
    TL.box(ctx, minus, TL.C.teakLight, TL.C.brass, 2);
    TL.text(ctx, "+", plus.x + 26, plus.y + 22, 26, TL.C.cream, "center");
    TL.text(ctx, "−", minus.x + 26, minus.y + 22, 26, TL.C.cream, "center");
    TL.buttons.push({ id: "dialPlus", data: i, rect: plus });
    TL.buttons.push({ id: "dialMinus", data: i, rect: minus });
  }
  TL.text(ctx, s.dialWound ? "WINDING KEY SEATED" : "NO WINDING KEY", p.x + p.w / 2, p.y + 232, 14,
    s.dialWound ? TL.C.green : TL.C.red, "center");
  var turn = { x: p.x + p.w / 2 - 90, y: p.y + 244, w: 180, h: 36 };
  TL.box(ctx, turn, s.locks.B ? TL.C.green : TL.C.brass, TL.C.ink, 2);
  TL.text(ctx, s.locks.B ? "LOCK B OPEN" : "TURN THE DIAL", turn.x + 90, turn.y + 18, 16, TL.C.ink, "center");
  TL.buttons.push({ id: "dialTurn", rect: turn });

  var close = { x: ov.x + ov.w - 44, y: ov.y + 10, w: 34, h: 34 };
  TL.box(ctx, close, TL.C.red, TL.C.ink, 2);
  TL.text(ctx, "×", close.x + 17, close.y + 17, 22, "#fff", "center");
  TL.buttons.push({ id: "closeOverlay", rect: close });
};
