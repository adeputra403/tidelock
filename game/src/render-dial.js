// FILE: render-dial.js
// Lock B close-up: the almanac's red circles on the left, three giant dial
// wheels on the right. Built from large blocks so the clue chain still reads
// when the contact sheet shrinks this shot to a small cell.
var TL = window.TL || (window.TL = {});

TL.drawDialOverlay = function (ctx, s, meta) {
  ctx.fillStyle = "rgba(10,24,34,0.78)";
  ctx.fillRect(0, 64, TL.W, TL.FLOOR_Y - 64);
  var ov = TL.R.dialOverlay;
  TL.box(ctx, ov, TL.C.hudTeal, TL.C.brass, 3.5);
  TL.text(ctx, "LOCK B — THE DIAL", ov.x + ov.w / 2, ov.y + 22, 27, TL.C.brassLight, "center");

  TL.drawAlmanac(ctx, s, TL.R.dialCalPanel, true); // clue line sits inside the panel

  var p = TL.R.dialPanel;
  TL.box(ctx, p, TL.C.iron, s.keypadError > 0 ? TL.C.red : TL.C.ironLight, 3);
  TL.text(ctx, "SET THE THREE WHEELS", p.x + p.w / 2, p.y + 26, 21, TL.C.cream, "center");
  for (var i = 0; i < 3; i++) {
    var wx = p.x + 60 + i * 170;
    TL.box(ctx, { x: wx, y: p.y + 48, w: 128, h: 118 }, TL.C.parchment, TL.C.ink, 3);
    TL.text(ctx, String(s.dial[i]), wx + 64, p.y + 108, 78, TL.C.ink, "center");
    var plus = { x: wx, y: p.y + 174, w: 60, h: 46 };
    var minus = { x: wx + 68, y: p.y + 174, w: 60, h: 46 };
    TL.box(ctx, plus, TL.C.teakLight, TL.C.brass, 2);
    TL.box(ctx, minus, TL.C.teakLight, TL.C.brass, 2);
    TL.text(ctx, "+", plus.x + 30, plus.y + 23, 30, TL.C.cream, "center");
    TL.text(ctx, "−", minus.x + 30, minus.y + 23, 30, TL.C.cream, "center");
    TL.buttons.push({ id: "dialPlus", data: i, rect: plus });
    TL.buttons.push({ id: "dialMinus", data: i, rect: minus });
  }
  TL.text(ctx, s.dialWound ? "WINDING KEY SEATED" : "NO WINDING KEY", p.x + p.w / 2 - 130, p.y + 238, 16,
    s.dialWound ? TL.C.green : TL.C.red, "center");
  var turn = { x: p.x + p.w / 2 + 20, y: p.y + 222, w: 220, h: 32 };
  TL.box(ctx, turn, s.locks.B ? TL.C.green : TL.C.brass, TL.C.ink, 2.5);
  TL.text(ctx, s.locks.B ? "LOCK B OPEN" : "TURN THE DIAL", turn.x + 110, turn.y + 16, 18, TL.C.ink, "center");
  TL.buttons.push({ id: "dialTurn", rect: turn });

  var close = { x: ov.x + ov.w - 48, y: ov.y + 10, w: 38, h: 38 };
  TL.box(ctx, close, TL.C.red, TL.C.ink, 2);
  TL.text(ctx, "×", close.x + 19, close.y + 19, 26, "#fff", "center");
  TL.buttons.push({ id: "closeOverlay", rect: close });
};
