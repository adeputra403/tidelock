// FILE: rng.js
// Seeded PRNG (mulberry32) and deterministic helpers. No Math.random anywhere:
// one seed always produces one shift, one frame, one screenshot.
var TL = window.TL || (window.TL = {});

TL.makeRng = function (seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

TL.rngInt = function (rng, lo, hi) { // inclusive both ends
  return lo + Math.floor(rng() * (hi - lo + 1));
};

TL.rngPick = function (rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
};

TL.shuffle = function (rng, arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(rng() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};

// Deterministic 0..1 wobble from (seed, n, t) for sparkles and dust motes.
TL.wobble = function (seed, n, t) {
  var v = Math.sin(seed * 12.9898 + n * 78.233 + t * 1.7) * 43758.5453;
  return v - Math.floor(v);
};

TL.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };

TL.fmtTime = function (sec) {
  sec = Math.max(0, Math.ceil(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
};
