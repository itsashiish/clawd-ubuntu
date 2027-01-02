// Built from src and busy-clawd (MIT, Copyright (c) samyin999, see LICENSE-busy-clawd).

// ../busy-clawd/hooks/pixels.ts
var PER_COLUMN = 16 / 3;
var PER_ROW = 12;
var WIDTH = 96;
var HELPER_WIDTH = 38;
var INSET = 2;
var MOST_HELPERS = 5;
var HEIGHT = 48;
var CLAY = "#d97757";
var HAND = "#bf5f3e";
var INK = "#1f1e1d";
var PAPER = "#f4f1ea";
var LINE = "#9aa8a0";
var GREEN = "#2f8560";
var MINT = "#8fd0b1";
var GOLD = "#f2bd4b";
var RED = "#c8323c";
var BLUE = "#6aabf1";
var PALE = "#c9d6ce";
var GRAY = "#7f958a";
var LEFT = 12;
var paint = {
  parts: [],
  origin: LEFT,
  drop: 0,
  isBlinking: false,
  into: 1,
  lean: 0,
  toMinis: -3,
  shrug: 0,
  raised: [0, 0],
  dip: 0,
  turned: 0,
  head: [0, 0],
  moved: [0, 0],
  arms: [[0, 0], [0, 0]],
  isCoarse: false,
  isCoarsest: false,
  wider: 0
};
var isBack = () => Math.abs(paint.turned) > 12;
var clicked = {};
var half = (n) => Math.round(n * 2) / 2;
var lay = (x, y, width, h, color) => {
  const left = x + half(paint.origin);
  const from = y + half(paint.drop);
  const top = Math.max(0, from);
  const height = Math.min(HEIGHT, from + h) - top;
  if (width > 0 && height > 0) paint.parts.push([left, top, width, height, color]);
};
var fitted = (left, top, right, bottom) => {
  const { fit } = paint;
  if (fit === void 0) return { left, top, right, bottom };
  const [x, y] = fit;
  return { left: x + half(left / 2), top: y + half(top / 2), right: x + half(right / 2), bottom: y + half(bottom / 2) };
};
var put = (x, y, w, h, color) => {
  const { window, fit } = paint;
  if (window === void 0 && fit === void 0) return lay(x, y, w, h, color);
  const { left, top, right, bottom } = fitted(x, y, x + w, y + h);
  if (window === void 0) return lay(left, top, right - left, bottom - top, color);
  const from = Math.max(left, window.left);
  const high = Math.max(top, window.top);
  lay(from, high, Math.min(right, window.right) - from, Math.min(bottom, window.bottom) - high, color);
};
var within = (x, y, x2, y2, draw) => {
  const { window: outer } = paint;
  const { left, top, right, bottom } = fitted(x, y, x2, y2);
  paint.window = outer === void 0 ? { left, top, right, bottom } : { left: Math.max(left, outer.left), top: Math.max(top, outer.top), right: Math.min(right, outer.right), bottom: Math.min(bottom, outer.bottom) };
  if (paint.window.left < paint.window.right && paint.window.top < paint.window.bottom) draw();
  paint.window = outer;
};
var r = (x, y, w, h, color) => put(Math.round(x), Math.round(y), Math.round(w), Math.round(h), color);
var MOST_PARTS = 750;
var drawnBy = (draw) => {
  const { parts, origin, drop, window, fit } = paint;
  Object.assign(paint, { parts: [], origin: 0, drop: 0, window: void 0, fit: void 0 });
  draw();
  const drawn3 = paint.parts;
  Object.assign(paint, { parts, origin, drop, window, fit });
  return drawn3;
};
var widened = (q) => q < 8 ? q : q > 16 ? q + paint.wider : q + Math.round(paint.wider / 2);
var cutFor = (x, draw) => {
  if (paint.wider === 0) return draw();
  drawnBy(draw).forEach(([left, y, w, h, color]) => put(x + widened(left - x), y, widened(left + w - x) - widened(left - x), h, color));
};
var thin = () => paint.fit === void 0 ? 0.5 : 1;
var edge = (x, y, w, h) => {
  if (paint.isCoarse) return;
  const by = thin();
  if (fitted(x, y, x, y).top + half(paint.drop) < HEIGHT) put(x - by, y - by, w + by * 2, h + by * 2, LINE);
};
var onMini = (x, y, draw) => {
  const { fit, turned } = paint;
  Object.assign(paint, { fit: [x, y], turned: 0 });
  draw();
  Object.assign(paint, { fit, turned });
};
var times = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i);
};
var ease = (t, from, to) => {
  const p = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return (1 - Math.cos(p * Math.PI)) / 2;
};
var pick = (list3, i) => list3[i % list3.length] ?? list3[0];
var stamp = (x, y, rows, inks) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/([^.])\1*/g)) put(x + run.index / 2, y + j / 2, run[0].length / 2, 0.5, inks[run[1] ?? ""] ?? INK);
});
var miniEyes = () => paint.isCoarse ? [3, 9] : [4, 11];
var dressed = {};
var OFF_BY = 0.5;
var STEP = 4;
var toStep = (n) => STEP * Math.round(n / STEP);
var wornHigh = () => dressed.cap ?? (paint.isCoarse ? 0 : void 0);
var settled = (x, y, tall = wornHigh()) => {
  if (tall === void 0) return [Math.round(x), Math.round(y)];
  const drop = half(paint.drop);
  return [toStep(x), Math.max(tall, toStep(y + drop)) - drop];
};
var dotted = (x, y, rows, inks) => {
  const drop = half(paint.drop);
  const [left, top] = [2 * Math.round(x / 2), toStep(y + drop) - drop];
  rows.forEach((row, j) => {
    for (const { 0: some, index } of row.matchAll(/([^.])\1*/g)) put(left + index * 2, top + j * STEP, some.length * 2, STEP, inks[some[0] ?? ""] ?? INK);
  });
};
var beside = (x) => wornHigh() === void 0 ? x : toStep(x);
var body = (x, y, h = 16) => {
  const dip = Math.round(paint.dip);
  const [left, top] = settled(x + paint.lean, y + dip);
  const isSmooth = wornHigh() === void 0;
  if (isSmooth) r(x + paint.lean, y + dip, 24, h - dip, CLAY);
  else put(left, top, 24, y + h - top, CLAY);
  paint.head = [left, top];
  paint.moved = isSmooth ? [0, 0] : [left - x - paint.lean, top - y - dip];
  dressed.body?.(left, top, Math.round(isSmooth ? h - dip : y + h - top));
};
var stub = (x, y, isRight = false) => {
  const up = paint.shrug + paint.raised[isRight ? 1 : 0];
  const left = isRight ? beside(x + 1 + paint.lean) - 1 : beside(x + paint.lean);
  r(left, y - up, 5, 4, CLAY);
  const at2 = [Math.round(left), Math.round(y - up)];
  paint.arms = isRight ? [paint.arms[0], at2] : [at2, paint.arms[1]];
  if (dressed.arm === void 0) return;
  const { length } = paint.parts;
  dressed.arm(at2[0], at2[1], isRight);
  dressed.sleeve = paint.parts.length - length;
};
var legs = (x, y) => [2, 6, 16, 20].forEach((q) => r(beside(x) + q, y - 1, 2, 5, CLAY));
var hand = (x, y) => r(x, y - paint.shrug, 4, 4, HAND);
var keys = (x, y, n, gap2) => times(n, (i) => r(x + i * gap2, y, gap2 > 3 ? 2 : 1, 1, GRAY));
var REACH = { open: [0, 2], shut: [1, 3], happy: [2, 4], peek: [1, 3], stir: [1, 3] };
var inView = (left, y, look, gap2) => {
  const { view } = dressed;
  if (view === void 0) return [left, y, gap2];
  const [x, top] = paint.head;
  const [before, after2] = REACH[look];
  const [from, to] = [x + widened(view[0]) + before, x + widened(view[1]) - after2];
  const wide = Math.min(gap2, to - from);
  return [Math.max(from, Math.min(to - wide, left)), Math.max(top + (view[3] ?? 0), Math.min(y, top + view[2] - 4)), wide];
};
var eyes = (toLeft, up, look, apart = 12) => {
  const [along4, down] = paint.moved;
  const [ahead, high] = wornHigh() === void 0 ? [toLeft, up] : [toLeft + along4, paint.head[1] + Math.max(STEP, toStep(up + down - paint.head[1]))];
  if (clicked.him?.(ahead, high, apart) === true) return;
  dressed.face?.(...inView(ahead, high, "open", apart));
  const [left, y, gap2] = inView(ahead, high, look === "open" && paint.isBlinking ? "shut" : look, apart);
  [left, left + gap2].forEach((x, i) => {
    if (look === "open" && !paint.isBlinking || look === "peek" && i === 1) return r(x, y, 2, 4, INK);
    if (look === "stir" && i === 1) return r(x, y + 2, 2, 2, INK);
    if (look !== "happy") return r(x - 1, y + (wornHigh() === void 0 ? 2 : 1), 4, 1, INK);
    r(x - 2, y + 2, 2, 2, INK);
    r(x, y, 2, 2, INK);
    r(x + 2, y + 2, 2, 2, INK);
  });
};

// ../busy-clawd/hooks/held.ts
var FALLS = 4.5;
var LANDS = 0.62;
var [TIPS, HOPS] = [1.25, 2];
var FLOOR = 48;
var BESIDE_HIM = 6;
var tipping = (pieces, u, [x, y], at2) => {
  const tall = Math.max(0, ...pieces.map(([, top]) => -top));
  const under = Math.min(0, ...pieces.map(([left]) => left));
  const end = Math.max(at2, tall - LEFT);
  if (u >= LANDS) {
    const hop2 = HOPS * Math.sin((u - LANDS) / (1 - LANDS) * Math.PI);
    return pieces.forEach(([left, top, w, h, color]) => put(end + top, FLOOR - Math.round(hop2) + under - left - w, h, w, color));
  }
  const p = u / LANDS;
  const [across, down] = [x + (end - x) * p, y + (FLOOR - y) * p ** 2];
  const [sin, cos] = paint.isCoarse ? [0, 1] : [Math.sin(TIPS * p), Math.cos(TIPS * p)];
  const rows = pieces.flatMap(
    ([left, top, w, h, color]) => Array.from({ length: h }, (_, i) => [Math.round(across + left + (top + i) * sin), Math.round(down + (top + i + 1) * cos) - 1, w, 1, color])
  );
  const hidden2 = Math.max(0, -LEFT - Math.min(...rows.map(([left]) => left)));
  rows.forEach(([left, top, w, h, color]) => put(left + hidden2, top, w, h, color));
};
var lettingGo = (u, at2, draw, from, isBehind = false) => {
  const falls = dressed.falls;
  if (u <= 0 || falls === void 0) return draw();
  const fall = () => falls(Math.min(1, u), at2, from);
  if (isBehind) fall();
  paint.isLetGo = true;
  draw();
  if (!isBehind) fall();
};
var hasNote = () => paint.isCoarse && dressed.hold !== void 0 && paint.isLetGo !== true;
var HIS_HAND = [10, 36];

// ../busy-clawd/hooks/idles.ts
var OWN = 20;
var PINK = "#ee8fb4";
var during = (t, from, to, soft2 = 4) => ease(t, from, from + soft2) - ease(t, to - soft2, to);
var wave = (t, period) => Math.sin(t / period * Math.PI * 2);
var isIn = (t, from, to) => t >= from && t < to;
var him = ({ look = "open", ex = 0, ey = 0, left = 0, right = 0, squash: squash2 = 0, lean = 0, dx = 0, feet = [0, 0, 0, 0], slid = [0, 0, 0, 0], shoe, flat = 0, mouth } = {}) => {
  const { into: into2 } = paint;
  const at2 = (dx + lean) * into2;
  const give = Math.round(squash2 * into2);
  [2, 6, 16, 20].forEach((q, i) => {
    const x = 12 + dx * into2 + q + Math.round((slid[i] ?? 0) * into2);
    const up = Math.round((feet[i] ?? 0) * into2);
    if (paint.isCoarse) return up < 2 ? r(12 + at2 + q, 43, 2, 5, CLAY) : void 0;
    r(x, 43, 2, 5 - up, CLAY);
    shoe?.(x, up);
  });
  const lies2 = flat * into2;
  const to = (stands, down) => stands + (down - stands) * lies2;
  const top = Math.round(to(28 + give, 40));
  if (lies2 > 0.5) [41, 45].forEach((y) => r(36 + at2, y, (lies2 - 0.5) * 12, 2, CLAY));
  stub(8 + at2, to(36 - left * into2 + give, 44));
  stub(to(35, 29) + at2, to(36 - right * into2 + give, 44), true);
  body(12 + at2, top, Math.round(to(44, 48)) - top);
  if (mouth !== void 0 && dressed.isCovered !== true) {
    const [size, y] = mouth;
    r(24 - size / 2, dressed.mouth === void 0 ? y : 28 + give + dressed.mouth - size, size, size, INK);
  }
  if (look !== "none" && !(paint.isCoarse && lies2 > 0.5 && look === "shut")) eyes(16 + at2 + (paint.isCoarse ? Math.max(-2, Math.min(2, ex)) : ex) * into2, top + 4 - Math.round(2 * lies2) + ey * into2, into2 < 0.5 ? "open" : look, 14);
};
var thing = (draw, away = 24) => {
  const { drop } = paint;
  paint.drop += away * (1 - paint.into);
  draw();
  paint.drop = drop;
};
var [HELD, SIPS_BY] = [38, 14];
var COCOA = "#6b4431";
var [SPINE, STICK] = ["#3f7fc4", "#a8703f"];
var GROWS = [[".g."], [".g.", ".g."], [".g.", "ggg"], [".y.", ".g.", "ggg"], [".y.", "yyy", ".g.", "ggg"], ["y.y", "yyy", ".g.", "ggg"]];
var bigMug = (x, y) => {
  const sip = (HELD - x) / SIPS_BY;
  const inks = { c: COCOA, p: PALE, n: GRAY };
  if (sip < 0.15) return dotted(40, y - 3, ["cccc.", "ppppn", "pppp."], inks);
  if (sip < 0.6) return dotted(STEP * Math.round((38 - 20 * sip) / STEP), 40, ["cccc", "pppp"], inks);
  dotted(20, 36, [sip < 0.85 ? "cccc" : "pppp", "pppp"], inks);
};
var landsOn = (from, to) => {
  const tall = dressed.hat?.over(from, to) ?? 0;
  return dressed.cap === void 0 || tall === 0 ? tall : tall + STEP;
};
var mug = (x, y, t) => {
  if (paint.isCoarse) return bigMug(x, y);
  times(2, (i) => {
    const u = (t + i * 8) % 16;
    if (u < 13 && y < 44) r(x + 1 + i * 2, y - 2 - u / 4, 1, 1, LINE);
  });
  const [left, top] = [Math.round(x), Math.round(y)];
  edge(left, top, 5, 5);
  edge(left + 5, top + 1, 1, 3);
  r(x, y, 5, 5, PAPER);
  r(x, y + 2, 5, 1, RED);
  r(x + 5, y + 1, 1, 3, PAPER);
  hand(x + 5, y + 1);
};
var note = (x, y, isWhole2) => {
  r(x, y + 4, 3, 2, LINE);
  if (!isWhole2) return;
  r(x + 2, y, 1, 5, LINE);
  r(x + 3, y, 2, 1, LINE);
};
var [SHELL, CUSHION] = ["#3d8bfd", "#1f4e9e"];
var TUNE = [".####", ".#..#", "##.##"];
var DRIFTS = 24;
var drifts = (u) => {
  if (u <= 0 || u >= DRIFTS || paint.into < 1) return;
  const [left, top] = [48 + 2 * Math.round(u / 5 + wave(u, 12)), 24 - STEP * Math.round(6 * u / DRIFTS)];
  const rows = Math.min(u, DRIFTS - u) < 1.5 ? 2 : TUNE.length;
  TUNE.forEach((row, j) => {
    if (j >= TUNE.length - rows) for (const run of row.matchAll(/#+/g)) r(left + run.index * 2, top + j * STEP, run[0].length * 2, STEP, SHELL);
  });
};
var headphones = (x, y, up, closes) => {
  const top = y + STEP + STEP * Math.round((HEIGHT - y - STEP) * (1 - up) / STEP);
  [[x - 4, x - 8], [x + 24, x + 28]].forEach(([inner, outer]) => {
    r(inner, top, 4, 3 * STEP, CUSHION);
    r(outer, top, 4, 3 * STEP, SHELL);
  });
  if (closes <= 0) return;
  if (dressed.hat !== void 0) return [x, x + 20].forEach((q) => r(q, y, 4, STEP, SHELL));
  const long = 2 + 4 * Math.round(3 * Math.min(1, closes));
  [x - 4, x + 24].forEach((q) => r(q, y, 4, STEP, SHELL));
  r(x - 2, y - STEP, long, STEP, SHELL);
  r(x + 26 - long, y - STEP, long, STEP, SHELL);
};
var listens = (t) => {
  const on = during(t, 2.5, 80.5, 6) * paint.into;
  const nods2 = isIn(t, 9, 73) && paint.into === 1 && wave(t - 9, 7) > 0.2;
  const down = nods2 ? STEP : 0;
  lettingGo(during(t, 0, 84, 4) * paint.into, BESIDE_HIM, () => {
    him({ look: "none", squash: down });
    if (isIn(t, 8, 75)) eyes(17, 32 + down, "shut", 12);
    else eyes(16, 32 + down, "open", 14);
  });
  const [x, y] = paint.head;
  headphones(x, y, Math.min(1, on / 0.8), (on - 0.8) / 0.2);
  [10, 29, 48].forEach((from) => drifts(t - from));
};
var turnedFace = (x, left, y, gap2) => {
  const { turned } = paint;
  within(x, 0, x + 24, 48, () => dressed.face?.(left + turned, y, gap2));
  const [from, to] = dressed.view ?? [0, 24];
  [left, left + gap2].forEach((eye) => {
    const at2 = eye + turned;
    if (at2 >= x + Math.max(1, from) && at2 <= x - 2 + Math.min(23, to)) r(at2, y, 2, 4, INK);
  });
};
var turning = (slide, pose = {}) => {
  const dx = Math.round((pose.dx ?? 0) * paint.into);
  const high = 32 + Math.round((pose.squash ?? 0) * paint.into);
  paint.turned = Math.round(slide);
  him({ ...pose, look: "none" });
  turnedFace(12 + dx, 16 + dx, high, 14);
  paint.turned = 0;
};
var roomFor = (free) => free > 0 && hasNote() ? Math.max(1, free - OWN) : free;
var walking = (t, isWalking) => {
  const up = (side) => isWalking && Math.floor(t / 2) % 2 === side ? 2 : 0;
  return [up(0), up(1), up(0), up(1)];
};
var [SETS_OFF, IS_BACK] = [12, 85];
var GLIDES = 0.78;
var crossings = (free) => free > 0 ? 2 : 6;
var crossing = (t, free) => {
  const all2 = Math.max(0, Math.min(IS_BACK - SETS_OFF, t - SETS_OFF)) / (IS_BACK - SETS_OFF) * crossings(free);
  const n = Math.min(crossings(free) - 1, Math.floor(all2));
  return [n, all2 - n];
};
var moonwalkAt = (t, free) => {
  const [n, p] = crossing(t, free);
  const gone = ease(p, 0, GLIDES);
  return -(free > 0 ? Math.min(140, 12 + free) : 7) * (n % 2 === 0 ? gone : 1 - gone);
};
var twinkle = (x, y, isBig) => {
  r(x, y, 1, 1, PAPER);
  if (!isBig) return;
  r(x - 2, y, 2, 1, GOLD);
  r(x + 1, y, 2, 1, GOLD);
  r(x, y - 2, 1, 2, GOLD);
  r(x, y + 1, 1, 2, GOLD);
};
var [FELT, BAND] = ["#4a4a52", "#34343c"];
var COARSE_FEDORA = ["...ffffffff...", "...wwwwwwww...", "ffffffffffffff"];
var fedora = (x, y) => {
  if (paint.isCoarse) return dotted(STEP * Math.round(x / STEP) - 2, y - STEP * COARSE_FEDORA.length, COARSE_FEDORA, { f: "#6d6d78", w: PAPER });
  r(x + 5, y - 7, 6, 1, FELT);
  r(x + 13, y - 7, 6, 1, FELT);
  r(x + 4, y - 6, 16, 5, FELT);
  r(x + 11, y - 6, 2, 1, BAND);
  r(x + 4, y - 3, 16, 2, BAND);
  r(x - 2, y - 1, 28, 2, FELT);
  put(x - 2, y - 1, 6, 0.5, GRAY);
  put(x + 20, y - 1, 6, 0.5, GRAY);
};
var moonwalk = (t, there2) => {
  const free = roomFor(there2);
  const dx = moonwalkAt(t, free);
  const [n, p] = crossing(t, free);
  const isOff = isIn(t, SETS_OFF, IS_BACK);
  const isGliding = isOff && p < GLIDES;
  const faces = n % 2 === 0 ? 1 : -1;
  const has = during(t, 2, 108, 5) * paint.into;
  const steps2 = Math.abs(dx) / (free > 0 ? 9 : 3);
  const slides = Math.floor(steps2) % 2;
  const by = steps2 % 1 < 0.5 ? 1 : -1;
  const foot = (side) => isGliding ? faces * (side === slides ? by : -by) : 0;
  const onToe = (side) => isGliding && side !== slides ? 1 : 0;
  const pose = during(t, IS_BACK, 110, 6);
  const right = 9 * pose;
  const squash2 = -2 * pose;
  const lean = isGliding ? faces * during(p, 0, GLIDES, 0.12) : 0;
  const it = {
    dx,
    lean,
    right,
    squash: squash2,
    ex: isGliding ? 3 * faces : 0,
    ey: isIn(t, 3, 11) ? 3 : 0,
    look: pose > 0.35 ? "happy" : "open",
    feet: pose > 0.6 ? [1, 1, 1, 1] : [0, 1, 0, 1].map((side) => onToe(side) * (paint.isCoarse ? 2 : 1)),
    slid: [foot(0), foot(1), foot(0), foot(1)],
    shoe: (x2, up) => {
      const high2 = Math.round(3 * has);
      if (high2 === 0) return;
      const toe = faces > 0 ? x2 : x2 - 1;
      if (high2 === 3) r(x2, 45 - up, 2, 1, PAPER);
      r(x2, 48 - Math.min(2, high2) - up, 2, 2, GRAY);
      r(toe, 47, 3, 1, INK);
      if (high2 === 3) r(faces > 0 ? x2 + 2 : x2 - 1, 46, 1, 1, PALE);
    }
  };
  const high = 30 * Math.max(0, 1 - (t - 1) / 10, (t - 96) / 10);
  const gone = Math.acos(2 * paint.into - 1) / Math.PI;
  const isBehind = gone > 0 && high <= 10;
  const wear = () => {
    if (dressed.hat !== void 0 || high >= 30) return;
    const over = (dx + lean) * paint.into;
    fedora(12 + (paint.isCoarse ? over : Math.round(over)), 28 + Math.round(squash2 * paint.into - high + (isBehind ? high + 9 : high - 30) * gone));
  };
  if (isBehind) wear();
  const spin = isOff && free > 0 && p >= GLIDES ? (p - GLIDES) / (1 - GLIDES) : 0;
  if (spin > 0) turning((spin < 0.5 ? spin * 48 : (spin - 1) * 48) * faces * paint.into, it);
  else him(it);
  if (!isBehind) wear();
  const wide = Math.round(4 * has);
  if (wide === 0) return;
  if (paint.isCoarse) return dotted(paint.arms[1][0] + 1, paint.arms[1][1], ["ww"], { w: PAPER });
  const { into: into2 } = paint;
  const x = 41 - wide + Math.round((dx + lean) * into2);
  const y = 36 - Math.round(right * into2) + Math.round(squash2 * into2);
  edge(x, y - 1, wide, 5);
  r(x, y - 1, wide, 5, PAPER);
  if (wide < 4) return;
  const glint = Math.floor(t / 2);
  r(x + pick([0, 2, 1, 3], glint), y + pick([0, 2, 3, 1], glint), 1, 1, BLUE);
  r(x + pick([3, 1, 2, 0], glint), y + pick([2, 0, 1, 3], glint), 1, 1, GOLD);
  if (into2 === 1 && (isIn(t, 8, 11) || isIn(t, 92, 96))) twinkle(x + 3, y - 3, isIn(t, 9, 10) || isIn(t, 93, 95));
};
var [TRIPS, LANDS2, GETS_UP, GOES_HOME] = [23, 32, 43, 80];
var tripsFrom = (free) => free > 0 ? 2 : 15;
var tripAt = (t, free) => {
  const from = tripsFrom(free);
  const far = free > 0 ? Math.min(70, 1 + free) : 4;
  const lurch = (free > 0 ? 8 : 5) * (1 - (1 - Math.max(0, Math.min(1, (t - TRIPS) / 7))) ** 2);
  const walked = 1 - (1 - Math.min(1, Math.max(0, t - from) / (TRIPS - from))) ** 1.2;
  return -(far * walked + lurch) * (1 - ease(t, GOES_HOME, 107));
};
var flatAt = (t) => {
  const fall = Math.max(0, Math.min(1, (t - LANDS2 + 4) / 4)) ** 2;
  const bounce = isIn(t, LANDS2, LANDS2 + 3) ? 0.2 * Math.sin((t - LANDS2) / 3 * Math.PI) : 0;
  return (fall - bounce) * (1 - ease(t, GETS_UP, GETS_UP + 7));
};
var trip = (t, there2) => {
  const free = roomFor(there2);
  const dx = tripAt(t, free);
  const isStumbling = isIn(t, TRIPS, LANDS2 - 2);
  const over = ease(t, TRIPS - 1, TRIPS + 3) - ease(t, LANDS2 - 3, LANDS2);
  const flail = isStumbling ? 3 * wave(t, 2.5) * over : 0;
  const ex = isIn(t, 1, TRIPS) ? -3 : isIn(t, 54, 60) ? -3 : isIn(t, 61, 67) ? 3 : isIn(t, 69, 75) ? 3 : isIn(t, GOES_HOME - 1, 107) ? 3 : 0;
  if (t >= GOES_HOME) {
    ;
    [80, 91].forEach((from, i) => {
      const u = t - from;
      if (u > 0 && u < 14 && paint.into > 0.5) note(41 + dx * paint.into + i * 2 + wave(u, 9), 29 - u * 0.7, u > 1.5 && u < 12.5 && paint.into === 1);
    });
  }
  const gone = Math.min((t - (hasNote() ? TRIPS : LANDS2 - 2)) / FALLS, 1 - ease(t, GETS_UP + 2, GETS_UP + 7));
  lettingGo(gone * paint.into, 10 + dx * paint.into, () => him({
    dx,
    ex,
    ey: isStumbling ? paint.isCoarse ? 0 : 2 : isIn(t, 69, 75) ? 3 : isIn(t, 81, 105) ? -1 : 0,
    // He lies there for a moment before he opens his eyes.
    look: isIn(t, LANDS2 - 1, GETS_UP - 4) || isIn(t, 60, 61) || isIn(t, 67, 69) ? "shut" : isIn(t, 75, 79) ? "happy" : "open",
    lean: -3 * over,
    squash: 4 * over - 2 * during(t, 49, 55, 2),
    left: 9 * over + flail,
    right: 9 * over - flail,
    slid: [0, 0, 0, isStumbling ? -1 : 0],
    feet: isStumbling ? [0, 0, 3 - Math.floor(t) % 2 * 2, 3] : walking(t, isIn(t, tripsFrom(free), TRIPS) || isIn(t, 81, 106)),
    flat: flatAt(t)
  }));
  if (isIn(t, LANDS2, LANDS2 + 6) && paint.into === 1) {
    const u = (t - LANDS2) / 6;
    const size = u > 0.6 ? 1 : 2;
    [[-1, 5, 3], [-1, 9, 7], [1, 5, 4], [1, 9, 8]].forEach(([side, out, up]) => r(24 + dx + side * (19 + out * u * 0.4) - (side < 0 ? size : 0), 45 - up * Math.sin(u * 2.4), size, size, LINE));
  }
};
var IDLES = [
  { id: "around", name: "Looks around", lasts: 36, still: 8, draw: (t) => him({ ex: isIn(t, 3, 13) ? -3 : isIn(t, 17, 30) ? 3 : 0, look: isIn(t, 14, 16) ? "shut" : "open" }) },
  { id: "box", name: "Looks at the message box", lasts: 30, draw: (t) => him({ ey: 3 * during(t, 2, 26), look: isIn(t, 13, 15) ? "shut" : "open" }) },
  {
    id: "yawn",
    name: "Yawns",
    isInApp: true,
    lasts: 34,
    draw: (t) => {
      const open = during(t, 4, 26, 7);
      him({ look: open > 0.25 ? "shut" : "open", squash: -1.6 * open, left: 2 * open, right: 2 * open, mouth: [Math.round(open * paint.into * 5), 37 - open * 1.5] });
    }
  },
  {
    id: "stretch",
    name: "Stretches",
    isInApp: true,
    lasts: 36,
    draw: (t) => {
      const up = during(t, 3, 30, 8);
      him({ look: up > 0.4 ? "shut" : "open", squash: -2.6 * up, left: 9 * up, right: 9 * up, lean: isIn(t, 13, 21) ? wave(t - 13, 8) : 0 });
    }
  },
  { id: "tap", name: "Taps his foot", lasts: 40, still: 18, draw: (t) => him({ feet: [0, 0, 0, isIn(t, 4, 36) && Math.floor(t / 2) % 2 === 1 ? 2 : 0], ex: isIn(t, 12, 28) ? 2 : 0 }) },
  { id: "sway", name: "Sways", isInApp: true, lasts: 48, still: 18, draw: (t) => him({ lean: 2 * wave(t, 24), look: isIn(t, 6, 42) ? "shut" : "open" }) },
  {
    id: "hum",
    name: "Hums a tune",
    isInApp: true,
    lasts: 56,
    still: 24,
    draw: (t) => {
      him({ look: isIn(t, 5, 50) ? "shut" : "open", squash: isIn(t, 4, 50) ? Math.max(0, wave(t, 6)) : 0 });
      [6, 20, 34].forEach((from, i) => {
        const u = t - from;
        if (u > 0 && u < 20 && paint.into > 0.5) note(41 + i * 3 + wave(u, 12), 30 - u * 0.65, u > 1.5 && u < 18.5 && paint.into === 1);
      });
    }
  },
  { id: "wave", name: "Waves", lasts: 30, still: 16, draw: (t) => him({ look: isIn(t, 4, 26) ? "happy" : "open", right: 7 * during(t, 2, 27) + (isIn(t, 6, 23) ? 2 * wave(t, 5) : 0) }) },
  {
    id: "coffee",
    name: "Has a coffee",
    lasts: 80,
    draw: (t) => {
      const has = during(t, 0, 78, 5);
      const sip = during(t, 18, 34, 6) + during(t, 50, 64, 6);
      him({ look: sip > 0.7 ? "shut" : "open", right: sip - has });
      const x = HELD - sip * SIPS_BY;
      const y = 48 - has * 13 - sip;
      thing(() => {
        mug(x, y, t);
      });
    }
  },
  {
    id: "book",
    name: "Reads a little book",
    lasts: 100,
    draw: (t) => {
      const y = 49 - 9 * during(t, 0, 98, 6);
      lettingGo(during(t, 0, 98, 6) * paint.into, BESIDE_HIM, () => him({ ey: isIn(t, 2, 96) && !paint.isCoarse ? 1 : 0, ex: isIn(t, 2, 96) ? Math.round(wave(t, 26) * 2) : 0 }));
      if (paint.isCoarse) {
        return thing(() => {
          dotted(12, y, ["hhbbbssbbbhh", "..bbbssbbb.."], { b: BLUE, s: SPINE, h: HAND });
          [34, 68].forEach((from) => {
            const u = (t - from) / 6;
            if (u > 0 && u < 1) dotted(24 - 4 * Math.min(1, 1.4 * u), y - STEP, ["pp"], { p: PALE });
          });
        });
      }
      thing(() => {
        r(15, y - 1, 18, 9, RED);
        r(16, y - 1, 7.6, 8, PAPER);
        r(25, y - 1, 8, 8, PAPER);
        times(3, (i) => {
          r(17, y + 1 + i * 2, 5, 1, LINE);
          r(26, y + 1 + i * 2, pick([5, 4, 5], i), 1, LINE);
        });
        [34, 68].forEach((from) => {
          const u = ease(t, from, from + 7);
          if (u > 0 && u < 1) r(24 + Math.min(0, 8 - u * 16), y - 2, Math.abs(8 - u * 16), 9, PALE);
        });
        hand(12, y + 2);
        hand(32, y + 2);
      });
    }
  },
  {
    id: "butterfly",
    name: "Meets a butterfly",
    lasts: 100,
    draw: (t) => {
      const come = ease(t, 0, 34);
      const go = ease(t, 66, 98);
      const flutter = 2 * (1 - during(t, 30, 70));
      const tall = landsOn(9, 14);
      const x = 66 - come * 43 - go * 26 + wave(t, 13) * flutter;
      const y = -7 + come * (31 - tall) - go * (33 - tall) + wave(t, 9) * flutter;
      const isResting = come >= 1 && go <= 0 && paint.into === 1;
      him({ ex: isIn(t, 1, 97) && x > 34 ? 3 : 0, ey: isIn(t, 1, 97) ? -2 : 0, look: isIn(t, 46, 60) ? "happy" : "open" });
      const wing = Math.floor((t + 9 * (1 - paint.into)) / (isResting ? 6 : 1.5)) % 2 === 0 ? 2 : 1;
      if (paint.isCoarse) {
        const isThere2 = come > 0.97 && go < 0.03;
        return thing(() => isThere2 ? dotted(20, 20 - tall, [wing === 2 ? "b..b" : ".bb.", "bbbb"], { b: BLUE }) : dotted(x - 4, y, wing === 2 ? ["bb.bb", ".b.b."] : [".b.b.", "bb.bb"], { b: BLUE }), -30);
      }
      thing(() => {
        r(x - wing, y, wing, 3, BLUE);
        r(x + 1, y, wing, 3, BLUE);
        r(x, y, 1, 4, PALE);
      }, -30);
    }
  },
  {
    id: "sit",
    name: "Sits down for a bit",
    lasts: 96,
    draw: (t) => {
      const down = Math.round(4 * during(t, 2, 92, 7) * paint.into);
      if (down === 0) return him();
      legs(12, 44);
      stub(8, 35 + down);
      stub(35, 35 + down, true);
      body(12, Math.min(31, 28 + down), down === 4 ? 17 : 16);
      if (down === 4) {
        r(14, 46, 5, 2, HAND);
        r(29, 46, 5, 2, HAND);
      }
      eyes(16 + (isIn(t, 30, 50) ? -2 : isIn(t, 58, 74) ? 2 : 0) * paint.into, Math.min(35, 32 + down), "open", 14);
    }
  },
  {
    id: "stroll",
    name: "Goes for a little stroll",
    lasts: 84,
    still: 16,
    draw: (t) => {
      const way = hasNote() ? -1 : 1;
      const dx = way * (-12 * ease(t, 2, 28) + 12 * ease(t, 48, 74));
      const isWalking = isIn(t, 3, 27) || isIn(t, 49, 73);
      const step2 = paint.into < 1 && dx !== 0 ? Math.floor(paint.into * 8) % 2 : isWalking ? Math.floor(t / 2) % 2 : -1;
      const up = (side) => step2 === side ? 2 : 0;
      him({ dx, ex: way * (isIn(t, 1, 30) ? -3 : isIn(t, 46, 75) ? 3 : 0), feet: [up(0), up(1), up(0), up(1)] });
    }
  },
  {
    id: "sneeze",
    name: "Sneezes",
    isInApp: true,
    lasts: 40,
    still: 21,
    draw: (t) => {
      const breath = ease(t, 3, 17) - ease(t, 17.5, 18.5);
      const burst = ease(t, 17.5, 18.5) - ease(t, 19, 23);
      him({ look: isIn(t, 7, 23) || isIn(t, 28, 30) ? "shut" : "open", squash: -1.6 * breath + 3 * burst, lean: -2 * breath + 2 * burst });
      if (isIn(t, 18, 27) && paint.into > 0.5 && dressed.isSealed !== true) times(4, (i) => r(40 + (t - 18) * (1 + i * 0.35), 36 + (i - 1.5) * (t - 17) * 0.4, 1, 1, PALE));
    }
  },
  {
    id: "balance",
    name: "Balances on one side",
    isInApp: true,
    lasts: 56,
    draw: (t) => {
      const up = during(t, 3, 52, 6);
      him({ feet: [3 * up, 3 * up, 0, 0], lean: 2 * up + during(t, 9, 46) * wave(t - 11, 11), left: 3 * up + up * wave(t, 11), right: 3 * up - up * wave(t, 11), ey: up > 0.5 ? 1 : 0 });
    }
  },
  {
    id: "ball",
    name: "Bounces a ball",
    lasts: 72,
    still: 39,
    draw: (t) => {
      const p = t % 9 / 9;
      const has = during(t, 0, 72, 4);
      const y = 45 - 13 * 4 * p * (1 - p) * has;
      const isAt = isIn(t, 1, 71);
      him({ ex: isAt ? 3 : 0, ey: isAt && y > 38 ? 2 : 0, right: (isIn(p, 0.3, 0.7) ? 1 : -2) * has });
      if (paint.isCoarse) return thing(() => dotted(44 + 14 * (1 - has), 36 - (45 - y) * 1.25 + 14 * (1 - during(t, 0, 72, 2)), [".rrrr.", "rrkrrr", ".rrrr."], { r: RED, k: PINK }));
      thing(() => {
        const at2 = 3.5 * (1 - during(t, 0, 72, 2));
        r(42 + 14 * (1 - has), y + at2, 3, 3, RED);
        r(42 + 14 * (1 - has), y + at2, 1, 1, PINK);
      });
    }
  },
  {
    id: "sprout",
    name: "Watches a sprout grow",
    lasts: 110,
    still: 75,
    draw: (t) => {
      const tall = Math.round(9 * ease(t, 6, 60) * (1 - ease(t, 98, 109)) * paint.into);
      const isAt = isIn(t, 2, 108);
      const isGlad = isIn(t, 66, 90);
      him({ ex: isGlad ? 2 : isAt ? 3 : 0, ey: isIn(t, 10, 60) ? 2 : isAt ? 1 : 0, look: isGlad ? "happy" : "open" });
      if (paint.isCoarse) {
        const grown = GROWS[Math.min(GROWS.length, Math.ceil(tall * GROWS.length / 9)) - 1];
        return grown && dotted(48, 48 - STEP * grown.length, grown, { g: GREEN, y: GOLD });
      }
      r(46, 48 - tall, 1, tall, GREEN);
      if (tall > 3) r(47, 48 - tall + 2, 2, 1, GREEN);
      if (tall > 5) r(44, 48 - tall + 4, 2, 1, GREEN);
      if (tall > 7) {
        r(45, 47 - tall, 3, 3, GOLD);
        r(46, 48 - tall, 1, 1, HAND);
      }
    }
  },
  {
    id: "music",
    name: "Listens to music",
    lasts: 84,
    draw: (t) => {
      if (paint.isCoarse) return listens(t);
      const on = during(t, 0, 83, 8) * paint.into;
      const nod = isIn(t, 9, 74) ? Math.max(0, wave(t - 9, 7)) * 1.4 : 0;
      const y = 27 + Math.round(nod * paint.into) + 23 * (1 - on);
      const headphones2 = () => {
        r(12, y - 1, 24, 2, GRAY);
        r(10, y, 2, 4, GRAY);
        r(36, y, 2, 4, GRAY);
        r(9, y + 3, 4, 6, PALE);
        r(35, y + 3, 4, 6, PALE);
      };
      const { hat: hat3 } = dressed;
      const has = hat3?.isOnEars !== true;
      if (has && on < 1) headphones2();
      him({ look: isIn(t, 7, 77) ? "shut" : "open", squash: nod, feet: [0, 0, 0, nod > 0.7 ? 1 : 0] });
      if (!has || on < 1) return;
      headphones2();
      hat3?.draw(hat3.x, hat3.y);
      dressed.over?.();
    }
  },
  {
    id: "leaf",
    name: "Catches a leaf on his head",
    lasts: 84,
    draw: (t) => {
      const fall = Math.min(1, t / 36);
      const slip2 = Math.max(ease(t, 58, 72), 1 - paint.into);
      const isDown = fall >= 1;
      const tall = landsOn(11, 15);
      const side = dressed.hat === void 0 ? 1 : -1;
      him({ ey: isIn(t, 1, 34) ? -2 : 0, ex: t < 34 ? Math.round(wave(t, 18) * 2) : isIn(t, 58, 80) ? 3 * side : 0, lean: isIn(t, 52, 60) ? wave(t, 4) : 0, look: isIn(t, 37, 40) ? "shut" : "open" });
      const x = 23 + slip2 * (side > 0 ? 18 : -20) + (isDown ? 0 : wave(t, 18) * 6 * (1 - slip2));
      if (paint.isCoarse) {
        const [along4, down] = [Math.min(1, slip2 / 0.4), Math.max(0, (slip2 - 0.4) / 0.6)];
        const leaf = isDown && along4 < 1 ? ["..gg", "gggg"] : wave(t, 18) > 0 || slip2 > 0.7 ? [".gg", "gg."] : ["gg.", ".gg"];
        const lies2 = 20 - tall;
        return dotted(isDown ? STEP * Math.round(5 + 6 * along4) : x - 3, isDown ? lies2 + (40 - lies2) * down ** 2 + 12 * ease(t, 76, 83) : -8 + fall * (lies2 + 8), leaf, { g: GREEN });
      }
      const high = -3 + fall * (29 - tall);
      const y = high + slip2 * slip2 * (46 - high) + 4 * Math.max(ease(t, 74, 82), ease(slip2, 0.9, 1) * (paint.into < 1 ? 1 : 0));
      r(x, y, 4, 2, GOLD);
      r(x + 1, y - 1, 2, 1, GOLD);
    }
  },
  {
    id: "peek",
    name: "Hides, then peeks",
    lasts: 60,
    still: 36,
    draw: (t) => {
      const tall = dressed.hat?.tall ?? 0;
      const seen = paint.isCoarse ? 13 : 9;
      const under = ((19 + tall) * during(t, 2, 56, 6) - (seen + tall) * during(t, 14, 46, 6)) * paint.into;
      paint.drop += under;
      him({ ex: isIn(t, 18, 28) ? -3 : isIn(t, 31, 42) ? 3 : 0, look: isIn(t, 28, 31) ? "shut" : "open" });
      paint.drop -= under;
    }
  },
  {
    id: "scratch",
    name: "Scratches his head",
    lasts: 36,
    draw: (t) => him({ right: 9 * during(t, 2, 32) + (isIn(t, 7, 27) ? paint.isCoarse ? 2 * Math.sign(wave(t, 6)) - 2 : 1.5 * wave(t, 3) : 0), ex: isIn(t, 5, 28) ? 2 : 0, ey: isIn(t, 5, 28) ? -2 : 0 })
  },
  {
    id: "turn",
    name: "Turns round",
    lasts: 60,
    draw: (t) => {
      const back = paint.isCoarse ? 22 : 46;
      const slide = (t < 8 ? ease(t, 2, 8) * 7 : t > back ? -7 * (1 - ease(t, back, back + 7)) : 24) * paint.into;
      turning(slide, { lean: isIn(t, 14, 40) ? wave(t, 13) : 0 });
    }
  },
  {
    id: "bubble",
    name: "Blows a bubble",
    isInApp: true,
    lasts: 60,
    still: 40,
    draw: (t) => {
      const size = Math.round((1 + 8 * ease(t, 8, 40)) * paint.into);
      const isPopped = t >= 42;
      const mouth = dressed.mouth === void 0 ? 40 : 26 + dressed.mouth;
      him({ ey: isIn(t, 14, 42) ? 1 : 0, look: isIn(t, 42, 46) || isIn(t, 50, 52) ? "shut" : "open" });
      if (dressed.isSealed === true) return;
      if (isIn(t, 7, 42)) {
        r(24 - size / 2, mouth - size / 2, size, size, PINK);
        if (size > 4) r(24 - size / 2 + 1, mouth - size / 2 + 1, 1, 1, PAPER);
      } else if (isPopped && t < 47) times(4, (i) => r(23 + pick([-1, 1, -1, 1], i) * (t - 38), mouth - 1 + pick([-1, -1, 1, 1], i) * (t - 39) * 0.7, 1, 1, PINK));
    }
  },
  {
    id: "sweep",
    name: "Sweeps up",
    lasts: 80,
    draw: (t) => {
      const has = during(t, 0, 78, 6);
      const sweep2 = isIn(t, 10, 70) ? wave(t, 10) * 3 : 0;
      const y = 48 - 21 * has;
      const isAt = isIn(t, 2, 76);
      him({ ex: isAt ? 3 : 0, ey: isAt ? 2 : 0, right: has });
      if (paint.isCoarse) thing(() => {
        const stick2 = 2 * Math.round(23 + sweep2 / 2);
        dotted(stick2 - 2, y - 3, [".s.", ".s.", ".s.", ".s.", "yyy", "yyy"], { s: STICK, y: GOLD });
        r(40, y + 9, stick2 - 40, 4, HAND);
      });
      else thing(() => {
        r(42 + sweep2 * 0.4, y, 1, 16, HAND);
        r(40 + sweep2, y + 16, 6, 2, GRAY);
        r(39 + sweep2, y + 18, 8, 3, GOLD);
        hand(39 + sweep2 * 0.3, y + 8);
      });
      if (isIn(t, 10, 66) && paint.into > 0.5) times(3, (i) => r(50 + i * 3 + (t + i * 5) % 10 * 0.6, 46 - (t + i * 3) % 10 * 0.3, 1, 1, LINE));
    }
  },
  { id: "moonwalk", name: "Moonwalks", lasts: 110, still: 94, draw: moonwalk, at: moonwalkAt },
  { id: "trip", name: "Trips over nothing", lasts: 110, still: 34, draw: trip, at: tripAt },
  {
    id: "shiver",
    name: "Shivers",
    isInApp: true,
    lasts: 44,
    still: 16,
    draw: (t) => {
      const cold = during(t, 3, 40, 5);
      him({ lean: 1.5 * wave(t, 2.5) * cold, squash: 1.6 * cold, left: 3 * cold, right: 3 * cold, look: isIn(t, 6, 36) ? "shut" : "open" });
    }
  }
];
var IDLE = { id: "idle", title: "Waiting for you", when: "Now and then, while there is nothing to do", mayBeNone: true, without: "He just stands there.", turns: IDLES };

// ../busy-clawd/hooks/repertoire.ts
var fits = (isInTerminal = false) => ({ isInApp }) => !isInTerminal || isInApp !== true;
var keyOf = (kind, turn) => `${kind.id}/${turn.id}`;
var restOf = (kind) => `${kind.id}/*`;
var comes = (turn) => turn.isExtra !== true;
var isOnElse = (kind, turn, chosen) => chosen[restOf(kind)] ?? comes(turn);
var isTicked = (kind, turn, chosen) => chosen[keyOf(kind, turn)] ?? isOnElse(kind, turn, chosen);
var firstOf = (turns) => turns.find(comes) ?? turns[0];
var tickedOf = (kind, chosen) => {
  const ticked = kind.turns.filter((turn) => turn.isGone !== true && isTicked(kind, turn, chosen));
  return ticked.length > 0 || kind.mayBeNone === true ? ticked : kind.turns.filter((turn) => turn === firstOf(kind.turns));
};
var asItCame = (kind, chosen) => Object.fromEntries(Object.entries(chosen).filter(([key]) => !key.startsWith(`${kind.id}/`)));
var tick = (kind, turn, chosen) => {
  const isOn2 = !isTicked(kind, turn, chosen);
  if (!isOn2 && kind.mayBeNone !== true && tickedOf(kind, chosen).length === 1) return chosen;
  const { [keyOf(kind, turn)]: _, ...others } = chosen;
  const next = isOn2 === isOnElse(kind, turn, chosen) ? others : { ...others, [keyOf(kind, turn)]: isOn2 };
  return kind.turns.every((one2) => isTicked(kind, one2, next) === comes(one2)) ? asItCame(kind, next) : next;
};
var tickNone = (kind, chosen) => kind.mayBeNone === true ? { ...asItCame(kind, chosen), [restOf(kind)]: false } : chosen;
var pick2 = (kind, chosen, last2, can = () => true, random = Math.random) => {
  const able = kind.turns.filter((turn) => turn.isGone !== true && can(turn));
  const ticked = able.filter((turn) => isTicked(kind, turn, chosen));
  if (ticked.length === 0) return kind.mayBeNone === true ? void 0 : firstOf(able);
  const others = ticked.filter(({ id }) => id !== last2);
  const from = others.length > 0 ? others : ticked;
  if (from.length === 1) return from[0];
  const alike = (list3, share) => list3.filter((one2) => (one2.share ?? 1) === share).length;
  const chances = from.map(({ share = 1 }) => share * alike(ticked, share) / alike(from, share));
  let at2 = random() * chances.reduce((sum, chance) => sum + chance, 0);
  return from.find((_, i) => (at2 -= chances[i] ?? 0) < 0) ?? from[from.length - 1];
};
var pickPlace = (kind, ...rest) => {
  const turn = pick2(kind, ...rest);
  return turn && kind.turns.indexOf(turn);
};
var addOwn = (kind, own, isMade, isKept = false) => {
  const turns = kind.turns;
  const from = turns.findIndex(({ id }) => isMade(id));
  const before = from === -1 ? [] : turns.splice(from);
  const kept = isKept ? before.map((one2) => own.find(({ id }) => id === one2.id) ?? { ...one2, isGone: true }) : [];
  turns.push(...kept, ...own.filter(({ id }) => !kept.some((one2) => one2.id === id)));
};

// ../busy-clawd/hooks/caps.ts
var INKS = { r: "#C8323C", w: "#D8DED8", o: "#F2BD4B", v: "#8A5FD0", k: "#5A5D70" };
var isCap = (color) => color !== void 0 && /[A-F]/.test(color);
var inCapitals = (color) => /[a-f]/i.test(color) ? color.toUpperCase() : `${color.slice(0, -1)}A`;
var ACROSS = 2;
var his = (letter2) => INKS[letter2] ?? "";
var spelled = (head, rows, inkOf2) => {
  const pieces = rows.flatMap((row, j) => [...row.matchAll(/([^.])\1*/g)].map(({ 0: run, index }) => [head / 2 - row.length + index * ACROSS, (j - rows.length) * STEP, run.length * ACROSS, inkOf2(run.charAt(0))]));
  return (x, y) => pieces.forEach(([left, top, wide, ink2]) => put(x + left, y + top, wide, STEP, ink2));
};
var without = ([x, y, w, h, color], [left, top, right, low]) => {
  if (x >= right || x + w <= left || y >= low || y + h <= top) return [[x, y, w, h, color]];
  if (color.length > 7) return [];
  const [from, to] = [Math.max(y, top), Math.min(y + h, low)];
  const all2 = [[x, y, w, from - y, color], [x, to, w, y + h - to, color], [x, from, left - x, to - from, color], [right, from, x + w - right, to - from, color]];
  return all2.filter(([, , wide, high]) => wide > 0 && high > 0);
};
var pictured = (draw) => {
  const { length } = paint.parts;
  draw();
  paint.parts.forEach((part, i) => {
    if (i >= length && isCap(part[4])) paint.parts[i] = [part[0], part[1], part[2], part[3], part[4].toLowerCase()];
  });
};
var [LONGEST, LITTLE] = [24, 144];
var makingWay = (parts) => {
  const worn2 = parts.filter(([, , , , color]) => isCap(color));
  if (worn2.length === 0) return [...parts];
  const space = worn2.map(([x, y, w, h]) => [x - ACROSS, y, x + w + ACROSS, y + h]);
  const isPassing = ([, , w, h, color]) => Math.max(w, h) <= LONGEST && w * h <= LITTLE && color !== CLAY && (color !== HAND || w !== h);
  return [...parts.filter(([, , , , color]) => !isCap(color)).flatMap((part) => isPassing(part) ? space.reduce((left, one2) => left.flatMap((piece) => without(piece, one2)), [part]) : [part]), ...worn2];
};
var cap = (name, rows, minis, inkOf2 = his) => ({
  name,
  tall: rows.length * STEP,
  his: rows,
  draw: spelled(24, rows, inkOf2),
  ...minis !== void 0 && { minis, onMini: spelled(12, minis, inkOf2) }
});
var CAPS = {
  santa: cap(
    "Santa hat",
    [
      ".........rrww.",
      //
      ".......rrrrrr.",
      ".......wwwwwww"
    ],
    [
      "..rrww",
      //
      "wwwwww"
    ]
  ),
  wizard: cap(
    "Wizard’s hat",
    [
      "........vv......",
      //
      "......vvvv......",
      "....oooooooo....",
      "vvvvvvvvvvvvvvvv"
    ],
    [
      "..vv..",
      //
      "..oo..",
      "vvvvvv"
    ]
  ),
  top: cap(
    "Top hat",
    [
      "....kkkkkkkk....",
      //
      "....kkkkkkkk....",
      "....rrrrrrrr....",
      "kkkkkkkkkkkkkkkk"
    ],
    [
      "..kk..",
      //
      "..rr..",
      "kkkkkk"
    ]
  ),
  crown: cap(
    "Crown",
    [
      "..oo.oo.oo..",
      //
      "..oooooooo.."
    ],
    [
      "o.oo.o",
      //
      "oooooo"
    ]
  )
};

// ../busy-clawd/hooks/costumes.ts
var INKS2 = {
  r: RED,
  R: "#9c2430",
  a: "#f58a2c",
  A: "#d96a1c",
  o: GOLD,
  O: "#d9982b",
  Y: "#f9d74c",
  h: "#efd291",
  t: "#cfa468",
  T: "#8f5d3b",
  d: "#6b4430",
  g: GREEN,
  G: "#62b96c",
  m: MINT,
  q: "#2f9c9c",
  b: BLUE,
  u: "#3f70b8",
  n: "#3f4c6b",
  N: "#56658a",
  v: "#8763c4",
  V: "#6a48a3",
  c: "#ee8fb4",
  C: "#c9527f",
  k: "#4d5162",
  K: "#6d7286",
  i: INK,
  w: PAPER,
  W: PAPER,
  p: PALE,
  l: LINE,
  y: GRAY,
  L: "#c3dc35",
  e: "#e8505a",
  f: "#45b4e0",
  x: CLAY
};
var ink = (letter2) => INKS2[letter2] ?? INK;
var inkOf = (letter2, colors = {}) => Object.hasOwn(colors, letter2) ? colors[letter2] : Object.hasOwn(INKS2, letter2) ? INKS2[letter2] : void 0;
var picture = (...rows) => pictureIn(rows, ink);
var piecesIn = (rows) => {
  const pieces = [];
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const [{ length: w }, letter2 = "i"] = run;
      const above = pieces.find((one2) => one2.x === run.index && one2.w === w && one2.letter === letter2 && one2.y + one2.h === y);
      if (above === void 0) pieces.push({ x: run.index, y, w, h: 1, letter: letter2 });
      else above.h += 1;
    }
  });
  return pieces;
};
var pictureIn = (rows, ink2) => {
  const pieces = piecesIn(rows);
  return (left, top) => {
    const x = Math.round(left);
    const y = Math.round(top);
    pieces.forEach((one2) => one2.letter === "w" && ink2("w") === PAPER && edge(x + one2.x, y + one2.y, one2.w, one2.h));
    pieces.forEach((one2) => put(x + one2.x, y + one2.y, one2.w, one2.h, ink2(one2.letter)));
  };
};
var small = (rows, color = ink) => {
  const draw = pictureIn(rows, color);
  return (x, y) => draw(x + Math.floor((10 - (rows[0]?.length ?? 0)) / 2), y + Math.floor((7 - rows.length) / 2));
};
var isRows = (back) => Array.isArray(back);
var hat = (name, left, low, rows, icon, { back, ...fit } = {}) => {
  const front = picture(...rows);
  const behind2 = back === void 0 ? front : picture(...isRows(back) ? back : rows.map((row) => [...row].map((letter2) => back[letter2] ?? letter2).join("")));
  return {
    name,
    icon: small(icon),
    ...fit,
    draw: (x, y, away) => within(
      x - 20,
      -100,
      x + 44,
      y + 1 + Math.round((low - 1) * Math.max(0, 1 - away * 3)),
      () => (isBack() ? behind2 : front)(x + left, y + low - rows.length + Math.round(rows.length * away))
    )
  };
};
var nightcapOn = (x, y) => {
  if (paint.isCoarse) {
    r(x + 2, y - 10, 12, 2, BLUE);
    r(x, y - 8, 18, 2, BLUE);
    r(x - 2, y - 6, 24, 4, BLUE);
    r(x - 4, y - 6, 4, 8, BLUE);
    r(x - 6, y + 2, 4, 4, PAPER);
    return r(x - 2, y - 2, 28, 6, PAPER);
  }
  r(x, y - 5, 22, 3, BLUE);
  r(x - 1, y - 8, 19, 3, BLUE);
  r(x + 1, y - 10, 12, 2, BLUE);
  r(x - 4, y - 6, 4, 7, BLUE);
  edge(x - 6, Math.round(y) + 1, 5, 5);
  r(x - 6, y + 1, 5, 5, PAPER);
  r(x - 1, y - 2, 26, 3, PAPER);
};
var NUMBERS = [
  ".ooo. ..oo. oooo. oooo. oo.oo ooooo .ooo. ooooo .ooo. .ooo.",
  "oo.oo .ooo. ...oo ...oo oo.oo oo... oo... ...oo oo.oo oo.oo",
  "oo.oo ..oo. ...oo ...oo oo.oo oo... oo... ...oo oo.oo oo.oo",
  "OO.OO ..OO. .OOO. .OOO. OOOOO OOOO. OOOO. ..OO. .OOO. .OOOO",
  "OO.OO ..OO. OO... ...OO ...OO ...OO OO.OO ..OO. OO.OO ...OO",
  "OO.OO ..OO. OO... ...OO ...OO ...OO OO.OO .OO.. OO.OO ...OO",
  ".OOO. .OOOO OOOOO OOOO. ...OO OOOO. .OOO. .OO.. .OOO. .OOO."
];
var SMALL_NUMBERS = [
  ".OO. .OO. OOO. OOO. O..O OOOO .OO. OOOO .OO. .OO.",
  "O..O ..O. ...O ...O O..O O... O... ...O O..O O..O",
  "O..O ..O. .OO. .OO. OOOO OOO. OOO. ..O. .OO. .OOO",
  "O..O ..O. O... ...O ...O ...O O..O .O.. O..O ...O",
  ".OO. .OOO OOOO OOO. ...O OOO. .OO. .O.. .OO. .OO."
];
var spell = (numbers2, text) => {
  const wide = (numbers2[0] ?? "").indexOf(" ");
  return numbers2.map((row) => [...text].map((number) => row.slice(Number(number) * (wide + 1)).slice(0, wide)).join("."));
};
var yearFor = (now) => now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);
var yearBand = (year) => [...[...spell(NUMBERS, String(year)), "..k.....k.....k.....k..", "..k.....k.....k.....k.."].map((row) => `${row}.`), "k".repeat(24)];
var smallYearBand = (year) => [...spell(SMALL_NUMBERS, String(year).slice(-2)).map((row) => `..${row}...`), ".kkkkkkkkkkkk."];
var YEAR = yearFor(/* @__PURE__ */ new Date());
var HATS = {
  chef: hat(
    "Chef’s hat",
    4,
    1,
    [
      "....wwwwwwww....",
      "..wwwwwwwwwwww..",
      ".wwwwwwwwwwwwww.",
      ".wwwwwwwwwwwwww.",
      ".wwwwwwwwwwwwww.",
      "..wwwwwwwwwwww..",
      "...wwlwwwwlww...",
      "...wwlwwwwlww...",
      "...pppppppppp...",
      "...pppppppppp..."
    ],
    [".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", ".wwwwwwww.", "..wwwwww..", "..yyyyyy.."]
  ),
  hard: hat(
    "Hard hat",
    2,
    1,
    [
      ".......YYYYYY.......",
      "....YYYOYYYYOYYY....",
      "...YYYYOYYYYOYYYY...",
      "..YYYYYOYYYYOYYYYY..",
      "..YYYYYOYYYYOYYYYY..",
      "..YYYYYOYYYYOYYYYY..",
      "OOOOOOOOOOOOOOOOOOOO",
      "OOOOOOOOOOOOOOOOOOOO"
    ],
    ["...YYYY...", ".YYOYYOYY.", ".YYOYYOYY.", "YYYOYYOYYY", "OOOOOOOOOO"]
  ),
  cowboy: hat(
    "Cowboy hat",
    1,
    1,
    [
      "......TTT....TTT......",
      "......TTTTTTTTTT......",
      "......TTTTTTTTTT......",
      "......TTTTTTTTTT......",
      "TT....hhhhhhhhhh....TT",
      "TTT...TTTTTTTTTT...TTT",
      ".TTTTTTTTTTTTTTTTTTTT.",
      "...TTTTTTTTTTTTTTTT..."
    ],
    ["...TTTT...", "...TTTT...", "...hhhh...", "T..TTTT..T", "TTTTTTTTTT", ".TTTTTTTT."]
  ),
  wizard: hat(
    "Wizard’s hat",
    2,
    1,
    [
      "............vvvv....",
      "..........vvvv......",
      ".........vvvvv......",
      "........vvvvvvv.....",
      "........vvvvovv.....",
      ".......vvvvooovv....",
      ".......vvvvvovvv....",
      "......vvvvvvvvvvv...",
      "......ooooooooooo...",
      "vvvvvvvvvvvvvvvvvvvv",
      ".vvvvvvvvvvvvvvvvvv."
    ],
    ["......vv..", "....vvv...", "....vvvv..", "...vvovv..", "...vvvvvv.", "...oooooo.", "vvvvvvvvvv"]
  ),
  space: hat(
    "Space helmet",
    -3,
    10,
    [
      ".......wwwwwwwwwwwwwwww.......",
      ".....wwwwwwwwwwwwwwwwwwww.....",
      "....wwwwwwwwwwwwwwwwwwwwww....",
      "...wwwwwwwwwwwwwwwwwwwwwwww...",
      "..wwwwwwwwwwwwwwwwwwwwwwwwww..",
      "..wwwyyyyyyyyyyyyyyyyyyyywww..",
      "..wwy....................yww..",
      "..wwy....................yww..",
      "rrwwy....................ywwrr",
      "rrwwy....................ywwrr",
      "rrwwy....................ywwrr",
      "rrwwy....................ywwrr",
      "..wwy....................yww..",
      "..wwy....................yww..",
      "..wwwyyyyyyyyyyyyyyyyyyyywww.."
    ],
    [".wwwwwwww.", "wwwwwwwwww", "wwyyyyyyww", "wyxxxxxxyw", "wyxxxxxxyw", "wwyyyyyyww"],
    {
      view: [2, 22, 9, 1],
      isSealed: true,
      back: [
        ".......wwwwwwwwwwwwwwww.......",
        ".....wwwwwwwwwwwwwwwwwwww.....",
        "....wwwwwwwwwwwwwwwwwwwwww....",
        "...wwwwwwwwwwwwwwwwwwwwwwww...",
        ...Array(4).fill("..wwwwwwwwwwwwwwwwwwwwwwwwww.."),
        ...Array(4).fill("rrwwwwwwwwwwwwwwwwwwwwwwwwwwrr"),
        ...Array(3).fill("..wwwwwwwwwwwwwwwwwwwwwwwwww..")
      ]
    }
  ),
  crown: hat(
    "Crown",
    5,
    1,
    ["oo....oo....oo", "oo...oooo...oo", "ooo.oooooo.ooo", "oooooooooooooo", "oorroobboorroo", "oorroobboorroo", "OOOOOOOOOOOOOO"],
    ["o...oo...o", "oo.oooo.oo", "oooooooooo", "orrobborro", "oooooooooo", "OOOOOOOOOO"]
  ),
  graduate: hat(
    "Graduation cap",
    1,
    1,
    [
      ".........KKKK.........",
      ".....KKKKKKKKKKKK.....",
      ".KKKKKKKKKooooooooooK.",
      ".....KKKKKKKKKKKK..o..",
      "......kkkkkkkkkk...o..",
      "......kkkkkkkkkk..ooo.",
      "......kkkkkkkkkk..ooo.",
      "......kkkkkkkkkk..ooo."
    ],
    ["....KK....", ".KKKKKKKK.", "KKKKooooKo", ".KKKKKKKKo", "..kkkkkk.o", "..kkkkkk.o"]
  ),
  headband: hat(
    "Headband",
    0,
    7,
    [
      "..............................",
      "rrrrrrrrrrrrrrrrrrrrrrrr......",
      "rrrrrrrrrrrrrrrrrrrrrrrrRRR...",
      "........................RRRRR.",
      ".........................rrrRR",
      "..........................rrr.",
      "...........................rr."
    ],
    ["rrrrrrr...", "rrrrrrrRR.", ".......RRR", "........rr", ".........r"],
    { view: [0, 24, Infinity, 3] }
  ),
  antennae: hat(
    "Antennae",
    4,
    1,
    [
      "ooo..........ooo",
      "ooo..........ooo",
      "ooo..........ooo",
      "..k..........k..",
      "..kk........kk..",
      "...k........k...",
      "...kk......kk...",
      ".kkkkkkkkkkkkkk."
    ],
    ["oo......oo", "oo......oo", ".k......k.", ".kk....kk.", "..k....k..", "..kkkkkk.."]
  ),
  bow: hat(
    "Big bow",
    4,
    1,
    [
      "rrr..........rrr",
      "rrrrr......rrrrr",
      "rrrrrrRRRRrrrrrr",
      "rRRrrrRRRRrrrRRr",
      "rrrrrrRRRRrrrrrr",
      "rrrrr......rrrrr",
      "rrr..rr..rr..rrr",
      "....rrr..rrr...."
    ],
    ["rr......rr", "rrrr..rrrr", "rrrrRRrrrr", "rrrrRRrrrr", "rrrr..rrrr", "rr.r..r.rr"]
  ),
  top: hat(
    "Top hat",
    4,
    1,
    [
      "...kkkkkkkkkk...",
      "...kkkkkkkkkk...",
      "...kkkkkkkkkk...",
      "...kkkkkkkkkk...",
      "...kkkkkkkkkk...",
      "...rrrrrrrrrr...",
      "...rrrrrrrrrr...",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk"
    ],
    ["..kkkkkk..", "..kkkkkk..", "..kkkkkk..", "..rrrrrr..", "..kkkkkk..", "kkkkkkkkkk"]
  ),
  bowler: hat(
    "Bowler hat",
    3,
    1,
    [
      "......dddddd......",
      "....dddddddddd....",
      "...dddddddddddd...",
      "...dddddddddddd...",
      "...dddddddddddd...",
      "...TTTTTTTTTTTT...",
      "dd.dddddddddddd.dd",
      ".dddddddddddddddd."
    ],
    ["...dddd...", "..dddddd..", ".dddddddd.", ".TTTTTTTT.", "dddddddddd"]
  ),
  straw: hat(
    "Straw hat",
    -1,
    1,
    [
      "........hhhhhhhhhh........",
      ".......hhhhhhhhhhhh.......",
      ".......hhhhhhhhhhhh.......",
      ".......rrrrrrrrrrrr.......",
      ".......rrrrrrrrrrrr.......",
      "hhhhhhhhhhhhhhhhhhhhhhhhhh",
      ".tttttttttttttttttttttttt."
    ],
    ["...hhhh...", "..hhhhhh..", "..rrrrrr..", "hhhhhhhhhh", ".tttttttt."]
  ),
  frog: hat(
    "Frog hood",
    -1,
    10,
    [
      "..GGGGGG..........GGGGGG..",
      ".GGwwwwGG........GGwwwwGG.",
      ".GGwiiwGG........GGwiiwGG.",
      ".GGwiiwGG........GGwiiwGG.",
      ".GGGGGGGGGGGGGGGGGGGGGGGG.",
      "GGGGGGGGGGGGGGGGGGGGGGGGGG",
      "GGGGGGGGGGGGGGGGGGGGGGGGGG",
      ...Array(9).fill("GG......................GG")
    ],
    ["GGGG..GGGG", "GWWG..GWWG", "GWiG..GiWG", "GGGGGGGGGG", "GGGGGGGGGG", "GG......GG"],
    {
      view: [1, 23, Infinity],
      back: ["..GGGGGG..........GGGGGG..", ...Array(3).fill(".GGGGGGGG........GGGGGGGG."), ".GGGGGGGGGGGGGGGGGGGGGGGG.", ...Array(11).fill("GGGGGGGGGGGGGGGGGGGGGGGGGG")]
    }
  ),
  duck: hat(
    "Rubber duck",
    6,
    1,
    [
      "...YYYY.......",
      "..YYYYYY......",
      "..YiYYYY......",
      "aaYYYYYY......",
      "aaYYYYYY....Y.",
      "...YYYYYYYYYY.",
      "..YYYYYYYYYYY.",
      "..YYYOOOYYYYY.",
      "..YYYYYYYYYY..",
      "...YYYYYYYY..."
    ],
    ["..YYY.....", ".YiYY.....", "aaYYY...Y.", "..YYYYYYY.", ".YYYOOYYY.", ".YYYYYYYY.", "..YYYYYY.."]
  ),
  beret: hat(
    "Beret",
    2,
    1,
    [
      "........RR..........",
      "....rrrrrrrrrr......",
      "..rrrrrrrrrrrrrr....",
      "rrrrrrrrrrrrrrrrrr..",
      "rrrrrrrrrrrrrrrrrrr.",
      ".rrrrrrrrrrrrrrrrrr.",
      "....RRRRRRRRRRRRR..."
    ],
    ["....RR....", "..rrrrrr..", "rrrrrrrrr.", "rrrrrrrrrr", ".rrrrrrrrr", "..RRRRRR.."]
  ),
  pumpkin: hat(
    "Pumpkin",
    3,
    1,
    [
      ".........gg.......",
      "........gg........",
      "....aaaaaaaaaa....",
      "..aaaaaaaaaaaaaa..",
      ".aaakkaaaaaakkaaa.",
      ".aakkkkaaaakkkkaa.",
      ".aaaaaaaaaaaaaaaa.",
      ".aakakkakkakkakaa.",
      "..aakkkkkkkkkkaa..",
      "...aaaaaaaaaaaa..."
    ],
    [".....gg...", "..aaaaaa..", ".akkaakka.", "aaaaaaaaaa", "aakkkkkkaa", ".aaaaaaaa."],
    { back: { k: "a" } }
  ),
  antlers: hat(
    "Reindeer antlers",
    1,
    1,
    [
      ".TT...TT......TT...TT.",
      ".TT...TT......TT...TT.",
      ".TT..TTT......TTT..TT.",
      ".TTTTTT........TTTTTT.",
      "..TTTT..........TTTT..",
      "....TT..........TT....",
      "....TTT........TTT....",
      "...rrrrrrrrrrrrrrrr..."
    ],
    ["T..T..T..T", "TT.T..T.TT", ".TTT..TTT.", "..TT..TT..", "..T....T..", ".rrrrrrrr."]
  ),
  tree: hat(
    "Christmas tree",
    6,
    1,
    [
      ".....oo.....",
      "....oooo....",
      ".....gg.....",
      "....gggg....",
      "...grrggg...",
      "...grrggg...",
      "....gggg....",
      "..gggggoog..",
      "..rrgggoogg.",
      ".grrggggggg.",
      "gggggggggggg"
    ],
    ["....oo....", "....gg....", "...grgg...", "....gg....", "..ggggog..", "...gggg...", ".grgggggg."]
  ),
  beanie: hat(
    "Beanie",
    4,
    1,
    [
      ".......ww.......",
      "......wwww......",
      "......wwww......",
      "...mmmmmmmmmm...",
      "..mmmmmmmmmmmm..",
      ".mmmmmmmmmmmmmm.",
      ".mmmmmmmmmmmmmm.",
      "gggggggggggggggg",
      "gggggggggggggggg"
    ],
    ["....ww....", "....ww....", "..mmmmmm..", ".mmmmmmmm.", ".mmmmmmmm.", ".gggggggg."]
  ),
  cap: hat(
    "Cap",
    2,
    1,
    [
      "........uu..........",
      ".....uuuuuuuu.......",
      "...uuuuuuuuuuuu.....",
      "..uuuuuuuuuWWWWu....",
      "..uuuuuuuuuWWWWu....",
      "..uuuuuuuuuuuuuu....",
      "..uuuuuurrrrrrrrrrr.",
      ".........rrrrrrrrrrr"
    ],
    ["...uuuu...", ".uuuuuu...", "uuuuuuuu..", "uuuuuuuu..", "uuuurrrrrr"],
    { back: { W: "u" } }
  ),
  flower: hat(
    "Flower",
    13,
    1,
    ["..cc.cc..", ".ccccccc.", ".ccooocc.", "..coooc..", ".ccooocc.", ".ccccccc.", "GGcc.ccGG", ".GGG.GGG."],
    ["..cc.cc..", ".ccccccc.", ".ccooocc.", "..coooc..", ".ccooocc.", ".ccccccc.", "GGcc.ccGG"]
  ),
  sprout: hat(
    "Sprout",
    6,
    1,
    [".GGG....GGG.", "GGGGG..GGGGG", ".GGGGggGGGG.", "...GGggGG...", ".....gg.....", ".....gg.....", ".....gg....."],
    [".GG....GG.", "GGGG..GGGG", ".GGGggGGG.", "....gg....", "....gg....", "....gg...."]
  ),
  bulb: hat(
    "Bright idea",
    7,
    1,
    ["...YYYY...", ".YYYYYYYY.", ".YwYYYYYY.", "YYwYYYYYYY", "YYYOYYOYYY", ".YYYOOYYY.", "..YYOOYY..", "...yyyy...", "...llll...", "...yyyy..."],
    ["..YYYY..", ".YWYYYY.", ".YWYYYY.", ".YYOOYY.", "..YYYY..", "...yy...", "...kk..."]
  ),
  mushroom: hat(
    "Mushroom",
    -2,
    1,
    [
      "........rrrrrrrrrrrr........",
      ".....rrrrrwwwwrrrrrrrrr.....",
      "...rrrrrrwwwwwwrrrrwwrrrr...",
      "..rrwwrrrwwwwwwrrrwwwwrrrr..",
      ".rrwwwwrrrwwwwrrrrwwwwrrrrr.",
      ".rrwwwwrrrrrrrrrrrrwwrrwwrr.",
      "rrrrwwrrrrrrrrrrrrrrrrrwwrrr",
      "rrrrrrrrrrrrrrrrrrrrrrrrrrrr",
      ".hhhhhhhhhhhhhhhhhhhhhhhhhh."
    ],
    ["...rrrr...", ".rrWWrrrr.", "rrrWWrrWWr", "rWWrrrrWWr", "rrrrrrrrrr", ".hhhhhhhh."]
  ),
  pirate: hat(
    "Pirate hat",
    1,
    1,
    [
      ".......kkkkkkkk.......",
      "....kkkkkkkkkkkkkk....",
      "...kkkkkwwwwwwkkkkk...",
      "..kkkkkkwkwwkwkkkkkk..",
      ".kkkkkkkwwwwwwkkkkkkk.",
      "kkkkkkkkkwwwwkkkkkkkkk",
      "kkkkkkkkkkkkkkkkkkkkkk",
      "oooooooooooooooooooooo"
    ],
    ["...kkkk...", ".kkWWWWkk.", "kkkWiiWkkk", "kkkkWWkkkk", "kkkkkkkkkk", "oooooooooo"],
    { back: { w: "k" } }
  ),
  viking: hat(
    "Viking helmet",
    -1,
    1,
    [
      "ww......................ww",
      "ww........yyooyy........ww",
      "www.....yyyyooyyyy.....www",
      "wwww...yyyyyooyyyyy...wwww",
      ".wwwwwyyyyyyooyyyyyywwwww.",
      "..wwwwyyyyyyooyyyyyywwww..",
      "......yyyyyyooyyyyyy......",
      ".....oooooooooooooooo.....",
      ".....oooooooooooooooo....."
    ],
    ["w........w", "w..yooy..w", "wwyyooyyww", ".wyyooyyw.", "..yyooyy..", ".oooooooo."]
  ),
  party: hat(
    "Party hat",
    7,
    1,
    ["....bb....", "....bb....", "....cc....", "...cccc...", "...oooo...", "..cccccc..", "..cccccc..", ".oooooooo.", ".cccccccc.", "cccccccccc"],
    ["....bb....", "....cc....", "...cccc...", "...oooo...", "..cccccc..", "..oooooo..", ".cccccccc."]
  ),
  propeller: hat(
    "Propeller cap",
    4,
    1,
    [
      "rrrrrrr..rrrrrrr",
      "rrrrrrrkkrrrrrrr",
      ".......kk.......",
      "....bbooooGG....",
      "...bbbooooGGG...",
      "..bbbbooooGGGG..",
      "..bbbbooooGGGG..",
      ".rrrrrrrrrrrrrr."
    ],
    ["rrrr..rrrr", "....kk....", "...booG...", "..bbooGG..", ".bbbooGGG.", ".rrrrrrrr."]
  ),
  headphones: hat(
    "Headphones",
    -3,
    8,
    [
      "......kkkkkkkkkkkkkkkkkk......",
      "....kkkkkkkkkkkkkkkkkkkkkk....",
      "...kkk..................kkk...",
      "..kk......................kk..",
      "..kk......................kk..",
      "..kk......................kk..",
      "rrrr......................rrrr",
      "rrrr......................rrrr",
      "rrrr......................rrrr",
      "rrrr......................rrrr",
      "rrrr......................rrrr",
      "rrrr......................rrrr"
    ],
    ["..kkkkkk..", ".kk....kk.", ".k......k.", "rr......rr", "rr......rr", "rr......rr"],
    { view: [1, 23, Infinity] }
  ),
  halo: hat(
    "Halo",
    4,
    -2,
    ["...oooooooooo...", ".ooo........ooo.", ".ooo........ooo.", "...oooooooooo..."],
    [".oooooooo.", "oo......oo", "oo......oo", ".oooooooo."]
  ),
  bunny: hat(
    "Bunny ears",
    3,
    1,
    [
      "..www.............",
      ".wwwww............",
      ".wcccw....wwwwww..",
      ".wcccw...wwwwwwww.",
      ".wcccw...wcccwwww.",
      ".wcccw...wcccw.ww.",
      ".wcccw...wcccw....",
      ".wcccw...wcccw....",
      ".wcccw...wcccw....",
      ".wwwww...wwwww...."
    ],
    [".www..www.", ".wcw..wcw.", ".wcw..wcw.", ".wcw..wcw.", ".wcw..wcw.", ".www..www."],
    { back: { c: "w" } }
  ),
  cat: hat(
    "Cat ears",
    1,
    1,
    [
      "...k..............k...",
      "..kkk............kkk..",
      "..kck............kck..",
      ".kkckk..........kkckk.",
      ".kccck..........kccck.",
      "kkccckk........kkccckk",
      "kkkkkkkkkkkkkkkkkkkkkk"
    ],
    [".k......k.", "kkk....kkk", "kck....kck", "kck....kck", "kkkkkkkkkk"],
    { back: { c: "k" } }
  ),
  egg: hat(
    "Fried egg",
    1,
    3,
    [
      ".......oooooo.........",
      "......oowooooo........",
      "....wwoooooooowww.....",
      "..wwwwwwwwwwwwwwwwww..",
      "wwwwwwwwwwwwwwwwwwwwww",
      ".wwwwwwwwwwwwwwwwwwww.",
      ".www..wwww.....www....",
      ".......ww............."
    ],
    ["....oo....", "...oooo...", ".wwoooowww", "wwwwwwwwww", ".wwwwwwww.", "..ww..ww.."],
    { view: [0, 24, Infinity, 3] }
  ),
  books: hat(
    "Stack of books",
    3,
    1,
    [
      "....rrrrrrrrrrrr..",
      "....rwwwwwwwwwww..",
      "....rrrrrrrrrrrr..",
      ".uuuuuuuuuuuuuu...",
      ".wwwwwwwwwwwwwu...",
      ".uuuuuuuuuuuuuu...",
      "gggggggggggggggggg",
      "gwwwwwwwwwwwwwwwww",
      "gggggggggggggggggg"
    ],
    ["..rrrrrrr.", "..rwwwwww.", ".uuuuuuuu.", ".wwwwwwwu.", "gggggggggg", "gwwwwwwwww", "gggggggggg"]
  ),
  cone: hat(
    "Traffic cone",
    4,
    1,
    [
      ".......aa.......",
      "......aaaa......",
      "......aaaa......",
      "......wwww......",
      ".....wwwwww.....",
      ".....aaaaaa.....",
      "....aaaaaaaa....",
      "....wwwwwwww....",
      "...aaaaaaaaaa...",
      "..aaaaaaaaaaaa..",
      "AAAAAAAAAAAAAAAA"
    ],
    ["....aa....", "....ww....", "...wwww...", "...aaaa...", "..wwwwww..", "..aaaaaa..", ".AAAAAAAA."]
  ),
  umbrella: hat(
    "Umbrella hat",
    -2,
    1,
    [
      "..........rwwrrwwr..........",
      ".......rrrwwwrrwwwrrr.......",
      ".....rrrrwwwwrrwwwwrrrr.....",
      "...rrrrrwwwwrrrrwwwwrrrrr...",
      "..rrrrrrwwwwrrrrwwwwrrrrrr..",
      "..rr..rr.ww.rrrr.ww.rr..rr..",
      ".............KK.............",
      ".............KK.............",
      "..........KKKKKKKK.........."
    ],
    ["...rwwr...", ".rrwwwwrr.", "rrwwrrwwrr", "rrwwrrwwrr", "....KK....", "....KK...."]
  ),
  sailor: hat(
    "Sailor’s cap",
    4,
    1,
    [
      ".......rr.......",
      "......rrrr......",
      ".wwwwwwwwwwwwww.",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      ".nnnnnnnnnnnnnn.",
      ".nnnnnnnnnnnnnn."
    ],
    ["....rr....", "....rr....", ".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", ".nnnnnnnn."]
  ),
  headscarf: hat(
    "Headscarf",
    0,
    2,
    [
      "....rrrrrrrrrrrrrrrr.........",
      "..rrrrrrrrrrrrrrrrrrrr.......",
      ".rrrwwrrrrwwrrrrwwrrrrr..RRR.",
      ".rrrwwrrrrwwrrrrwwrrrrr.RRRR.",
      "rrrrrrrrrrrrrrrrrrrrrrrrRR...",
      "rrrrrrrrrrrrrrrrrrrrrrrrRRRR.",
      ".........................RRRR"
    ],
    ["..rrrrr...", ".rrrrrrr..", "rrWrrWrrRR", "rrrrrrrrR.", "rrrrrrrrRR"]
  ),
  nurse: hat(
    "Nurse’s cap",
    4,
    1,
    [
      "..wwwwwwwwwwww..",
      ".wwwwwwwwwwwwww.",
      ".wwwwrrwwrrwwww.",
      ".wwwwrrrrrrwwww.",
      ".wwwwwrrrrwwwww.",
      ".wwwwwwrrwwwwww.",
      "..wwwwwwwwwwww.."
    ],
    [".wwwwwwww.", "wwwrwwrwww", "wwwrrrrwww", "wwwwrrwwww", ".wwwwwwww."],
    { back: { r: "w" } }
  ),
  mirror: hat(
    "Doctor’s mirror",
    0,
    4,
    [
      "........pppppppp........",
      ".......pppppppppp.......",
      ".......pppyyyyppp.......",
      ".......pppyWWyppp.......",
      "kkkkkkkpppyWWypppkkkkkkk",
      "kkkkkkkpppyyyypppkkkkkkk",
      ".......pppppppppp......."
    ],
    ["...wwww...", "..wwwwww..", "..wwyyww..", "kkwwyywwkk", "..wwwwww..", "...wwww..."],
    { view: [0, 24, Infinity, 4], back: [...Array(4).fill(".".repeat(24)), ...Array(2).fill("k".repeat(24)), ".".repeat(24)] }
  ),
  jester: hat(
    "Jester’s hat",
    -3,
    3,
    [
      "......vvvvvv....LLLLLL......",
      "....vvvvvvvvv..LLLLLLLLL....",
      "..vvvvvvvvvvv..LLLLLLLLLLL..",
      ".vvvv..vvvvvvvLLLLLLL..LLLL.",
      ".vvv...vvvvvvvLLLLLLL...LLL.",
      ".vvv...oooooooooooooo...LLL.",
      "oooo....................oooo",
      "oooo....................oooo"
    ].map((row) => `.${row}.`),
    ["..vvvLLL..", ".vvvvLLLL.", "vv.vvLL.LL", "v..vvLL..L", "o..oooo..o"],
    { view: [2, 22, Infinity] }
  ),
  elf: hat(
    "Elf’s hat",
    4,
    1,
    [
      "...........oo...",
      "........GG.oo...",
      "......GGGGGG....",
      ".....GGGGGGG....",
      "....GGGGGGGG....",
      "...GGGGGGGGGG...",
      "..GGGGGGGGGGGG..",
      ".rrrrrrrrrrrrrr.",
      ".rrrrrrrrrrrrrr."
    ],
    ["......oo", "...GG.oo", "..GGGG..", "..GGGGG.", ".GGGGGG.", "rrrrrrrr"]
  ),
  sheep: hat(
    "Sheep’s wool",
    -3,
    4,
    [
      ".......wwwwww....wwwwww.......",
      ".....wwwwwwwwwwwwwwwwwwww.....",
      "....wwwwwwwwwwwwwwwwwwwwww....",
      "...wwwwwwwwwwwwwwwwwwwwwwww...",
      "...wwwwwwwwwwwwwwwwwwwwwwww...",
      "kkkkwwwwwwwwwwwwwwwwwwwwwwkkkk",
      "kkkk.wwww..wwwwwwww..wwww.kkkk",
      ".kk........................kk."
    ],
    ["..ww..ww..", ".wwwwwwww.", ".wwwwwwww.", "kwwwwwwwwk", "k.xixxix.k", "..xixxix.."],
    { view: [0, 24, Infinity, 4] }
  ),
  cow: hat(
    "Cow’s horns",
    -3,
    5,
    [
      "....hh..................hh....",
      "....hhh................hhh....",
      ".....hhh..............hhh.....",
      "......hhhhkkkkkkkkkkhhhh......",
      ".......kkkkkkkkkkkkkkkk.......",
      "kkkk....kkkkkkkkkkkkkk....kkkk",
      "kkkkk....................kkkkk",
      ".kkk......................kkk."
    ],
    ["h........h", "hh......hh", ".hhkkkkhh.", "k..kkkk..k", "kk.xxxx.kk"],
    { view: [2, 22, Infinity, 3] }
  ),
  pig: hat(
    "Pig’s ears",
    0,
    2,
    [
      ".cccc..............cccc.",
      "cccccc............cccccc",
      "cCCCccc..........cccCCCc",
      "ccCCcccc........ccccCCcc",
      ".cCCccccccccccccccccCCc.",
      ".ccccc............ccccc."
    ],
    ["cc......cc", "ccc....ccc", "cCcccccCcc", ".cxxxxxxc."],
    { back: { C: "c" } }
  ),
  hen: hat(
    "Hen’s comb",
    6,
    1,
    [
      ".....rr.....",
      ".rr.rrrr.rr.",
      "rrrrrrrrrrrr",
      "rrrrrrrrrrrr",
      "rrrrrrrrrrrr",
      ".rrrrrrrrrr."
    ],
    ["...rr...", "r.rrrr.r", "rrrrrrrr", "rrrrrrrr", ".rrrrrr."]
  ),
  shell: hat(
    "Eggshell",
    2,
    3,
    [
      "......wwwwwwww......",
      "....wwwwwwwwwwww....",
      "..wwwwwwwwwwwwwwww..",
      ".wwwwwwwwwwwwwwwwww.",
      "wwwwwwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwwwwwww",
      "www..wwww..wwww..www",
      ".w....ww....ww....w."
    ],
    ["...wwww...", ".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", "w.ww..ww.w"],
    { view: [0, 24, Infinity, 4] }
  ),
  ball: hat(
    "Football",
    6,
    1,
    [
      "...wwwwww...",
      "..wwwkkwww..",
      ".wwwkkkkwww.",
      "wwwwkkkkwwww",
      "wkwwwkkwwwkw",
      "wkkwwwwwwkkw",
      "wkkwwwwwwkkw",
      ".wwwwkkwwww.",
      "..wwkkkkww..",
      "...wkkkkw..."
    ],
    ["..wwww..", ".wwkkww.", "wwwkkwww", "kwwwwwwk", ".wwkkww.", "..wkkw.."]
  ),
  clapper: hat(
    "Clapperboard",
    3,
    1,
    [
      "............WWkkWW",
      ".......kkWWkkWWk..",
      "..kWWkkWWkkWWk....",
      ".kkWWkkWWk........",
      ".WWkkWWkkWWkkWWkk.",
      ".kkkkkkkkkkkkkkkk.",
      ".kkWWWWWWkkWWWWkk.",
      ".kkkkkkkkkkkkkkkk.",
      ".kkWWWWkkkkWWWWkk.",
      ".kkkkkkkkkkkkkkkk."
    ],
    ["......kWWk", "..kWWkkWW.", "kWWkkW....", "kkWWkkWWkk", "kkkkkkkkkk", "kWWWWkWWWk", "kkkkkkkkkk"]
  ),
  year: hat("New Year headband", 0, 1, yearBand(YEAR), smallYearBand(YEAR).map((row) => row.slice(2, 11)), { back: yearBand(YEAR).map((row) => [...row].reverse().join("")) }),
  clock: hat(
    "Alarm clock",
    6,
    1,
    [
      ".rr......rr.",
      "rr.oooooo.rr",
      "..oWWWkWWo..",
      ".oWWkWkWWWo.",
      ".oWWWkkWWWo.",
      ".oWWWWkWWWo.",
      ".oWWWWWWWWo.",
      "..oWWWWWWo..",
      "...oooooo...",
      "..o......o.."
    ],
    ["rr......rr", "r.oooooo.r", ".oWkWkWWo.", ".oWWkkWWo.", ".oWWWWWWo.", "..oooooo..", ".o......o."],
    { back: { W: "o", k: "o" } }
  ),
  nightcap: { name: "Nightcap", icon: small(["..bbbbb...", ".bbbbbbbb.", "bbbbbbbbb.", "bWWWWWWWWW", "WW........", "WW........"]), draw: nightcapOn },
  curlers: hat(
    "Hair curlers",
    1,
    1,
    [
      ".......cccccccc.......",
      ".......CcCcCcCc.......",
      ".......cccccccc.......",
      ".cccccc.cccccc.cccccc.",
      "cCcCcCc.CcCcCc.CcCcCcc",
      "cCcCcCc.CcCcCc.CcCcCcc",
      ".cccccc.cccccc.cccccc."
    ],
    ["..cccccc..", "..CcCcCc..", "..cccccc..", "cccc..cccc", "CcCc..CcCc", "cccc..cccc"]
  ),
  sleepMask: hat(
    "Sleep mask",
    0,
    3,
    [
      "...vvvvvvv....vvvvvvv...",
      "..vvvvvvvvvvvvvvvvvvvv..",
      "VVvvWvvvWvvvvvvWvvvWvvVV",
      "VVvvvWWWvvvvvvvvWWWvvvVV",
      "..vvvvvvvvvvvvvvvvvvvv..",
      "...vvvvvvv....vvvvvvv..."
    ],
    [".vvv..vvv.", "vvvvvvvvvv", "vWvWvvWvWv", "vvWvvvvWvv", ".vvv..vvv."],
    { view: [0, 24, Infinity, 4] }
  ),
  helmet: hat(
    "Builder’s helmet",
    -1,
    1,
    [
      "...........YYYY...........",
      ".......YYYOYYYYOYYY.......",
      ".....YYYYYOYYYYOYYYYY.....",
      "....YYYYYYOYYYYOYYYYYY....",
      "....YYYYYYOYYYYOYYYYYY....",
      "....YYYYYYOYYYYOYYYYYY....",
      "....YYYYYYYYYYYYYYYYYY....",
      "..YYYYYYYYYYYYYYYYYYYYYY..",
      "..OOOOOOOOOOOOOOOOOOOOOO.."
    ],
    ["....YY....", "..YOYYOY..", ".YYOYYOYY.", ".YYOYYOYY.", "YYYYYYYYYY", "OOOOOOOOOO"]
  ),
  foreman: hat(
    "Foreman’s helmet",
    -1,
    1,
    [
      "...........wwww...........",
      ".......wwwlwwwwlwww.......",
      ".....wwwwwlwwwwlwwwww.....",
      "....wwwwwwlwwwwlwwwwww....",
      "....wwwwwwlwwwwlwwwwww....",
      "....wwwwwwlwwwwlwwwwww....",
      "....wwwwwwwwwwwwwwwwww....",
      "..wwwwwwwwwwwwwwwwwwwwww..",
      "..yyyyyyyyyyyyyyyyyyyyyy.."
    ],
    ["....ww....", "..wlwwlw..", ".wwlwwlww.", ".wwlwwlww.", "wwwwwwwwww", "yyyyyyyyyy"]
  ),
  welder: hat(
    "Welding mask",
    0,
    12,
    [
      ".........YYYYYY.........",
      ".....YYYYYYYYYYYYYY.....",
      "...YYYYYYYYYYYYYYYYYY...",
      "...YYYYYYYYYYYYYYYYYY...",
      "..YYYYYYYYYYYYYYYYYYYY..",
      ".OOOOOOOOOOOOOOOOOOOOOO.",
      ...Array(2).fill("kkkkkkkkkkkkkkkkkkkkkkkk"),
      ...Array(7).fill("kkGGGGGGGGGGGGGGGGGGGGkk"),
      "kkkkkkkkkkkkkkkkkkkkkkkk",
      ".kkkkkkkkkkkkkkkkkkkkkk.",
      "...kkkkkkkkkkkkkkkkkk..."
    ],
    ["..YYYYYY..", ".YYYYYYYY.", "OOOOOOOOOO", "kkkkkkkkkk", "kGGGGGGGGk", "kGGGGGGGGk", ".kkkkkkkk."],
    {
      view: [2, 22, 9, 2],
      isSealed: true,
      // Only the strap goes round the back of his head.
      back: [
        ".........YYYYYY.........",
        ".....YYYYYYYYYYYYYY.....",
        "...YYYYYYYYYYYYYYYYYY...",
        "...YYYYYYYYYYYYYYYYYY...",
        "..YYYYYYYYYYYYYYYYYYYY..",
        ".OOOOOOOOOOOOOOOOOOOOOO.",
        ...Array(4).fill(".".repeat(24)),
        ...Array(2).fill("k".repeat(24)),
        ...Array(6).fill(".".repeat(24))
      ]
    }
  )
};
var COLLAR = 10;
var clothes = (name, icon, letter2, front, arm) => ({
  name,
  icon: small(icon),
  ...arm && { arm },
  body: (x, y, h) => within(x, y + COLLAR, x + 24, y + h, () => {
    if (letter2 === "w") r(x, y + COLLAR, 24, 20, LINE);
    if (letter2 === "w") put(x + thin(), y + COLLAR, 24 - 2 * thin(), h - COLLAR - thin(), PAPER);
    else if (letter2 !== "") r(x, y + COLLAR, 24, 20, ink(letter2));
    front(x + paint.turned, y + COLLAR, y + h);
  })
});
var allRound = (at2, spots, draw) => [-24, 0, 24].forEach((by) => spots.forEach(([x, down], i) => draw(at2 + by + x, down, i)));
var sleeve = (letter2, cuff = letter2, color = ink(letter2)) => (x, y, isRight) => {
  const from = isRight ? x : x + 2;
  if (letter2 === "w") r(from, y, 3, 4, LINE);
  put(from, letter2 === "w" ? y + thin() : y, 3, letter2 === "w" ? 4 - 2 * thin() : 4, color);
  if (cuff !== letter2) r(x + 2, y, 1, 4, ink(cuff));
};
var vee = (at2, top, wide, rows, letter2, lapel = "") => times(rows, (i) => {
  const [x, w] = [at2 + 12 - wide / 2 + i, wide - i * 2];
  if (lapel !== "") r(x - 2, top + i, w + 4, 1, ink(lapel));
  if (w > 0) r(x, top + i, w, 1, ink(letter2));
});
var flare = (x, y, h, color, trim = color) => within(
  x - 3,
  y + COLLAR + 2,
  x + 27,
  y + h + 2,
  () => times(3, (i) => {
    ;
    [x - 1 - i, x + 22 + i].forEach((left) => {
      r(left, y + 12 + i * 2, 3, 20, color);
      r(left, y + h + 1, 3, 1, trim);
    });
  })
);
var BOW = picture("rrr..rrr", "rrrRRrrr", "rrr..rrr");
var STRINGS = picture("WW.WW", ".WWW.", "WW.WW");
var TEN = picture("W.WWW", "W.W.W", "W.W.W", "W.WWW");
var STAR = picture("..o..", "ooooo", ".ooo.", ".o.o.");
var MOON = picture(".YY", "YY.", "YY.", ".YY");
var EARS = picture(".TTTT..............TTTT.", "TThhTT............TThhTT", "TThhTT............TThhTT", "TTTTTT............TTTTTT");
var SPIKES = picture("..o......oo......o..", ".ooo....oooo....ooo.", "ooooo..oooooo..ooooo");
var checked = (...rows) => picture(...rows, ...Array(12).fill("u".repeat(24)));
var CHECKED = checked("aarruuu..........uuurraa", "aarruuurra....arruuurraa", "rraauouuuuuuuuuuuuouaarr", "rraauuuubbbbbbbbuuuuaarr", "uuuuuuuubbbbbbbbuuuuuuuu");
var CHECKED_BACK = checked("aarruuurraarraarruuurraa", "aarruuurraarraarruuurraa", "rraauuuuuuuuuuuuuuuuaarr", "rraauuuuuuuuuuuuuuuuaarr");
var APRON_STRINGS = picture("........dd....dd........", "dddddddddddddddddddddddd", "........ddd..ddd........");
var around = (x, y, h, out, draw) => within(x - out, y + COLLAR, x + 24 + out, y + h + 1, () => draw(y + h));
var GHOST = picture(".......wwwwwwwwwwwwww.......", "....wwwwwwwwwwwwwwwwwwww....", "..wwwwwwwwwwwwwwwwwwwwwwww..", ".wwwwwwwwwwwwwwwwwwwwwwwwww.", ...Array(6).fill(".wwwwwwwwwwwwwwwwwwwwwwwwww."));
var HOOD = [3, 21, 9, 3];
var hooded = (x, y, h, letter2, belly) => {
  r(x + 3, y - 1, 18, 1, ink(letter2));
  r(x, y, 24, isBack() ? h : 3, ink(letter2));
  const aside = paint.fit === void 0 ? 0 : 1;
  r(x, y + 3, 3 + aside, h - 3, ink(letter2));
  r(x + 21 + aside, y + 3, 3 - aside, h - 3, ink(letter2));
  r(x, y + COLLAR - 1, 24, h - COLLAR + 1, ink(letter2));
  within(x, y, x + 24, y + h, () => {
    r(x + 6 + paint.turned, y + COLLAR + 1, 12, 20, ink(belly));
    r(x + 4 + paint.turned, y + COLLAR + 2, 16, 20, ink(belly));
  });
};
var SUITS = {
  business: { name: "Business suit", jacket: "#434755", lapel: "#646a7c", tie: RED },
  navySuit: { name: "Navy suit", jacket: "#36476f", lapel: "#546894", tie: "#d9a943" },
  greySuit: { name: "Grey suit", jacket: "#6c717d", lapel: "#9196a1", tie: "#2f5597" },
  brownSuit: { name: "Brown suit", jacket: "#6a4b38", lapel: "#8d6950", tie: "#2f8560" },
  greenSuit: { name: "Green suit", jacket: "#33594a", lapel: "#537d6b", tie: "#9c2430" },
  burgundySuit: { name: "Burgundy suit", jacket: "#653442", lapel: "#87515f", tie: "#8fa3c4" }
};
var inksOf = ({ jacket, lapel, tie }, isTied = false) => {
  const inks = { j: jacket, l: lapel, t: isTied ? PAPER : tie, W: PAPER };
  return (letter2) => inks[letter2] ?? jacket;
};
var SUIT = [
  "jjjjjllWWWttttWWWlljjjjj",
  "jjjjlllWWWWttWWWWllljjjj",
  "jjjjllllWWWttWWWlllljjjj",
  "jjjjjjlllWttttWllljjjjjj",
  "jjjjjjjllWttttWlljjjjjjj",
  "jjjjjjjjllttttlljjjjjjjj",
  "jjjjjjjjjllttlljjjjjjjjj",
  "jjjjjjjjjjlllljjjjjjjjjj",
  "jjjjjjjjjjjlljjjjjjjjjjj"
];
var suitOf = (suit2) => {
  const [tied, open] = [pictureIn(SUIT, inksOf(suit2)), pictureIn(SUIT, inksOf(suit2, true))];
  return {
    name: suit2.name,
    icon: small(["jlWWttWWlj", "jllWttWllj", "jjlWttWljj", "jjllttlljj", "jjjlttljjj", "jjjjlljjjj", "jjjjjjjjjj"], inksOf(suit2)),
    arm: sleeve("j", "p", suit2.jacket),
    body: (x, y, h) => within(x, y + COLLAR, x + 24, y + h, () => {
      r(x, y + COLLAR, 24, 20, suit2.jacket);
      const at2 = x + paint.turned;
      if (paint.turned !== 0)
        [at2 - 24, at2 + 24].forEach((behind2) => {
          r(behind2 + 7, y + COLLAR, 10, 1, suit2.lapel);
          put(behind2 + 11.5, y + COLLAR + 3, 1, 20, suit2.lapel);
        });
      (dressed.isTied === true ? open : tied)(at2, y + COLLAR);
    })
  };
};
var CLOTHES = {
  ...Object.fromEntries(Object.entries(SUITS).map(([id, suit2]) => [id, suitOf(suit2)])),
  chef: clothes(
    "Chef’s jacket",
    ["wwwppppwww", "wwwwwwwwww", "wwwkwwkwww", "wwwwwwwwww", "wwwkwwkwww", "wwwwwwwwww"],
    "w",
    (at2, top) => {
      r(at2 + 6, top, 12, 1, PALE);
      times(4, (i) => {
        r(at2 + 8, top + 2 + i * 2, 1, 1, ink("k"));
        r(at2 + 15, top + 2 + i * 2, 1, 1, ink("k"));
      });
      put(at2 + 17.5, top + 1, 0.5, 16, LINE);
    },
    sleeve("w")
  ),
  hivis: clothes("Hi-vis vest", ["LyLxxxxLyL", "LyLLkkLLyL", "yyyyyyyyyy", "yyyyyyyyyy", "LyLLkkLLyL", "LyLLkkLLyL"], "", (at2, top) => {
    r(at2 - 24, top, 72, 20, ink("L"));
    [4, 18].forEach((x) => r(at2 + x, top, 2, 20, GRAY));
    r(at2 - 24, top + 3, 72, 2, GRAY);
    r(at2 + 8, top, 8, 1, CLAY);
    r(at2 + 11.5, top + 1, 1, 20, ink("k"));
  }),
  sheriff: clothes(
    "Sheriff",
    ["TTTxxxxTTT", "TTThhhhToT", "TTThhhhooo", "TTThhhhToT", "TTThhhhTTT", "TTThhhhTTT"],
    "T",
    (at2, top) => {
      r(at2 + 8, top, 8, 20, ink("h"));
      r(at2 + 10, top, 4, 1, CLAY);
      r(at2 + 7, top, 1, 20, ink("d"));
      r(at2 + 16, top, 1, 20, ink("d"));
      STAR(at2 + 18, top + 1);
    },
    sleeve("h")
  ),
  wizard: clothes(
    "Wizard’s robe",
    ["vvoxxxxovv", "vvvoxxovvv", "vYvvoovvvv", "vvvvoovvYv", "vvYvoovvvv", "vvvvoovvvv"],
    "v",
    (at2, top) => {
      vee(at2, top, 8, 3, "x", "o");
      r(at2 + 11, top + 4, 2, 14, GOLD);
      allRound(at2, [[3, 2], [19, 3], [6, 5]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
    },
    sleeve("v", "o")
  ),
  space: clothes(
    "Space suit",
    ["yyyyyyyyyy", "wwwwwwwwww", "wyyyyyyyyw", "wyryoybbyw", "wyyyyyyyyw", "wwwwwwwwww"],
    "w",
    (at2, top) => {
      r(at2 - 24, top, 72, 1, GRAY);
      r(at2 + 6, top + 2, 12, 4, GRAY);
      r(at2 + 7, top + 3, 2, 2, RED);
      r(at2 + 10, top + 3, 2, 2, GOLD);
      r(at2 + 13, top + 3, 4, 2, BLUE);
    },
    sleeve("w", "b")
  ),
  robe: {
    name: "Royal robe",
    icon: small([".wkwwwwkw.", ".wwkwwkww.", ".rrroorrr.", "rrrroorrrr", "rrrroorrrr", "wwwwwwwwww"]),
    arm: sleeve("r", "w"),
    body: (x, y, h) => {
      const at2 = x + paint.turned;
      flare(x, y, h, RED, PAPER);
      within(x, y + COLLAR, x + 24, y + h, () => {
        r(x, y + 10, 24, 20, RED);
        r(at2 + 11, y + 12, 2, 20, GOLD);
      });
      r(x, y + 10, 24, 2, PAPER);
      [2, 7, 16, 21].forEach((spot, i) => within(x, y, x + 24, y + 30, () => r(at2 + spot, y + 10 + i % 2, 1, 1, ink("k"))));
    }
  },
  gown: clothes(
    "Graduation gown",
    ["kkokxxkokk", "kkookkookk", "kkookkookk", "kkookkookk", "kkookkookk", "kkkkkkkkkk"],
    "k",
    (at2, top) => {
      vee(at2, top, 6, 3, "x");
      times(6, (i) => {
        r(at2 + 5 + Math.min(i, 3), top + i, 3, 1, GOLD);
        r(at2 + 16 - Math.min(i, 3), top + i, 3, 1, GOLD);
      });
      r(at2 + 8, top + 6, 3, 10, GOLD);
      r(at2 + 13, top + 6, 3, 10, GOLD);
    },
    sleeve("k")
  ),
  karate: clothes(
    "Karate suit",
    ["wwlxxxxlww", "wwwlxxlwww", "wwwwllwwww", "kkkkkkkkkk", "wwwkwwkwww", "wwwkwwkwww"],
    "w",
    (at2, top) => {
      vee(at2, top, 6, 3, "x", "l");
      r(at2 - 24, top + 3, 72, 2, ink("k"));
      r(at2 + 9, top + 5, 2, 3, ink("k"));
      r(at2 + 13, top + 5, 2, 3, ink("k"));
    },
    sleeve("w")
  ),
  bee: clothes(
    "Bee",
    ["oooooooooo", "oooooooooo", "dddddddddd", "dddddddddd", "oooooooooo", "oooooooooo", "dddddddddd"],
    "o",
    (at2, top) => times(4, (i) => r(at2 - 24, top + 1 + i * 4, 72, 2, ink("d")))
  ),
  gift: {
    name: "Present",
    icon: small(["mmmmrrmmmm", "mmmmrrmmmm", "rrrrrrrrrr", "rrrrrrrrrr", "mmmmrrmmmm", "mmmmrrmmmm"]),
    body: (x, y, h) => around(x, y, h, 1, (hem) => {
      r(x - 1, y + 10, 26, hem - y - 9, MINT);
      r(x + 10, y + 10, 4, 20, RED);
      r(x - 1, y + 13, 26, 2, RED);
    })
  },
  tuxedo: clothes(
    "Tuxedo",
    ["kkrrWWrrkk", "kkrrRRrrkk", "kkrrWWrrkk", "kkKWWWWKkk", "kkKWiiWKkk", "kkKWWWWKkk"],
    "k",
    (at2, top) => {
      r(at2 + 7, top, 10, 20, ink("K"));
      r(at2 + 8, top, 8, 20, PAPER);
      if (dressed.isTied !== true) BOW(at2 + 8, top);
      [4, 6, 8].forEach((down) => r(at2 + 11.5, top + down, 1, 1, INK));
    },
    sleeve("k", "w")
  ),
  waistcoat: clothes(
    "Waistcoat and tie",
    ["TdWWggWWdT", "TTdWggWdTT", "TTTdggdTTT", "TTTTggTTTT", "TTTTooTTTT", "TTTTTTTTTT"],
    "T",
    (at2, top) => {
      vee(at2, top, 8, 4, "W", "d");
      if (dressed.isTied !== true) {
        r(at2 + 11, top, 2, 5, GREEN);
        r(at2 + 10, top + 5, 4, 1, GREEN);
      }
      ;
      [7, 9].forEach((down) => r(at2 + 11, top + down, 2, 1, GOLD));
      [3, 17].forEach((x) => r(at2 + x, top + 4, 4, 1, ink("d")));
    },
    sleeve("w")
  ),
  hawaii: clothes(
    "Holiday shirt",
    ["qWqxxxxqqq", "WWWqxxqqoq", "qWqqqqqooo", "qqqoqqqqoq", "qqoooqqWqq", "qqqoqqWWWq", "qqqqqqqWqq"],
    "q",
    (at2, top) => {
      vee(at2, top, 8, 3, "x");
      allRound(at2, [[2, 1], [19, 0], [15, 3], [6, 4], [21, 5], [12, 7]], (x, down, i) => {
        const color = i % 2 === 0 ? PAPER : GOLD;
        r(x, top + down, 3, 1, color);
        r(x + 1, top + down - 1, 1, 3, color);
      });
    },
    sleeve("q")
  ),
  raincoat: clothes(
    "Raincoat",
    ["YOOxxxxOOY", "YYOOOOOOYY", "YYYYOOYYYY", "YYYYOOYYYY", "YOOYOOYOOY", "YYYYOOYYYY"],
    "Y",
    (at2, top) => {
      r(at2 + 4, top, 16, 2, ink("O"));
      r(at2 + 9, top, 6, 1, CLAY);
      r(at2 + 11, top + 2, 2, 14, ink("O"));
      r(at2 + 2, top + 5, 6, 1, ink("O"));
      r(at2 + 16, top + 5, 6, 1, ink("O"));
    },
    sleeve("Y", "O")
  ),
  bathrobe: clothes(
    "Bathrobe",
    ["bbWxxxxWbb", "bbbWxxWbbb", "bbbbWWbbbb", "WWWWWWWWWW", "bbbbWWbbbb", "bbbbbWbbbb"],
    "b",
    (at2, top) => {
      vee(at2, top, 6, 4, "x", "w");
      r(at2 - 24, top + 4, 72, 1, PAPER);
      r(at2 + 10, top + 4, 4, 2, PAPER);
      r(at2 + 13, top + 5, 1, 3, PAPER);
    },
    sleeve("b", "w")
  ),
  breton: clothes(
    "Striped jumper",
    ["wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww"],
    "w",
    (at2, top) => times(5, (i) => r(at2 - 24, top + 1 + i * 2, 72, 1, ink("n"))),
    (x, y, isRight) => {
      sleeve("w")?.(x, y, isRight);
      r(isRight ? x : x + 2, y + 1, 3, 1, ink("n"));
      r(isRight ? x : x + 2, y + 3, 3, 1, ink("n"));
    }
  ),
  skeleton: clothes(
    "Skeleton",
    ["kkkkWWkkkk", "kWWWWWWWWk", "kkkkWWkkkk", "kWWWWWWWWk", "kkkkWWkkkk", "kkWWWWWWkk"],
    "k",
    (at2, top) => {
      r(at2 + 11, top, 2, 20, PAPER);
      [16, 14, 10].forEach((w, i) => r(at2 + 12 - w / 2, top + 1 + i * 2, w, 1, PAPER));
      r(at2 + 7, top + 8, 10, 2, PAPER);
    },
    (x, y, isRight) => {
      sleeve("k")?.(x, y, isRight);
      r(isRight ? x : x + 2, y + 1.5, 3, 1, PAPER);
    }
  ),
  christmas: clothes(
    "Christmas jumper",
    ["rrrrrrrrrr", "WWrrrWWrrr", "rrWWWrrWWW", "rrrrrrrrrr", "gggggggggg", "rWWrrrWWrr"],
    "r",
    (at2, top) => {
      times(12, (i) => r(at2 - 24 + i * 6, top + 2, 3, 1, PAPER));
      times(12, (i) => r(at2 - 21 + i * 6, top + 3, 3, 1, PAPER));
      r(at2 - 24, top + 5, 72, 2, GREEN);
      times(12, (i) => r(at2 - 23 + i * 6, top + 8, 2, 1, PAPER));
    },
    sleeve("r", "g")
  ),
  santa: clothes(
    "Santa suit",
    ["rrWWWWWWrr", "rrrrWWrrrr", "kkkooookkk", "kkkooookkk", "rrrrWWrrrr", "rrrrWWrrrr"],
    "r",
    (at2, top) => {
      r(at2 + 10, top, 4, 20, PAPER);
      r(at2 + 6, top, 12, 1, PAPER);
      r(at2 - 24, top + 3, 72, 2, ink("k"));
      r(at2 + 9, top + 3, 6, 2, GOLD);
    },
    sleeve("r", "w")
  ),
  glitter: clothes(
    "Glitter jacket",
    ["OYkWWWWkOO", "OOkrRRrkYO", "OOkWWWWkOO", "YOkWkkWkOY", "OOkWWWWkOO", "OYkWkkWkYO"],
    "O",
    (at2, top) => {
      allRound(at2, [[2, 1], [5, 3], [1, 5], [4, 7], [19, 0], [22, 2], [18, 4], [21, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
      r(at2 + 7, top, 10, 20, ink("k"));
      r(at2 + 8, top, 8, 20, PAPER);
      if (dressed.isTied !== true) BOW(at2 + 8, top);
      [4, 6, 8].forEach((down) => r(at2 + 11.5, top + down, 1, 1, INK));
    },
    sleeve("O", "k")
  ),
  hoodie: clothes(
    "Hoodie",
    ["vVVxxxxVVv", "vvVWVVWVvv", "vvvWvvWvvv", "vvvvvvvvvv", "vvVVVVVVvv", "vVVVVVVVVv"],
    "v",
    (at2, top) => {
      r(at2 + 4, top, 16, 2, ink("V"));
      r(at2 + 8, top, 8, 1, CLAY);
      r(at2 + 9, top + 1, 1, 3, PAPER);
      r(at2 + 14, top + 1, 1, 3, PAPER);
      r(at2 + 6, top + 5, 12, 9, ink("V"));
    },
    sleeve("v")
  ),
  varsity: clothes(
    "Varsity jacket",
    ["rrrWWWWrrr", "rrrrWWrooo", "rrrrWWrorr", "rrrrWWrorr", "rrrrWWrooo", "rrrrWWrrrr"],
    "r",
    (at2, top) => {
      r(at2 + 6, top, 12, 1, PAPER);
      r(at2 + 11, top + 1, 2, 20, PAPER);
      picture("oooo", "oo..", "oo..", "oooo")(at2 + 16, top + 2);
    },
    sleeve("w", "r")
  ),
  heart: clothes(
    "Heart T-shirt",
    ["wwwxxxxwww", "wwrrwwrrww", "wwrrrrrrww", "wwrrrrrrww", "wwwrrrrwww", "wwwwrrwwww", "wwwwwwwwww"],
    "w",
    (at2, top) => {
      r(at2 + 8, top, 8, 1, CLAY);
      picture(".rr.rr.", "rrrrrrr", ".rrrrr.", "..rrr..", "...r...")(at2 + 8.5, top + 1);
    },
    sleeve("w")
  ),
  strawberry: clothes("Strawberry", ["GGGGGGGGGG", "rGGrGGrGGr", "rrrrrrrrrr", "rYrrrYrrYr", "rrrYrrrYrr", "rrrrrrrrrr", "rrYrrrYrrr"], "r", (at2, top) => {
    r(at2 - 24, top, 72, 1, ink("G"));
    times(12, (i) => r(at2 - 24 + i * 6, top + 1, 4, 1, ink("G")));
    times(12, (i) => r(at2 - 23 + i * 6, top + 2, 2, 1, ink("G")));
    allRound(at2, [[4, 4], [10, 3], [16, 4], [21, 3], [7, 6], [13, 6], [19, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
  }),
  lab: clothes(
    "Lab coat",
    ["wwqqqqqqww", "wwwqqqqwww", "wwwwqqwwww", "wwwwlwwrww", "wwwwlwpppw", "wwwwlwwwww"],
    "w",
    (at2, top, hem) => {
      vee(at2, top, 8, 4, "q", "l");
      vee(at2, top, 8, 4, "q");
      times(4, (i) => r(at2 + 6 + i, top + i, 1, 1, PALE));
      put(at2 + 11.5, top + 4, 1, hem - top - 4, LINE);
      r(at2 + 17, top + 3, 4, 2, PALE);
      r(at2 + 18, top + 2, 1, 2, RED);
    },
    sleeve("w")
  ),
  scrubs: clothes(
    "Scrubs",
    ["mmgxxxxgmm", "mmmgxxgmmm", "mmmmggmmmm", "mmmmmmmmmm", "mmmmmmgggm", "mmmmmmmmmm"],
    "m",
    (at2, top) => {
      vee(at2, top, 8, 4, "x", "g");
      r(at2 + 17, top + 3, 4, 4, GREEN);
      r(at2 + 17, top + 4, 4, 3, MINT);
    },
    sleeve("m")
  ),
  dungarees: clothes("Dungarees", [".uu....uu.", ".uo....ou.", ".uuuuuuuu.", ".uubbbbuu.", "uuubbbbuuu", "uuuuuuuuuu", "uuuuuuuuuu"], "", (at2, top, hem) => {
    const x = at2 - paint.turned;
    r(x + 4, top, 3, 4, ink("u"));
    r(x + 17, top, 3, 4, ink("u"));
    r(at2 + 4, top + 2, 16, 14, ink("u"));
    r(x, Math.min(top + 4, hem - 1), 24, 14, ink("u"));
    r(at2 + 5, top + 2, 1, 1, GOLD);
    r(at2 + 18, top + 2, 1, 1, GOLD);
    r(at2 + 9, top + 3, 6, 3, ink("b"));
  }),
  apron: clothes("Striped apron", [".u......u.", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu"], "", (at2, top, hem) => {
    r(at2 + 6, top, 1, 3, PAPER);
    r(at2 + 17, top, 1, 3, PAPER);
    const x = at2 - paint.turned;
    r(x, Math.min(top + 4, hem - 1), 24, 1, PAPER);
    if (isBack()) STRINGS(x + 9.5, top + 3);
    times(7, (i) => r(at2 + 5 + i * 2, top + 1, 2, 20, i % 2 === 0 ? ink("u") : PAPER));
  }),
  football: clothes(
    "Football shirt",
    ["uuWxxxxWuu", "uuuuuuuuuu", "uuWuWWWuuu", "uuWuWuWuuu", "uuWuWuWuuu", "uuWuWWWuuu", "uuuuuuuuuu"],
    "u",
    (at2, top) => {
      r(at2 + 7, top, 10, 1, PAPER);
      r(at2 + 9, top, 6, 1, CLAY);
      TEN(at2 + 9, top + 2);
    },
    sleeve("u", "w")
  ),
  hero: {
    name: "Superhero",
    icon: small([".rrrrrrrr.", "rrbbbbbbrr", "rrbboobbrr", "rrboooobrr", "rrboooobrr", "rrbobbobrr", "rrbbbbbbrr"]),
    arm: sleeve("b"),
    body: (x, y, h) => {
      flare(x, y, h, RED);
      within(x, y + COLLAR, x + 24, y + h, () => {
        r(x, y + 10, 24, 20, RED);
        if (isBack()) return;
        r(x + 2, y + 11, 20, 20, BLUE);
        STAR(x + paint.turned + 9.5, y + 12);
      });
    }
  },
  pyjamas: clothes(
    "Pyjamas",
    ["bWbWxxWbWb", "bWbbuubbWb", "bWbbbbbbWb", "bWbbuubbWb", "bWbbbbbbWb", "bWbbuubbWb"],
    "b",
    (at2, top) => {
      times(24, (i) => put(at2 - 24 + i * 3, top, 1, 20, ink("p")));
      vee(at2, top, 6, 2, "x", "w");
      r(at2 + 11, top + 3, 2, 1, PAPER);
      r(at2 + 11, top + 5, 2, 1, PAPER);
    },
    sleeve("b", "w")
  ),
  night: clothes(
    "Moon and stars pyjamas",
    ["nnxxxxxxnn", "nYYnnnnnYn", "nYnnwwnnnn", "nYYnnnnYYn", "nnnnwwnnYn", "nYnnnnnYYn"],
    "n",
    (at2, top) => {
      vee(at2, top, 8, 2, "x", "N");
      [3, 5].forEach((down) => r(at2 + 11, top + down, 2, 1, PAPER));
      MOON(at2 + 4, top + 2);
      allRound(at2, [[1, 0], [2, 7], [16, 1], [21, 2], [17, 5], [20, 7], [9, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
    },
    sleeve("n", "N")
  ),
  bear: {
    name: "Bear onesie",
    icon: small(["TT......TT", "TTTTTTTTTT", "TTxxxxxxTT", "TTxixxixTT", "TTxxxxxxTT", "TTThhhhTTT", "TThhhhhhTT"]),
    arm: sleeve("T"),
    view: HOOD,
    body: (x, y, h) => {
      EARS(x, y - 4);
      hooded(x, y, h, "T", "h");
    }
  },
  dino: {
    name: "Dinosaur onesie",
    icon: small(["..o.oo.o..", "GGGGGGGGGG", "GGxxxxxxGG", "GGxixxixGG", "GGxxxxxxGG", "GGGLLLLGGG", "GGLLLLLLGG"]),
    arm: sleeve("G"),
    view: HOOD,
    body: (x, y, h) => {
      SPIKES(x + 2, y - 4);
      hooded(x, y, h, "G", "L");
    }
  },
  melon: clothes("Watermelon", ["rrrrrrrrrr", "rirrrirrir", "rrrrrrrrrr", "rrrirrrirr", "rrrrrrrrrr", "WWWWWWWWWW", "gggggggggg"], "r", (at2, top, hem) => {
    allRound(at2, [[3, 1], [9, 2], [15, 1], [20, 2], [6, 4], [12, 5], [18, 4]], (x, down) => r(x, top + down, 1, 1, INK));
    r(at2 - 24, hem - 2, 72, 1, PAPER);
    r(at2 - 24, hem - 1, 72, 1, GREEN);
  }),
  box: {
    name: "Cardboard box",
    icon: small(["hhhhhhhhhh", "tttthhtttt", "tttthhtttt", "tttthhtttt", "tttthhtttt", "tttthhtttt"]),
    body: (x, y, h) => around(x, y, h, 2, (hem) => {
      r(x - 2, y + 10, 28, hem - y - 9, ink("t"));
      r(x - 2, y + 10, 28, 1, ink("h"));
      r(x + 10, y + 10, 4, 20, ink("h"));
    })
  },
  ring: {
    name: "Rubber ring",
    icon: small(["..rrwwrr..", ".rrrwwrrr.", "rr......rr", "ww......ww", "rr......rr", ".rrrwwrrr.", "..rrwwrr.."]),
    view: [0, 24, 11],
    body: (x, y) => {
      const top = Math.min(y + 12, (paint.lid ?? Infinity) - 2);
      times(5, (i) => {
        const left = x - 3 + i * 6;
        if (i % 2 === 1) edge(left, top, 6, 5);
        r(left, top, 6, 5, i % 2 === 0 ? RED : PAPER);
      });
    }
  },
  snowman: {
    name: "Snowman",
    icon: small([".wwwwwwww.", "wwwwkkwwww", "wwwwwwwwww", "wwwwkkwwww", "wwwwwwwwww", "wwwwkkwwww", ".wwwwwwww."]),
    arm: sleeve("w"),
    body: (x, y, h) => {
      const at2 = x + paint.turned;
      r(x - 1, y + 11, 26, h - 11, LINE);
      r(x, y + 10, 24, h - 10, LINE);
      put(x + thin(), y + 10, 24 - 2 * thin(), h - 10 - thin(), PAPER);
      put(x - 1 + thin(), y + 11 + thin(), 26 - 2 * thin(), h - 12 - thin() * 2, PAPER);
      within(x, y + 10, x + 24, y + h, () => [1, 4, 7].forEach((down) => r(at2 + 11, y + 10 + down, 2, 2, ink("k"))));
    }
  },
  ghost: {
    name: "Ghost",
    icon: small(["..wwwwww..", ".wwwwwwww.", ".wwiwwiww.", ".wwiwwiww.", ".wwwwwwww.", ".wwwwwwww.", ".w.ww.ww.."]),
    view: [0, 24, Infinity],
    body: (x, y, h) => {
      GHOST(x - 2, y - 3);
      const hem = y + h;
      edge(x - 1, y + 10, 26, h - 9);
      r(x - 1, y + 5, 26, h - 4, PAPER);
      [0, 9, 18].forEach((from) => {
        edge(x - 1 + from, hem, 7, 3);
        r(x - 1 + from, hem - 1, 7, 4, PAPER);
      });
    }
  },
  penguin: {
    name: "Penguin",
    icon: small([".kkkkkkkk.", "kkxxkkxxkk", "kkxixxixkk", "kkkxxxxkkk", "kkwwwwwwkk", "kwwwwwwwwk", "kwwwwwwwwk"]),
    arm: sleeve("k"),
    view: HOOD,
    body: (x, y, h) => hooded(x, y, h, "k", "w")
  },
  duckling: {
    name: "Duck suit",
    icon: small(["....YY....", ".YYYYYYYY.", "YYxxxxxxYY", "YYxixxixYY", "YYxxaaxxYY", "YYYYYYYYYY", "OYYYYYYYYO"]),
    arm: sleeve("Y", "O"),
    view: HOOD,
    body: (x, y, h) => hooded(x, y, h, "Y", "h")
  },
  cow: clothes("Cow", ["wwwwwwwwkk", "wkkwwwwwkk", "kkkkwwwwww", "wkkwwwkkww", "wwwwwkkkkw", "wwwwwwkkww"], "w", (at2, top) => {
    allRound(at2, [[0, 0]], (x) => {
      r(x + 1, top + 1, 6, 4, ink("k"));
      r(x + 2, top, 4, 6, ink("k"));
      r(x + 13, top + 3, 7, 3, ink("k"));
      r(x + 14, top + 2, 4, 5, ink("k"));
      r(x + 20, top, 4, 2, ink("k"));
    });
  }, sleeve("w")),
  fleece: {
    name: "Fleece",
    icon: small([".www..www.", "wwwwwwwwww", "wwlwwwwlww", "wwwwlwwwww", "wwwwwwwlww", "wwwwwwwwww", ".www..www."]),
    body: (x, y, h) => around(x, y, h, 3, (hem) => {
      const tall = hem - y - 10;
      const puffs = [
        [-2, 0, 28, tall - 2],
        [-3, 2, 30, tall - 5],
        [0, 2, 6, tall - 2],
        [9, 2, 6, tall - 2],
        [18, 2, 6, tall - 2]
      ];
      puffs.forEach(([left, top, w, high]) => edge(x + left, y + 10 + top, w, high));
      puffs.forEach(([left, top, w, high]) => put(x + left, y + 10 + top, w, high, PAPER));
      [[3, 2], [15, 1], [9, 4], [20, 4]].forEach(([left = 0, top = 0]) => r(x + left + paint.turned, y + 10 + top, 3, 1, LINE));
    })
  },
  builder: {
    name: "Builder’s dungarees",
    icon: small(["ruuxxxxuur", "auuxxxxuua", "ruuuuuuuur", "auobbbboua", "uuubbbbuuu", "uuuuuuuuuu", "uuuuuuuuuu"]),
    view: [0, 24, COLLAR - 1],
    arm: (x, y, isRight) => {
      const from = isRight ? x : x + 2;
      r(from, y, 3, 4, RED);
      r(isRight ? from : from + 1, y, 2, 2, ink("a"));
      r(isRight ? from + 2 : from, y + 2, 1, 2, ink("a"));
    },
    body: (x, y, h) => within(x, y + COLLAR - 1, x + 24, y + h, () => {
      if (paint.turned !== 0) CHECKED_BACK(x, y + COLLAR - 1);
      if (!isBack()) CHECKED(x + paint.turned, y + COLLAR - 1);
    })
  },
  toolBelt: clothes(
    "Check shirt and tool belt",
    ["rrRrrrrRrr", "RRRRRRRRRR", "rrRrrrrRrr", "ddddoodddd", "dttdoodttd", "rttrrrrttr"],
    "r",
    (at2, top) => {
      times(12, (i) => r(at2 - 24 + i * 6, top, 2, 3, ink("R")));
      r(at2 - 24, top + 1, 72, 1, ink("R"));
      r(at2 - 24, top + 3, 72, 2, ink("d"));
      r(at2 + 10, top + 3, 4, 2, GOLD);
      [2, 17].forEach((x) => r(at2 + x, top + 3, 5, 5, ink("t")));
    },
    sleeve("r")
  ),
  foreman: clothes(
    "Foreman’s vest and tie",
    ["LLWWuuWWLL", "LLWWuuWWLL", "ppWWuuWWpp", "ppWWuuWWpp", "LLWuuuuWLL", "LLWuuuuWLL"],
    "",
    (at2, top) => {
      r(at2 - 24, top, 72, 20, ink("L"));
      r(at2 - 24, top + 3, 72, 2, PALE);
      r(at2 + 7, top, 10, 20, PAPER);
      if (dressed.isTied === true) return;
      r(at2 + 11, top, 2, 5, ink("u"));
      r(at2 + 10, top + 4, 4, 2, ink("u"));
    },
    sleeve("w")
  ),
  painter: clothes(
    "Painter’s overalls",
    ["wwwxxxxwww", "wbbwwwwooo", "bbbbwwwwow", "wwwwwccwww", "wwwwwccwww", "wwwwwwwwww"],
    "w",
    (at2, top) => {
      r(at2 + 8, top, 8, 1, CLAY);
      r(at2 + 3, top + 2, 4, 2, BLUE);
      r(at2 + 4, top + 1, 2, 1, BLUE);
      r(at2 + 12, top + 3, 3, 2, ink("c"));
      r(at2 + 18, top + 1, 4, 2, GOLD);
      r(at2 + 19, top + 3, 2, 1, GOLD);
    },
    sleeve("w")
  ),
  welder: clothes(
    "Leather apron",
    ["wdwxxxxwdw", "wdwwwwwwdw", "wTTTTTTTTw", "wTTddddTTw", "wTTddddTTw", "wTTTTTTTTw"],
    "w",
    (at2, top) => {
      ;
      [5, 17].forEach((x) => r(at2 + x, top, 2, 3, ink("d")));
      r(at2 + 9, top, 6, 1, CLAY);
      r(at2 + 4, top + 2, 16, 20, ink("T"));
      r(at2 + 9, top + 3, 6, 2, ink("d"));
      if (isBack()) APRON_STRINGS(at2 - paint.turned, top + 2);
    },
    sleeve("w")
  )
};
var NECK = { view: [0, 24, 9], isTied: true };
var onFront = (x, draw) => {
  if (isBack()) return;
  if (paint.turned === 0) draw(x);
  else within(x, -100, x + 24, 100, () => draw(x + paint.turned));
};
var RING = ["..####..", ".#....#.", "#......#", "#......#", "#......#", "#......#", ".#....#.", "..####.."];
var ringOf = (letter2, glass = ".") => picture(
  ...RING.map((row, j) => row.replace(/(?<=#)\.+(?=#)/g, (inside) => j === 0 || j === 7 ? inside : glass.repeat(inside.length)).replaceAll("#", letter2))
);
var GOLD_RING = ringOf("o");
var PLAIN_RING = ringOf("k");
var GLASS_RING = ringOf("o", "p");
var SPECS = ringOf("k", "w");
var nose = (left, gap2) => Math.round(left) + gap2 / 2 + 1;
var MOUSTACHE = picture("..ddd..ddd..", ".dddddddddd.", "dddddddddddd", "ddd..dd..ddd");
var NOSE = picture(".rr.", "rrrr", "rrrr", ".rr.");
var HEART = picture(".ccc..ccc.", "cccccccccc", "cccccccccc", "cccccccccc", ".cccccccc.", "..cccccc..", "...cccc...", "....cc....");
var BOW_TIE = picture("uuu......uuu", "uuuuunnuuuuu", "uuuuunnuuuuu", "uuuuunnuuuuu", "uuu......uuu");
var MEDAL = picture("uuu....uuu", ".uuu..uuu.", "..uuuuuu..", "..oooooo..", ".ooOOOOoo.", ".oOoooOoo.", ".ooOOOOoo.", "..oooooo..");
var BADGE = picture("gg......gg", ".gg....gg.", "..gggggg..", "wwwwwwwwww", "wuuwllllww", "wuuwwwwwww", "wuuwlllwww", "wwwwwwwwww");
var KNOT = picture("....rrrr....", "...rrRRrr...", "..rrrRRrrr..", ".rrrr..rrrr.", ".rrr....rrr.", "..r......r..");
var TIE = picture(".uuuu.", ".uuuu.", "..uu..", ".uuuu.", ".bbbb.", "uuuuuu", "bbbbbb", "uuuuuu", ".uuuu.", "..uu..");
var BELL = picture(".oo.", "oooo", "oiio", ".oo.");
var BEARD = picture(
  "ww....................ww",
  "ww......wwwwwwww......ww",
  "wwwwwwwwwwwwwwwwwwwwwwww",
  "wwwwwwwwwwwwwwwwwwwwwwww",
  "wwwwwwwwwwwwwwwwwwwwwwww",
  "wwwwwwwwwwwwwwwwwwwwwwww",
  ".wwwwwwwwwwwwwwwwwwwwww.",
  "..wwwwwwwwwwwwwwwwwwww..",
  "....wwwwwwwwwwwwwwww....",
  "......wwwwwwwwwwww......",
  ".........wwwwww........."
);
var PENCIL = picture("ccpYYYYYYYhk", "ccpYYYYYYYhk");
var PATCH = picture("iiiiiiii", "iiiiiiii", "iiiiiiii", "iiiiiiii", ".iiiiii.", "..iiii..");
var BIRD = picture(".bbb...", "bibbb..", "aabbbb.", ".bwbbbb", ".wwbbbb", "..wbb.b");
var STETHOSCOPE = picture("kk..........kk", "kk..........kk", ".kk........kk.", "..kk......kk..", "...kkkkkkkk...", "......kk......", "......kk......", ".....pppp.....", ".....pppp.....");
var SNOUT = picture("..cccccc..", ".cccccccc.", "ccCCccCCcc", "ccCCccCCcc", ".cccccccc.", "..cccccc..");
var BEAK = picture("...aaaa...", ".aaaaaaaa.", "aaaaaaaaaa", "AAAAAAAAAA", ".AAAAAAAA.");
var HORN = picture("..........uu.", ".........u..u", "ooWWuuWWuu..u", "ooWWuuWWuu.u.");
var TEDDY = picture(".TT..TT.", ".TTTTTT.", ".TiTTiT.", ".ThiihT.", "..TTTT..", ".TThhTT.", "TTThhTTT", ".TTTTTT.", ".TT..TT.");
var SPARKLER = picture("...a...", ".a.o.a.", "..oYo..", "aoYWYoa", "..oYo..", ".a.o.a.", "...a...", "...y...", "...y...", "...y...");
var pair = (across, up, ...rows) => {
  const [left, right] = [picture(...rows), picture(...rows.map((row) => [...row].reverse().join("")))];
  return (x, y) => {
    left(x - across, y + up);
    right(x + 24, y + up);
  };
};
var WINGS = pair(9, 1, ".www.....", "wwwww....", "wwwwwww..", ".wwwwwwww", ".wwwwwwww", "...wwwwww", "....wwwww");
var BAT_WINGS = pair(9, 1, "v........", "vv.....vv", "vvvv.vvvv", "vvvvvvvvv", ".vvvvvvvv", ".vv.vv.vv", ".v...v..v");
var tool = (name, icon, ...rows) => {
  const draw = picture(...rows);
  return { name, icon: small(icon), view: [2, 24, Infinity], isHeld: true, over: (x, _, floor) => draw(x - 6, floor - rows.length) };
};
var ACCESSORIES = {
  monocleChain: {
    name: "Monocle on a chain",
    icon: small(["..oooo....", ".o....o...", ".o....o...", ".o....o...", "..ooooo...", "......o...", ".......o.."]),
    face: (left, y, gap2) => {
      const x = left + gap2;
      times(4, (i) => r(x + 4, y + 6 + i * 1.5, 1, 1, GOLD));
      GOLD_RING(x - 3, y - 2);
    }
  },
  monoclePlain: {
    name: "Plain monocle",
    icon: small(["..kkkk..", ".k....k.", "k......k", "k......k", "k......k", ".k....k.", "..kkkk.."]),
    face: (left, y, gap2) => PLAIN_RING(left + gap2 - 3, y - 2)
  },
  monocleGlass: {
    name: "Monocle with glass",
    icon: small(["..oooo..", ".obbWbo.", "obbbWbbo", "obbbbbbo", "obbbbbbo", ".obbbbo.", "..oooo.."]),
    face: (left, y, gap2) => {
      GLASS_RING(left + gap2 - 3, y - 2);
      r(left + gap2 + 2, y - 1, 1, 2, PAPER);
    }
  },
  glasses: {
    name: "Round glasses",
    icon: small([".kk....kk.", "kWWk..kWWk", "kWWkkkkWWk", "kWWk..kWWk", ".kk....kk."]),
    face: (left, y, gap2) => {
      r(left + 4, y + 1, gap2 - 6, 1, ink("k"));
      SPECS(left - 3, y - 2);
      SPECS(left + gap2 - 3, y - 2);
    }
  },
  shades: {
    name: "Sunglasses",
    icon: small(["kkkkkkkkkk", "kKkk..kKkk", "kkkk..kkkk", ".kk....kk."]),
    face: (left, y, gap2) => {
      r(left - 4, y - 1, gap2 + 10, 1, ink("k"));
      [left, left + gap2].forEach((x) => {
        r(x - 3, y - 1, 8, 5, ink("k"));
        r(x - 2, y + 4, 6, 1, ink("k"));
        r(x - 2, y, 1, 2, ink("K"));
      });
    }
  },
  cinema: {
    name: "3D glasses",
    icon: small(["wwwwwwwwww", "weewwwwffw", "weew..wffw", "weew..wffw", "wwww..wwww"]),
    face: (left, y, gap2) => {
      r(left - 4, y - 2, gap2 + 10, 3, PAPER);
      [left, left + gap2].forEach((x, i) => {
        r(x - 4, y - 2, 10, 8, PAPER);
        r(x - 3, y - 1, 8, 6, i === 0 ? ink("e") : ink("f"));
      });
    }
  },
  hearts: {
    name: "Heart glasses",
    icon: small(["cc.cccc.cc", "cccccccccc", "cccccccccc", ".ccc..ccc.", "..c....c.."]),
    face: (left, y, gap2) => {
      r(left + 4, y, gap2 - 6, 1, ink("c"));
      HEART(left - 4, y - 2);
      HEART(left + gap2 - 4, y - 2);
    }
  },
  patch: {
    name: "Eyepatch",
    icon: small(["........ii", "......ii..", "iiiiii....", "iiiiii....", "iiiiii....", ".iiii....."]),
    body: (x, y) => times(6, (i) => r(x + i * 4, y + 6 - i, 4, 1, INK)),
    face: (left, y) => PATCH(left - 3, y - 1)
  },
  mask: {
    name: "Hero mask",
    icon: small(["rr......rr", "rrrrrrrrrr", "rrirrrrirr", "rrirrrrirr", ".rrr..rrr."]),
    face: (left, y, gap2) => {
      r(left - 3, y - 1, gap2 + 8, 4, RED);
      [left, left + gap2].forEach((x) => r(x - 3, y - 1, 8, 6, RED));
      r(left - 4, y - 2, 4, 3, RED);
      r(left + gap2 + 2, y - 2, 4, 3, RED);
    }
  },
  snorkel: {
    name: "Snorkel",
    icon: small([".........a", "kkkkkkk..a", "kbbbbbk..a", "kbbbbbk..a", "kbbbbbk..a", "kkkkkkk..a", "......aaaa"]),
    face: (left, y, gap2) => {
      r(left + gap2 + 7, y - 9, 2, 16, ink("a"));
      r(left + gap2 + 3, y + 6, 6, 2, ink("a"));
      r(left - 4, y - 2, gap2 + 10, 8, ink("k"));
      r(left - 3, y - 1, gap2 + 8, 6, ink("b"));
    }
  },
  moustache: {
    name: "Moustache",
    icon: small([".ddd..ddd.", "dddddddddd", "dddddddddd", "dd..dd..dd"]),
    isOnMouth: true,
    face: (left, y, gap2) => MOUSTACHE(nose(left, gap2) - 6, y + 4)
  },
  beard: {
    name: "White beard",
    icon: small(["w........w", "w..wwww..w", "wwwwwwwwww", "wwwwwwwwww", ".wwwwwwww.", "..wwwwww..", "....ww...."]),
    view: [2, 22, 8],
    mouth: 14,
    body: (x, y) => onFront(x, (at2) => BEARD(at2, y + 6))
  },
  redNose: {
    name: "Red nose",
    icon: small([".rrrr.", "rccrrr", "rcrrrr", "rrrrrr", "rrrrrr", ".rrrr."]),
    isOnMouth: true,
    face: (left, y, gap2) => {
      NOSE(nose(left, gap2) - 2, y + 3);
      put(nose(left, gap2) - 1, y + 4, 1, 1, ink("c"));
    }
  },
  cheeks: {
    name: "Rosy cheeks",
    icon: small(["xxxxxxxxxx", "xxixxxxixx", "xxixxxxixx", "cccxxxxccc", "cccxxxxccc", "xxxxxxxxxx"]),
    face: (left, y, gap2) => [left - 3, left + gap2 + 1].forEach((x) => r(x, y + 5, 4, 2, ink("c")))
  },
  whiskers: {
    name: "Whiskers",
    icon: small(["xxxxxxxxxx", "xxixxxxixx", "xxixxxxixx", "iiixccxiii", "xxxxxxxxxx", "iiixxxxiii", "xxxxxxxxxx"]),
    isOnMouth: true,
    face: (left, y, gap2) => {
      const at2 = nose(left, gap2);
      r(at2 - 1.5, y + 4, 3, 2, ink("c"));
      [5, 7].forEach((down, i) => {
        r(left - 3 - i, y + down, 5, 1, INK);
        r(left + gap2 + i, y + down, 5, 1, INK);
      });
    }
  },
  surgical: {
    name: "Face mask",
    icon: small(["W.bbbbbb.W", ".WbbbbbbW.", "..bWWWWb..", "..bbbbbb..", "..bWWWWb..", ".WbbbbbbW.", "W.bbbbbb.W"]),
    view: [0, 24, 8],
    isSealed: true,
    body: (x, y) => {
      r(x, y + 8, 24, 1, PAPER);
      r(x, y + 12, 24, 1, PAPER);
    },
    face: (left, y, gap2) => {
      const at2 = nose(left, gap2);
      r(at2 - 7, y + 4.5, 14, 6, ink("b"));
      put(at2 - 5, y + 6.5, 10, 0.5, PAPER);
      put(at2 - 5, y + 8.5, 10, 0.5, PAPER);
    }
  },
  pencil: {
    name: "Pencil behind his ear",
    icon: small(["cclYYYYYhk", "cclYYYYYhk", "cclYYYYYhk"]),
    view: [0, 24, Infinity, 3],
    over: (x, y) => PENCIL(x + 16, y + 1)
  },
  scarf: {
    name: "Scarf",
    icon: small(["rrhhrrhhrr", "rrhhrrhhrr", "rrhhrrhhrr", ".....rrr..", ".....hhh..", ".....rrr..", ".....hhh.."]),
    ...NECK,
    body: (x, y) => {
      onFront(x, (at2) => times(3, (i) => r(at2 + 15, y + 12 + i * 2, 5, 2, i % 2 === 0 ? RED : ink("h"))));
      times(5, (i) => r(x - 1 + i * 6, y + 9, i === 4 ? 2 : 6, 3, i % 2 === 0 ? RED : ink("h")));
    }
  },
  bowTie: {
    name: "Bow tie",
    icon: small(["uu......uu", "uuuunnuuuu", "uuuunnuuuu", "uuuunnuuuu", "uu......uu"]),
    ...NECK,
    body: (x, y) => onFront(x, (at2) => BOW_TIE(at2 + 6, y + 9))
  },
  tie: { name: "Tie", icon: small([".uuuu.", "..uu..", ".bbbb.", ".uuuu.", ".bbbb.", ".uuuu.", "..uu.."]), ...NECK, body: (x, y) => onFront(x, (at2) => TIE(at2 + 9, y + 9)) },
  bandana: {
    name: "Neckerchief",
    icon: small(["rrrrrrrrrr", "rrrrrrrrrr", "...rRRr...", "..rrRRrr..", ".rrr..rrr.", ".rr....rr."]),
    ...NECK,
    body: (x, y) => {
      r(x, y + 9, 24, 2, RED);
      onFront(x, (at2) => KNOT(at2 + 6, y + 10));
    }
  },
  medal: {
    name: "Gold medal",
    icon: small([".uu....uu.", "..uu..uu..", "...uoou...", "..oOOOOo..", "..oOooOo..", "..oOOOOo..", "...oooo..."]),
    ...NECK,
    body: (x, y) => onFront(x, (at2) => MEDAL(at2 + 7, y + 9))
  },
  badge: {
    name: "Work badge",
    icon: small([".gg....gg.", "..gg..gg..", ".wwwwwwww.", ".wuuwllww.", ".wuuwwwww.", ".wuuwllww.", ".wwwwwwww."]),
    ...NECK,
    body: (x, y) => onFront(x, (at2) => BADGE(at2 + 7, y + 9))
  },
  bell: {
    name: "Collar with a bell",
    icon: small(["rrrrrrrrrr", "rrrrrrrrrr", "...oooo...", "..oooooo..", "..ooiioo..", "...oooo..."]),
    ...NECK,
    body: (x, y) => {
      r(x, y + 9, 24, 2, RED);
      onFront(x, (at2) => BELL(at2 + 10, y + 10));
    }
  },
  bird: {
    name: "Little bird",
    icon: small(["..bbb...", ".bibbb..", "aabbbbb.", ".bWbbbbb", ".WWbbbbb", "..WWbb.b", "...a.a.."]),
    view: [2, 24, Infinity],
    over: (x, _, floor) => BIRD(x - 5, floor - 6)
  },
  wings: { name: "Angel wings", icon: small(["w........w", "www....www", "wwww..wwww", ".www..www.", "..ww..ww.."]), body: WINGS },
  bat: { name: "Bat wings", icon: small(["v........v", "vvv.vv.vvv", "vvvvvvvvvv", ".vvvvvvvv.", ".v.vvvv.v.", "....vv...."]), body: BAT_WINGS },
  stethoscope: {
    name: "Stethoscope",
    icon: small(["k........k", "kk......kk", ".kk....kk.", "..kkkkkk..", "....kk....", "....pppp..", "....pppp.."]),
    view: [0, 24, 9],
    body: (x, y) => onFront(x, (at2) => STETHOSCOPE(at2 + 5, y + 9))
  },
  snout: {
    name: "Pig’s snout",
    icon: small([".cccccccc.", "cccccccccc", "ccCCccCCcc", "ccCCccCCcc", "cccccccccc", ".cccccccc."]),
    isOnMouth: true,
    face: (left, y, gap2) => SNOUT(nose(left, gap2) - 5, y + 3)
  },
  beak: {
    name: "Beak",
    icon: small(["...aaaa...", ".aaaaaaaa.", "aaaaaaaaaa", "AAAAAAAAAA", ".AAAAAAAA.", "...AAAA..."]),
    isOnMouth: true,
    face: (left, y, gap2) => BEAK(nose(left, gap2) - 5, y + 3)
  },
  horn: {
    name: "Party horn",
    icon: small([".......uu.", "......u..u", "ooWWuuW..u", "ooWWuuW.u."]),
    isOnMouth: true,
    // By his right eye, so that it never goes further past his side.
    face: (left, y, gap2) => HORN(left + gap2 - 7, y + 3)
  },
  teddy: {
    name: "Teddy",
    icon: small(["TT....TT", "TTTTTTTT", "TTiTTiTT", "TThiihTT", ".TTTTTT.", "TTThhTTT", "TTThhTTT"]),
    view: [2, 24, Infinity],
    isHeld: true,
    over: (x, _, floor) => TEDDY(x - 6, floor - 9)
  },
  sparkler: {
    name: "Sparkler",
    icon: small(["...a...", ".a.Y.a.", "..YWY..", "aYWWWYa", "..YWY..", ".a.y.a.", "...y..."]),
    view: [2, 24, Infinity],
    isHeld: true,
    over: (x, _, floor) => SPARKLER(x - 6, floor - 10)
  },
  hammer: tool("Builder’s hammer", [".yyyyyyy", "yyyyyyyy", "y..tt...", "...tt...", "...tt...", "...tt..."], ".yyyyyyy", "yyyyyyyy", "yyyyyyyy", "y..tt...", ...Array(6).fill("...tt...")),
  wrench: tool("Wrench", ["ll..ll", "ll..ll", "llllll", "..rr..", "..rr..", "..rr..", "..rr.."], ".ll..ll.", "ll....ll", "ll....ll", "llllllll", ".llllll.", ...Array(7).fill("...rr...")),
  roller: tool("Paint roller", ["cccccccc", "CCCCCCCC", ".......k", "...kkkkk", "...kk...", "..rrrr..", "..rrrr.."], ...Array(3).fill("cccccccc"), "CCCCCCCC", ".......k", "...kkkkk", "...kk...", "...kk...", ...Array(3).fill("..rrrr..")),
  clipboard: tool("Clipboard", ["..yyyy..", "TTyyyyTT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TTTTTTTT"], "..yyyy..", "TTyyyyTT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TTTTTTTT"),
  torch: tool("Welding torch", ["...a...", ".a.o.a.", "..oYo..", "aoYWYoa", "..oYo..", "...l...", "..KKK.."], "...a....", ".a.o.a..", "..oYo...", "aoYWYoa.", "..oYo...", ".a.o.a..", "...a....", "...ll...", "...ll...", "..KKKK..", "..KKKK..")
};
var REDS = ["robe", "gift", "christmas", "santa", "varsity", "strawberry", "melon", "hero", "toolBelt"];
var YELLOWS = ["bee", "raincoat", "duckling"];
var BLUES = ["dungarees", "apron", "football", "builder"];
var DARKS = ["suit", "gown", "tuxedo", "skeleton", "penguin", "night", ...Object.keys(SUITS)];
var [DARK_RED, DARK_BLUE, DARK_GOLD] = ["#7a1a26", "#26344f", "#8f5d3b"];
var LINED = {
  bandana: [[DARK_RED, REDS]],
  bell: [[DARK_RED, REDS]],
  scarf: [[DARK_RED, REDS]],
  mask: [[DARK_RED, [], ["headband", "headscarf"]]],
  medal: [[DARK_GOLD, YELLOWS], [DARK_BLUE, BLUES]],
  bowTie: [[DARK_BLUE, BLUES]],
  tie: [[DARK_BLUE, BLUES]],
  shades: [[INK, ["penguin"]]],
  cinema: [[LINE, ["ghost"], ["space", "egg", "shell", "sheep"]]],
  stethoscope: [[PALE, DARKS]],
  monocleChain: [[DARK_GOLD, ["duckling"]]],
  monocleGlass: [[DARK_GOLD, ["duckling"]]]
};
var lineAround = (accessory = "", clothes3 = "", hat3 = "") => (Object.hasOwn(LINED, accessory) ? LINED[accessory] : void 0)?.find(([, on, under = []]) => on.includes(clothes3) || under.includes(hat3))?.[0];
var lined = (draw, color) => {
  if (color === void 0) return draw();
  const pieces = drawnBy(draw);
  const by = thin();
  pieces.forEach(([x, y, w, h]) => put(x - by, y - by, w + by * 2, h + by * 2, color));
  pieces.forEach(([x, y, w, h, its]) => put(x, y, w, h, its));
};

// ../busy-clawd/hooks/characters.ts
var CHARACTERS = {};
var find = ({ character } = {}) => character !== void 0 && Object.hasOwn(CHARACTERS, character) ? CHARACTERS[character] : void 0;
var characterOf = (look) => find(look)?.mini;
var hisCharacterOf = (look) => find(look)?.his;
var GOES_ON = ["working", "walks"];
var HE_GOES_ON = ["idle", "working", "thinking", "compacting", "stuck", "sleeps"];
var PLAIN = { up: 4, down: 3, stays: 8 };
var legsOf = (steps2) => {
  let [from, to] = [0, [0, 0]];
  return steps2.map((step2) => {
    const leg = { ...step2, from, to: to = step2.at ?? to };
    from += step2.takes;
    return leg;
  });
};
var smooth = (p) => (1 - Math.cos(p * Math.PI)) / 2;
var layersOf = (rows) => {
  const [wide, high] = [rows[0]?.length ?? 0, rows.length];
  const many = /* @__PURE__ */ new Map();
  for (const letter2 of rows.join("").replaceAll(".", "")) many.set(letter2, (many.get(letter2) ?? 0) + 1);
  const letters2 = [...many].sort(([a, one2], [b, other2]) => other2 - one2 || (a < b ? -1 : 1)).map(([letter2]) => letter2);
  const pieces = [];
  letters2.forEach((letter2, i) => {
    const rest = new Set(letters2.slice(i));
    const isFree3 = rows.map((row) => [...row].map((one2) => rest.has(one2)));
    const isLeft = rows.map((row) => [...row].map((one2) => one2 === letter2));
    for (let left = many.get(letter2) ?? 0; left > 0; ) {
      let [most, best] = [0, { x: 0, y: 0, w: 0, h: 0, letter: letter2 }];
      for (let top = 0; top < high; top++) {
        const [open, count] = [Array(wide).fill(true), Array(wide).fill(0)];
        for (let y = top; y < high; y++) {
          let [sum, from] = [0, 0];
          for (let x = 0; x <= wide; x++) {
            if (x < wide) {
              open[x] = open[x] === true && isFree3[y]?.[x] === true;
              count[x] = (count[x] ?? 0) + (isLeft[y]?.[x] === true ? 1 : 0);
              if (open[x] === true) {
                sum += count[x] ?? 0;
                continue;
              }
            }
            if (sum > most) [most, best] = [sum, { x: from, y: top, w: x - from, h: y + 1 - top, letter: letter2 }];
            [sum, from] = [0, x + 1];
          }
        }
      }
      pieces.push(best);
      left -= most;
      for (let y = best.y; y < best.y + best.h; y++) isLeft[y]?.fill(false, best.x, best.x + best.w);
    }
  });
  return pieces;
};
var actorFrom = (all2, { goesOn, plain: plain2, first, size, pictureOf: pictureOf2 }) => {
  const legs2 = new Map(Object.entries(all2).flatMap(([is, steps2]) => steps2 === void 0 ? [] : [[is, legsOf(steps2)]]));
  const of2 = (is) => legs2.get(is) ?? legs2.get(plain2) ?? [];
  const lasts = (is) => of2(is).reduce((sum, { takes: takes2 }) => sum + takes2, 0);
  const now = ({ is, t, from }) => {
    const its = of2(is);
    const [whole3, isRound] = [lasts(is), goesOn.includes(is) || !legs2.has(is)];
    const at3 = isRound ? t % whole3 : Math.min(t, whole3);
    const i = Math.max(0, its.findLastIndex((one2) => one2.from <= at3));
    const leg = its[i];
    if (leg === void 0) return void 0;
    const before = its[i - 1]?.to ?? (is === "arrives" ? leg.to : isRound && t >= whole3 ? its.at(-1)?.to : from);
    return { leg, p: Math.max(0, Math.min(1, (at3 - leg.from) / leg.takes)), was: before ?? from };
  };
  const at2 = (acting) => {
    const { leg, p, was } = now(acting) ?? {};
    if (leg === void 0 || p === void 0 || was === void 0) return [0, 0];
    const by = smooth(p);
    return [Math.round(was[0] + (leg.to[0] - was[0]) * by), Math.round(was[1] + (leg.to[1] - was[1]) * by + leg.jump * 4 * p * (1 - p))];
  };
  return {
    get tall() {
      return pictureOf2(first).tall * size;
    },
    has: (is) => legs2.has(is),
    lasts,
    at: at2,
    goesOn: (is) => goesOn.includes(is),
    isSmooth: (is) => of2(is).some(({ jump, to }, i, its) => jump > 0 || String(to) !== String(its.at(i - 1)?.to)),
    draw: (x, floor, acting) => {
      const show2 = pictureOf2((acting && now(acting)?.leg.show) ?? first);
      const [right, up] = acting === void 0 ? [0, 0] : at2(acting);
      const [left, top] = [half(x) + right * size, half(floor) - (show2.tall + up) * size];
      show2.pieces.forEach((one2) => put(left + one2.x * size, top + one2.y * size, one2.w * size, one2.h * size, one2.color));
    }
  };
};
var characterFrom = (name, colors, { pictures, animations, clawd }) => {
  const [first = ""] = Object.keys(pictures);
  const tall = Math.max(...Object.values(pictures).map((rows) => rows.length));
  const down = [0, -tall];
  const drawn3 = /* @__PURE__ */ new Map();
  const pictureOf2 = (key) => {
    const { [key]: rows = [] } = pictures;
    const its = drawn3.get(key) ?? { tall: rows.length, pieces: layersOf(rows).map((piece) => ({ ...piece, color: inkOf(piece.letter, colors) ?? INK })) };
    drawn3.set(key, its);
    return its;
  };
  const arrives = [{ show: first, takes: 1, at: down, jump: 0 }, { show: first, takes: PLAIN.up, at: [0, 0], jump: 0 }];
  const ends = {
    done: [{ show: first, takes: PLAIN.stays, jump: 0 }],
    failed: [{ show: first, takes: PLAIN.stays, jump: 0 }],
    leaves: [{ show: first, takes: PLAIN.down, at: down, jump: 0 }]
  };
  return {
    name,
    // Its pixels are half as large as his, as those of everything that a mini wears.
    ...animations && { mini: actorFrom({ arrives, ...ends, ...animations }, { goesOn: GOES_ON, plain: "working", first, size: 0.5, pictureOf: pictureOf2 }) },
    ...clawd && { his: actorFrom({ arrives, ...clawd }, { goesOn: HE_GOES_ON, plain: "idle", first, size: 1, pictureOf: pictureOf2 }) }
  };
};

// ../busy-clawd/hooks/json.ts
var Wrong = class extends Error {
};
var DEEPEST = 12;
var ESCAPED = { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "	" };
var RESERVED = ["__proto__", "constructor", "prototype"];
var readJson = (text) => {
  let at2 = text.startsWith("\uFEFF") ? 1 : 0;
  const wrong = (says2, where = at2) => {
    throw new Wrong(`line ${text.slice(0, where).split("\n").length}: ${says2}`);
  };
  const skip = () => {
    for (; ; ) {
      while (/\s/.test(text[at2] ?? "x")) at2 += 1;
      if (!text.startsWith("//", at2)) return text[at2];
      while (at2 < text.length && text[at2] !== "\n") at2 += 1;
    }
  };
  const string = () => {
    const from = at2;
    let all3 = "";
    for (at2 += 1; text[at2] !== '"'; at2 += 1) {
      const one2 = text[at2];
      if (one2 === void 0 || one2 === "\n") return wrong('the " at the end of a text is missing', from);
      if (one2 !== "\\") all3 += one2;
      else if (text[at2 + 1] === "u" && /^[\da-f]{4}$/i.test(text.slice(at2 + 2, at2 + 6))) {
        all3 += String.fromCharCode(parseInt(text.slice(at2 + 2, at2 + 6), 16));
        at2 += 5;
      } else {
        at2 += 1;
        all3 += ESCAPED[text[at2] ?? ""] ?? wrong("a \\ in a text has to be written \\\\");
      }
    }
    at2 += 1;
    return all3;
  };
  const list3 = (end, one2) => {
    const from = at2;
    at2 += 1;
    for (let next = skip(); next !== end; next = skip()) {
      if (next === void 0) return wrong(`the ${end} that belongs to this is missing`, from);
      one2();
      const after2 = skip();
      if (after2 === ",") at2 += 1;
      else if (after2 !== end) wrong(after2 === void 0 ? `the ${end} at the end is missing` : "there is a comma missing before this");
    }
    at2 += 1;
  };
  const value = (deep) => {
    const next = skip();
    if (deep > DEEPEST) return wrong("this goes too deep");
    if (next === '"') return string();
    if (next === "[") {
      const all3 = [];
      list3("]", () => all3.push(value(deep + 1)));
      return all3;
    }
    if (next === "{") {
      const all3 = /* @__PURE__ */ new Map();
      list3("}", () => {
        const from = at2;
        if (text[at2] !== '"') wrong('a name in " " is expected here');
        const key = string();
        if (RESERVED.includes(key) || all3.has(key)) wrong(all3.has(key) ? `“${plain(key)}” is there twice` : "nothing can have this name", from);
        if (skip() !== ":") wrong(`there is a : missing after “${plain(key)}”`);
        at2 += 1;
        all3.set(key, value(deep + 1));
      });
      return Object.fromEntries(all3);
    }
    const [word = ""] = /^[\w+.-]+/.exec(text.slice(at2, at2 + 40)) ?? [];
    if (word === "true" || word === "false" || word === "null") {
      at2 += word.length;
      return word === "null" ? null : word === "true";
    }
    if (!/^-?\d+(\.\d+)?$/.test(word)) return wrong(next === void 0 ? "something is missing at the end" : 'this is neither a text in " ", a number, nor a list');
    at2 += word.length;
    return Number(word);
  };
  const all2 = value(0);
  if (skip() !== void 0) wrong("there is something after the end");
  return all2;
};
var plain = (text, most = 30) => {
  const line = [...text.replace(/[\p{C}\p{Z}\s]+/gu, " ").trim()];
  return line.length > most ? `${line.slice(0, most - 1).join("")}…` : line.join("");
};

// ../busy-clawd/hooks/format.ts
var OWN2 = "own:";
var ownId = (file, pack = "") => OWN2 + [pack, file.replace(/\.json$/i, "")].flatMap((name) => name === "" ? [] : [name.normalize("NFC").trim().toLowerCase()]).join("/");
var isOwn = (id) => /^own:(?:[\p{L}\p{N} _-]{1,60}\/)?[\p{L}\p{N} _-]{1,60}$/u.test(id);
var packOf = (id) => !isOwn(id) ? null : id.includes("/") ? id.slice(OWN2.length, id.indexOf("/")) : "";
var DOT = { desktop: [1, 1], cli: [2, 4] };
var PLACES = ["eyes", "nose", "neck", "hand", "back"];
var MOMENTS = ["arrives", "working", "message", "clicked", "done", "failed", "walks", "leaves"];
var HIS_MOMENTS = ["idle", "working", "finish", "arrives", "thinking", "compacting", "stuck", "message", "clicked", "sleeps"];
var NEEDED = ["idle", "working", "finish"];
var WHENS = ["waiting", "finished"];
var COMES = ["below", "above", "grows"];
var PACES = ["smooth", "even", "faster", "slower"];
var LOOKS = ["open", "shut", "happy"];
var POSE = { lean: [-3, 3], dip: [-3, 4], walk: [-12, 12], mouth: [0, 5] };
var MOST_TEXT = 2e4;
var [MOST_PIECES, MOST_IN_THINGS] = [90, 150];
var [MOST_THINGS, MOST_STEPS] = [8, 200];
var MOST_SAID = 4;
var [HAT_LEFT, HAT_RIGHT, HAT_HIGH] = [6, 30, 10];
var [WIDE, WIDEST, COLLAR2] = [24, 30, 10];
var LASTS = { waiting: 110, finished: 30 };
var HOME = { waiting: 6, finished: 4 };
var [FROM_LEFT, TO_RIGHT] = [-24, 50];
var no = (where, says2) => {
  throw new Wrong(where === "" ? says2 : `${where} ${says2}`);
};
var list = (all2) => all2.join(", ");
var fieldsOf = (where, value, known2) => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return no(where, "has to be something in { }");
  const other2 = Object.keys(value).find((key) => !known2.includes(key));
  if (other2 !== void 0) no(where === "" ? "" : `${where}:`, `there is no “${plain(other2)}”${known2.length === 0 ? "" : `, only ${list(known2)}`}`);
  return value;
};
var numberIn = (where, value, [from, to]) => typeof value === "number" && value >= from && value <= to ? value : no(where, `has to be a number from ${from} to ${to}`);
var numbers = (where, value, limits, words2) => Array.isArray(value) && value.length === limits.length ? limits.map((limit, i) => numberIn(where, value[i], limit)) : no(where, `has to be ${words2}`);
var whole = (where, value, limits) => Math.round(numberIn(where, value, limits));
var oneOf = (where, value, all2) => all2.find((one2) => one2 === value) ?? no(where, `has to be one of ${list(all2)}`);
var isYes = (where, value) => typeof value === "boolean" ? value : no(where, "has to be true or false");
var together = (tasks) => {
  const wrong = [];
  const made2 = tasks.flatMap((task) => {
    try {
      return [task()];
    } catch (error) {
      if (!(error instanceof Wrong)) throw error;
      wrong.push(error.message);
      return [];
    }
  });
  if (wrong.length > 0) no("", [...wrong.slice(0, MOST_SAID), ...wrong.length > MOST_SAID ? [`and ${wrong.length - MOST_SAID} more like that`] : []].join(". "));
  return made2;
};
var given = (fields, key, make) => fields[key] === void 0 ? {} : { [key]: make(fields[key]) };
var nameOf = (value) => {
  const name = typeof value === "string" ? plain(value) : "";
  return name === "" ? no("", 'it needs a name, such as "name": "Beekeeper"') : name;
};
var colorsOf = (value = {}) => Object.fromEntries(
  Object.entries(fieldsOf("colors", value, Object.keys(Object(value)))).map(([letter2, color]) => {
    if (!/^[a-z\d]$/i.test(letter2)) no("colors:", `“${plain(letter2)}” has to be one letter or digit`);
    if (typeof color !== "string" || !/^#[\da-f]{6}$/i.test(color)) no(`colors: ${letter2}`, 'has to be a color such as "#f2bd4b"');
    return [letter2, String(color).toLowerCase()];
  })
);
var rowsOf = (where, value, colors, [least, most], highest, finest = MOST_PIECES, piecesOf3 = piecesIn) => {
  if (!Array.isArray(value) || value.length === 0) return no(where, 'has to be a list of rows, such as ["..rr..", ".rrrr."]');
  const rows = value.map((row, i) => typeof row === "string" ? row : no(`${where}, row ${i + 1}`, 'has to be a text in " "'));
  const [{ length: wide } = ""] = rows;
  if (rows.length > highest) no(where, `has ${rows.length} rows, and ${highest} is the most there is room for`);
  const lengths = rows.map(({ length }) => length);
  const usual = [...lengths].sort((one2, other2) => lengths.filter((n) => n === other2).length - lengths.filter((n) => n === one2).length)[0];
  const odd = lengths.flatMap((length, i) => length === usual ? [] : [`row ${i + 1} has ${length} letters`]);
  if (odd.length > 0) no(`${where}:`, `${list(odd)}, and ${rows.length === 2 ? "the other" : "the others have"} ${usual}`);
  rows.forEach((row, i) => {
    const other2 = [...row].find((letter2) => letter2 !== "." && inkOf(letter2, colors) === void 0);
    if (other2 !== void 0) no(`${where}, row ${i + 1}`, `has a “${plain(other2)}” in it, and there is no color for that`);
  });
  if (wide < least || wide > most) no(where, `is ${wide} wide, and it has to be ${least === most ? least : `${least} to ${most}`}`);
  if (rows.every((row) => /^\.*$/.test(row))) no(where, "has nothing in it");
  const { length: pieces } = piecesOf3(rows);
  if (pieces > finest) no(where, `is too fine: it comes to ${pieces} pieces, and ${finest} is the most. Use fewer colors and larger areas`);
  return rows;
};
var SLOTS = ["hat", "clothes", "accessory"];
var backOf = (where, value, colors, front) => {
  const [{ length: wide } = ""] = front;
  const back = rowsOf(where, value, colors, [wide, wide], front.length);
  return back.length === front.length ? back : no(where, `has ${back.length} rows and the front has ${front.length}`);
};
var inPixels = (rows, surface) => {
  const [across, down] = DOT[surface];
  return across === 1 && down === 1 ? rows : rows.flatMap((row) => Array(down).fill([...row].map((letter2) => letter2.repeat(across)).join("")));
};
var eyesOf = (where, value) => {
  const [from = 0, to = 0, top = 0, low = 0] = numbers(where, value, [[0, WIDE - 1], [0, WIDE - 1], [0, 15], [0, 15]], "four numbers: the first and the last column his eyes may be in, and the first and the last row, such as [2, 21, 3, 8]").map(Math.round);
  if (to - from < 13 || low - top < 3) no(where, "leaves them no room: they need 14 columns and 4 rows");
  return [from, to, top, low];
};
var hatOf = (value, colors) => {
  const fields = fieldsOf("hat", value, ["picture", "back", "down", "eyes"]);
  const down = whole("hat: down", fields.down ?? 1, [-3, 16]);
  const picture4 = rowsOf("hat", fields.picture ?? null, colors, [2, HAT_LEFT + HAT_RIGHT], HAT_HIGH + 16);
  if (picture4.length - down > HAT_HIGH) no("hat", `stands ${picture4.length - down} rows above his head, and ${HAT_HIGH} is the most there is room for. Take rows out, or have more of them come down over his head with "down"`);
  return { picture: picture4, down, ...given(fields, "back", (back) => backOf("hat: back", back, colors, picture4)), ...given(fields, "eyes", (eyes2) => eyesOf("hat: eyes", eyes2)) };
};
var CAP = { hat: [16, 4], mini: [6, 3] };
var capOf = (where, value, colors) => {
  const [wide, high] = CAP[where];
  const picture4 = rowsOf(where, fieldsOf(where, value, ["picture"]).picture ?? null, colors, [2, wide], high);
  if ((picture4[0]?.length ?? 0) % 2 === 1) no(where, `is ${picture4[0]?.length} wide. That has to be an even number, or it isn’t in the middle of the head`);
  return picture4;
};
var clothesOf = (value, colors) => {
  const fields = fieldsOf("clothes", value, ["picture", "back", "up", "sleeves", "eyes"]);
  const up = whole("clothes: up", fields.up ?? 0, [0, COLLAR2 + 6]);
  const picture4 = rowsOf("clothes", fields.picture ?? null, colors, [WIDE, WIDEST], up + COLLAR2);
  if ((picture4[0]?.length ?? 0) % 2 === 1) no("clothes", `are ${picture4[0]?.length} wide. That has to be an even number, or they aren’t in the middle of him`);
  return {
    picture: picture4,
    up,
    ...given(fields, "back", (back) => backOf("clothes: back", back, colors, picture4)),
    ...given(fields, "eyes", (eyes2) => eyesOf("clothes: eyes", eyes2)),
    ...given(fields, "sleeves", (letter2) => typeof letter2 === "string" && (letter2 === "" || inkOf(letter2, colors) !== void 0) ? letter2 : no("clothes: sleeves", 'has to be one letter with a color, or "" for none'))
  };
};
var ROOM = { eyes: [30, 16], nose: [20, 12], neck: [30, 14], hand: [10, 16], back: [9, 14] };
var accessoryOf = (value, colors) => {
  const fields = fieldsOf("accessory", value, ["on", "picture", "down"]);
  const on = oneOf("accessory: on", fields.on ?? null, PLACES);
  const [wide, high] = ROOM[on];
  return { on, picture: rowsOf("accessory", fields.picture ?? null, colors, [1, wide], high), down: whole("accessory: down", fields.down ?? 0, [-8, 8]) };
};
var cliCostumeOf = (all2) => {
  const { clothes: clothes3, accessory } = Object(all2);
  if (clothes3 !== void 0 || accessory !== void 0) no("", `in a terminal there are only hats, and no ${clothes3 === void 0 ? "accessories" : "clothes"}. For the app and VS Code this file goes into costumes-desktop`);
  const fields = fieldsOf("", all2, ["name", "colors", "hat", "mini"]);
  const [name, colors] = [nameOf(fields.name), colorsOf(fields.colors)];
  if (fields.hat === void 0) return no("", "there is nothing to wear in it: it needs a hat");
  return { name, colors, cap: { his: capOf("hat", fields.hat, colors), ...given(fields, "mini", (mini) => capOf("mini", mini, colors)) } };
};
var FIGURE = { pictures: 24, wide: 36, high: 44, pieces: 110, steps: 80 };
var TAKES = { arrives: 20, working: 300, message: 14, clicked: 30, done: 30, failed: 21, walks: 20, leaves: 15 };
var HE_TAKES = { idle: 300, working: 300, finish: 30, arrives: 40, thinking: 300, compacting: 300, stuck: 300, message: 30, clicked: 30, sleeps: 300 };
var figureStepOf = (where, value, names) => {
  const fields = fieldsOf(where, value, ["show", "takes", "at", "jump"]);
  return {
    show: names.find((name) => name === fields.show) ?? no(`${where}: show`, `has to be one of its pictures: ${list(names)}`),
    takes: numberIn(`${where}: takes`, fields.takes ?? null, [1, 100]),
    jump: numberIn(`${where}: jump`, fields.jump ?? 0, [0, 24]),
    ...given(fields, "at", (at2) => numbers(`${where}: at`, at2, [[-24, 24], [-FIGURE.high, 24]], "two numbers: how far to the right, and how far up"))
  };
};
var figureStepsOf = (where, value, names, isInside = false) => {
  if (!Array.isArray(value) || value.length === 0) return no(where, 'has to be a list of steps, such as [{ "show": "stand", "takes": 5 }]');
  return together(value.map((one2, i) => () => {
    const here = `${where}, step ${i + 1}`;
    if (Object(one2).repeat === void 0) return [figureStepOf(here, one2, names)];
    if (isInside) no(here, "is a repeat in a repeat");
    const fields = fieldsOf(here, one2, ["repeat", "steps"]);
    const again = figureStepsOf(here, fields.steps ?? null, names, true);
    return Array.from({ length: whole(`${here}: repeat`, fields.repeat ?? null, [1, 50]) }, () => again).flat();
  })).flat();
};
var animationsOf = (where, value, names, all2, takes2) => {
  const moments = fieldsOf(where, value, all2);
  return Object.fromEntries(
    together(
      all2.flatMap((is) => {
        const its = moments[is];
        return its === void 0 ? [] : [() => {
          const steps2 = figureStepsOf(`${where}: ${is}`, its, names);
          const took = steps2.reduce((sum, one2) => sum + one2.takes, 0);
          if (steps2.length > FIGURE.steps) no(`${where}: ${is}`, `has ${steps2.length} steps with all that is repeated, and ${FIGURE.steps} is the most`);
          if (took > takes2[is]) no(`${where}: ${is}`, `takes ${took} tenths of a second, and ${takes2[is]} is the most`);
          return [is, steps2];
        }];
      })
    )
  );
};
var characterOf2 = (value, colors) => {
  const fields = fieldsOf("character", value, ["pictures", "animations", "clawd"]);
  const named = Object.entries(fieldsOf("character: pictures", fields.pictures, Object.keys(Object(fields.pictures))));
  if (named.length === 0 || named.length > FIGURE.pictures) no("character: pictures", `are ${named.length}, and it needs 1 to ${FIGURE.pictures}`);
  const pictures = Object.fromEntries(together(named.map(([name, picture4]) => () => [name, rowsOf(`character: ${plain(name)}`, picture4, colors, [2, FIGURE.wide], FIGURE.high, FIGURE.pieces, layersOf)])));
  const names = Object.keys(pictures);
  if (fields.animations === void 0 && fields.clawd === void 0) no("character", "needs “animations” to take the place of a mini, or “clawd” to take his");
  const animations = fields.animations === void 0 ? void 0 : animationsOf("character", fields.animations, names, MOMENTS, TAKES);
  if (animations !== void 0 && animations.working === void 0) no("character: animations", "need “working”, which is what it does at its laptop");
  const clawd = fields.clawd === void 0 ? void 0 : animationsOf("character: clawd", fields.clawd, names, HIS_MOMENTS, HE_TAKES);
  const missing = clawd === void 0 ? [] : NEEDED.filter((is) => clawd[is] === void 0);
  if (missing.length > 0) no("character: clawd", `needs ${missing.map((is) => `“${is}”`).join(" and ")}: in his place it has to have “idle”, “working” and “finish”`);
  return { pictures, ...animations && { animations: { working: [], ...animations } }, ...clawd && { clawd: { idle: [], working: [], finish: [], ...clawd } } };
};
var costumeOf = (all2) => {
  const fields = fieldsOf("", all2, ["name", "colors", "hat", "clothes", "accessory", "character"]);
  const name = nameOf(fields.name);
  const colors = colorsOf(fields.colors);
  if (fields.character !== void 0) {
    if (SLOTS.some((slot) => fields[slot] !== void 0)) no("", "a character wears nothing: draw that in its pictures, or make a costume of it in a file of its own");
    return { name, colors, character: characterOf2(fields.character, colors) };
  }
  const parts = Object.assign({}, ...together([() => given(fields, "hat", (hat3) => hatOf(hat3, colors)), () => given(fields, "clothes", (clothes3) => clothesOf(clothes3, colors)), () => given(fields, "accessory", (one2) => accessoryOf(one2, colors))]));
  return Object.keys(parts).length === 0 ? no("", "there is nothing to wear in it: it needs a hat, clothes, an accessory or a character") : { name, colors, ...parts };
};
var MINIS = 5;
var memberOf = (where, value) => {
  if (typeof value === "string") return plain(value, 60);
  if (typeof value !== "object" || value === null) return no(where, 'has to be the name of a costume file, such as "beekeeper", or something such as { "hat": "Top hat", "clothes": "Suit" }');
  const fields = fieldsOf(where, value, SLOTS);
  return Object.assign({}, ...SLOTS.map((slot) => given(fields, slot, (name) => typeof name === "string" ? plain(name, 60) : no(`${where}: ${slot}`, 'has to be a name in " "'))));
};
var teamOf = (all2) => {
  const fields = fieldsOf("", all2, ["name", "team"]);
  const { him: him3, minis } = fieldsOf("team", fields.team, ["him", "minis"]);
  if (!Array.isArray(minis) || minis.length === 0 || minis.length > MINIS) return no("team: minis", `has to be a list of one to ${MINIS}`);
  return { name: nameOf(fields.name), him: memberOf("team: him", him3), minis: together(minis.map((mini, i) => () => memberOf(`team: mini ${i + 1}`, mini))) };
};
var thingOf = (name, value, colors, surface) => {
  const where = `things: ${name}`;
  const fields = fieldsOf(where, value, ["picture", "comes", "behind", "onHead"]);
  return {
    picture: inPixels(rowsOf(where, fields.picture ?? null, colors, [1, 40 / DOT[surface][0]], 36 / DOT[surface][1]), surface),
    comes: oneOf(`${where}: comes`, fields.comes ?? "below", COMES),
    isBehind: isYes(`${where}: behind`, fields.behind ?? false),
    isOnHead: isYes(`${where}: onHead`, fields.onHead ?? false)
  };
};
var spotOf = (where, value, { picture: picture4 }) => {
  if (value === "away") return value;
  if (!Array.isArray(value) || value.length < 2 || value.length > 3) return no(where, 'has to be "away", or where it goes, such as [30, 0]');
  const [x = null, y = null, flies = 0] = value;
  return [numberIn(`${where}: the first number`, x, [FROM_LEFT, TO_RIGHT - (picture4[0]?.length ?? 0)]), numberIn(`${where}: the second number`, y, [0, HEIGHT]), numberIn(`${where}: the third number`, flies, [0, 40])];
};
var PAIR = [-2, 9];
var stepOf = (where, value, things) => {
  const fields = fieldsOf(where, value, ["takes", "pace", "look", "eyes", "arms", "feet", "jump", ...Object.keys(POSE), "move"]);
  const moves = Object.entries(fieldsOf(`${where}: move`, fields.move ?? {}, Object.keys(things)));
  const pose = Object.keys(POSE).map((key) => given(fields, key, (one2) => numberIn(`${where}: ${key}`, one2, POSE[key])));
  return Object.assign(
    {
      takes: numberIn(`${where}: takes`, fields.takes ?? null, [1, LASTS.waiting]),
      pace: oneOf(`${where}: pace`, fields.pace ?? "smooth", PACES),
      jump: numberIn(`${where}: jump`, fields.jump ?? 0, [0, 12]),
      move: Object.fromEntries(moves.map(([name, spot]) => [name, spotOf(`${where}: ${name}`, spot, things[name])])),
      ...given(fields, "look", (look) => oneOf(`${where}: look`, look, LOOKS)),
      ...given(fields, "eyes", (eyes2) => numbers(`${where}: eyes`, eyes2, [[-3, 3], [-3, 3]], "two numbers, such as [3, 0] to look to the right")),
      ...given(fields, "arms", (arms) => numbers(`${where}: arms`, arms, [PAIR, PAIR], "two numbers, such as [0, 9] for his right arm up")),
      ...given(fields, "feet", (feet) => numbers(`${where}: feet`, feet, Array(4).fill([0, 3]), "four numbers, one for each foot"))
    },
    ...pose
  );
};
var stepsOf = (where, value, things, isInside = false) => {
  if (!Array.isArray(value) || value.length === 0) return no(`${where}s`, 'has to be a list of steps, such as [{ "takes": 5, "arms": [0, 9] }]');
  return together(value.map((one2, i) => () => {
    const here = `${where} ${i + 1}`;
    if (Object(one2).repeat === void 0) return [stepOf(here, one2, things)];
    if (isInside) no(here, "is a repeat in a repeat");
    const fields = fieldsOf(here, one2, ["repeat", "steps"]);
    const again = stepsOf(`${here}, step`, fields.steps, things, true);
    return Array.from({ length: whole(`${here}: repeat`, fields.repeat ?? null, [1, 50]) }, () => again).flat();
  })).flat();
};
var actOf = (surface) => (all2) => {
  const fields = fieldsOf("", all2, ["name", "when", "colors", "things", "steps"]);
  const name = nameOf(fields.name);
  const when = oneOf("when", fields.when ?? null, WHENS);
  const colors = colorsOf(fields.colors);
  const named = Object.entries(fieldsOf("things", fields.things ?? {}, Object.keys(Object(fields.things))));
  if (named.length > MOST_THINGS) no("things", `are ${named.length}, and ${MOST_THINGS} is the most`);
  const things = Object.fromEntries(together(named.map(([key, thing2]) => () => [plain(key), thingOf(plain(key), thing2, colors, surface)])));
  const pieces = Object.values(things).reduce((sum, { picture: picture4 }) => sum + piecesIn(picture4).length, 0);
  if (pieces > MOST_IN_THINGS) no("things", `are too fine together: they come to ${pieces} pieces, and ${MOST_IN_THINGS} is the most`);
  const steps2 = stepsOf("step", fields.steps, things);
  if (steps2.length > MOST_STEPS) no("steps", `are ${steps2.length} with all that is repeated, and ${MOST_STEPS} is the most`);
  const took = steps2.reduce((sum, { takes: takes2 }) => sum + takes2, 0) + HOME[when];
  if (took > LASTS[when]) no("steps", `take ${took} tenths of a second with his way back, and ${LASTS[when]} is the most for "${when}"`);
  return { name, when, colors, things, steps: steps2 };
};
var found = (make) => (text) => {
  try {
    if (text.length > MOST_TEXT) no("", `it is too long: ${text.length} characters, and ${MOST_TEXT} is the most`);
    return { is: make(readJson(text)) };
  } catch (error) {
    return { wrong: error instanceof Wrong ? error.message : "nobody can make sense of it" };
  }
};
var costumeFrom = found(costumeOf);
var wearableOf = (make) => found((all2) => Object.hasOwn(Object(all2), "team") ? teamOf(all2) : make(all2));
var [wearables, acts] = [{ desktop: wearableOf(costumeOf), cli: wearableOf(cliCostumeOf) }, { desktop: found(actOf("desktop")), cli: found(actOf("cli")) }];
var wearableFrom = (text, surface = "desktop") => wearables[surface](text);
var isTeam = (one2) => Object.hasOwn(one2, "minis");
var actFrom = (text, surface = "desktop") => acts[surface](text);
var FAST = 9;
var hintsForAct = ({ things, steps: steps2 }) => {
  const at2 = /* @__PURE__ */ new Map();
  const fast = steps2.flatMap(
    ({ takes: takes2, move: move2 }, i) => Object.entries(move2).flatMap(([name, spot]) => {
      const [was, high] = [at2.get(name), things[name]?.picture.length ?? 0];
      if (spot === "away") at2.delete(name);
      else at2.set(name, [spot[0], spot[1]]);
      const [x, y] = spot === "away" ? was ?? [0, 0] : [spot[0], spot[1]];
      const far = was === void 0 || spot === "away" ? things[name]?.comes === "above" ? HEIGHT - y : things[name]?.comes === "grows" ? high : y + high : Math.hypot(x - was[0], y - was[1]) + 2 * spot[2];
      return far / takes2 > FAST ? [`In step ${i + 1} (each repeat counted out) “${name}” goes ${Math.round(far)} pixels in ${takes2} tenths of a second, which looks like a jump: give it ${Math.ceil(far / FAST)} or more.`] : [];
    })
  );
  const unused = Object.keys(things).filter((name) => !steps2.some(({ move: move2 }) => Object.hasOwn(move2, name)));
  return [...new Set(fast)].slice(0, 3).concat(unused.map((name) => `“${name}” is never there: a step has to "move" it somewhere.`));
};

// ../busy-clawd/hooks/wardrobe.ts
var JACKET = "#3f4c6b";
var LAPEL = "#56658a";
var KNOT2 = "#9c2430";
var COLLAR3 = 10;
var suit = (x, y, h) => within(x, y + COLLAR3, x + 24, y + h, () => {
  const top = y + COLLAR3;
  r(x, top, 24, 20, JACKET);
  const at2 = x + paint.turned;
  times(3, (i) => {
    r(at2 + 8 + i, top + i * 2, 8 - i * 2, 2, PAPER);
    r(at2 + 7 + i, top + i * 2, 1, 2, LAPEL);
    r(at2 + 16 - i, top + i * 2, 1, 2, LAPEL);
  });
  if (dressed.isTied === true) return;
  r(at2 + 11, top, 2, 5, RED);
  r(at2 + 11, top + 2, 2, 1, KNOT2);
  r(at2 + 10, top + 5, 4, 2, RED);
});
var sleeve2 = (x, y, isRight) => r(isRight ? x + 1 : x + 2, y, 2, 4, JACKET);
var santa = (x, y) => {
  edge(x + 11, y - 1, 13, 2);
  r(x + 13, y - 4, 9, 3, RED);
  r(x + 15, y - 6, 7, 2, RED);
  r(x + 18, y - 8, 5, 2, RED);
  edge(x + 22, y - 8, 3, 3);
  r(x + 22, y - 8, 3, 3, PAPER);
  r(x + 11, y - 1, 13, 2, PAPER);
};
var piecesOf = (hat3) => drawnBy(() => hat3(0, HEIGHT / 2)).map(([x, y, w, h, color]) => [x, y - HEIGHT / 2, w, h, color]);
var reach = (pieces, from = Number.NEGATIVE_INFINITY, to = Number.POSITIVE_INFINITY) => Math.max(0, ...pieces.filter(([x, , w]) => x < to && x + w > from).map(([, y]) => Math.floor(-y)));
var LEAST = 4;
var FOREHEAD = 2;
var squash = (x, y, pieces, room) => {
  const top = Math.max(...pieces.map(([, at2]) => -at2));
  const hangs2 = Math.max(0, ...pieces.filter(([left, , w]) => left < 21 && left + w > 3).map(([, at2, , h]) => Math.floor(at2 + h)));
  const low = 1 + Math.max(0, Math.min(FOREHEAD, FOREHEAD + 1 - hangs2, LEAST - 1 - room));
  const to = (at2) => half(at2 >= 1 ? at2 + low - 1 : low - (1 - at2) * (room + low) / (top + 1));
  pieces.forEach(([left, at2, w, h, color]) => put(x + left, y + to(at2), w, Math.max(0.5, to(at2 + h) - to(at2)), color));
};
var WARDROBE = {
  hat: { santa: { name: "Santa hat", draw: santa }, ...Object.fromEntries(Object.entries(HATS).map(([key, { draw, ...rest }]) => [key, { ...rest, draw: (x, y) => draw(x, y, 0) }])) },
  clothes: { suit: { name: "Suit", body: suit, arm: sleeve2 }, ...CLOTHES },
  accessory: ACCESSORIES,
  character: CHARACTERS
};
var SLOTS2 = ["hat", "clothes", "accessory", "character"];
var THERE_IS = { hat: Object.keys(WARDROBE.hat), clothes: Object.keys(WARDROBE.clothes), accessory: Object.keys(WARDROBE.accessory) };
var NOTHING = {};
var lookFrom = (kept) => {
  const names = Object(kept);
  const worn2 = SLOTS2.flatMap((slot) => typeof names[slot] === "string" && (Object.hasOwn(WARDROBE[slot], names[slot]) || isOwn(names[slot])) ? [{ [slot]: names[slot] }] : []);
  return worn2.length === 0 ? NOTHING : Object.assign({}, ...worn2);
};
var placed = (kept, isThere2) => {
  const { character, ...look } = lookFrom(kept);
  if (character === void 0) return look;
  if (!Object.hasOwn(CHARACTERS, character) || isThere2({ character })) return { character };
  return Object.keys(look).length > 0 ? look : NOTHING;
};
var hisFrom = (kept) => placed(kept, (look) => hisCharacterOf(look) !== void 0);
var minisFrom = (kept) => placed(kept, (look) => characterOf(look) !== void 0);
var everyoneFrom = (kept) => {
  const { him: him3, minis } = Object(kept);
  const [a, b, c, d, e] = Array.isArray(minis) ? minis : [];
  return { him: hisFrom(him3 ?? (minis === void 0 ? kept : void 0)), minis: [minisFrom(a), minisFrom(b), minisFrom(c), minisFrom(d), minisFrom(e)] };
};
var NOBODY = { him: NOTHING, minis: [NOTHING, NOTHING, NOTHING, NOTHING, NOTHING] };
var isSameLook = (one2, other2) => one2 === other2 || SLOTS2.every((slot) => one2[slot] === other2[slot]);
var isSameEveryone = (one2, other2) => isSameLook(one2.him, other2.him) && one2.minis.every((look, i) => isSameLook(look, other2.minis[i] ?? NOTHING));
var MOST_FAVOURITES = 24;
var favouritesFrom = (kept) => (Array.isArray(kept) ? kept : []).map(everyoneFrom).filter((one2, i, all2) => !isSameEveryone(one2, NOBODY) && all2.findIndex((other2) => isSameEveryone(one2, other2)) === i).slice(0, MOST_FAVOURITES);
var find2 = (shelf, name) => name !== void 0 && Object.hasOwn(shelf, name) ? shelf[name] : void 0;
var fitted2 = 0;
var refit = () => void (fitted2 += 1);
var once = (work) => {
  let [fine, coarse] = [/* @__PURE__ */ new WeakMap(), /* @__PURE__ */ new WeakMap()];
  let made2 = 0;
  return (of2) => {
    if (made2 !== fitted2) [fine, coarse, made2] = [/* @__PURE__ */ new WeakMap(), /* @__PURE__ */ new WeakMap(), fitted2];
    const known2 = paint.isCoarse ? coarse : fine;
    const was = known2.get(of2) ?? work(of2);
    known2.set(of2, was);
    return was;
  };
};
var COLLARED = [0, 24, COLLAR3];
var isAtCollar = (view = COLLARED) => view[2] >= COLLAR3 - 2 && view[2] <= COLLAR3;
var between = (views) => views.reduce((one2, other2) => one2 === void 0 || other2 === void 0 ? one2 ?? other2 : [Math.max(one2[0], other2[0]), Math.min(one2[1], other2[1]), Math.min(one2[2], other2[2]), Math.max(one2[3] ?? 0, other2[3] ?? 0)], void 0);
var APART = 14;
var spanOf = once((face) => {
  const pieces = piecesOf((x, y) => face(x, y, APART));
  return [Math.min(...pieces.map(([x]) => x)), Math.min(6, Math.max(...pieces.map(([x, , w]) => x + w)) - APART)];
});
var beardOf = once((face) => Math.max(...piecesOf((x, y) => face(x, y, APART)).map(([, y, , h]) => y + h)));
var staysOn = (face, left, gap2) => {
  if (paint.turned !== 0) return left;
  const [before, after2] = spanOf(face);
  const side = paint.head[0];
  return Math.max(side - before, Math.min(side + 24 + paint.wider - gap2 - after2, left));
};
var piecesHeld = once((extra) => piecesOf((x, y) => extra.over?.(x + 2, y, y)));
var hatOf2 = once(({ draw }) => piecesOf(draw));
var hoodOf = once((garment) => piecesOf((x, y) => garment.body(x, y, 16)).filter(([, y]) => y < 0));
var fitOf = (hasHat) => once((look) => {
  const { clothes: clothes3 = "", accessory = "", hat: under = "" } = look;
  const garment = paint.isCoarse ? void 0 : find2(WARDROBE.clothes, look.clothes);
  const extra = paint.isCoarse ? void 0 : find2(WARDROBE.accessory, look.accessory);
  const hat3 = !hasHat ? void 0 : find2(paint.isCoarse ? CAPS : WARDROBE.hat, look.hat);
  const line = lineAround(accessory, clothes3, hat3 && under);
  const view = between([garment && (garment.view ?? COLLARED), extra?.view, hat3?.view]);
  const reaches3 = extra?.mouth ?? view?.[2];
  const mouth = reaches3 === Infinity ? void 0 : reaches3;
  const its = hat3 === void 0 ? [] : hatOf2(hat3);
  const all2 = [...its, ...garment === void 0 ? [] : hoodOf(garment)];
  const holds2 = extra?.over === void 0 ? [] : piecesOf((x, y) => extra.over?.(x, y, y + 8));
  return {
    garment,
    extra,
    hat: hat3,
    line,
    view,
    mouth,
    // Up above a collar there is no room for his mouth under what is on his face, nor in his beard under the rim of a helmet, so that stays shut.
    isCovered: extra?.isSealed === true || mouth !== void 0 && (extra?.isOnMouth === true || mouth > (hat3?.view?.[2] ?? Infinity)),
    isSealed: extra?.isSealed === true || hat3?.isSealed === true,
    its,
    held: reach(holds2) > 0 ? (from, to) => reach(holds2, from, to) : void 0,
    tall: reach(its),
    low: Math.max(0, ...its.map(([, y, , h]) => y + h)),
    top: all2.length === 0 ? void 0 : { tall: reach(all2), over: (from, to) => reach(all2, from, to), isOnEars: hat3?.isSealed === true || its.some(([x, y, , h]) => x < 0 && y + h > 3) }
  };
});
var [hatted, hatless] = [fitOf(true), fitOf(false)];
var sleeves = [];
var shoulders;
var dress = (look = NOTHING, cap2 = 0) => {
  for (const key in dressed) delete dressed[key];
  paint.isLetGo = false;
  sleeves = [];
  shoulders = void 0;
  if (isSameLook(look, NOTHING)) return;
  const hasNightcap = look.hat === "nightcap";
  const gone = hasNightcap ? 0 : Math.min(1, cap2 / 0.8);
  const { garment, extra, hat: hat3, line, view, mouth, isCovered, isSealed, its, held, tall, low, top } = (gone < 1 ? hatted : hatless)(look);
  Object.assign(dressed, { isCovered, isSealed, isTied: extra?.isTied === true, hasNightcap, ...view && { view }, ...mouth !== void 0 && { mouth }, ...held && { held }, ...paint.isCoarse && look.hat !== void 0 && Object.hasOwn(CAPS, look.hat) && { isTakenOff: true, ...cap2 < OFF_BY && { cap: CAPS[look.hat]?.tall } } });
  let floor;
  dressed.arm = (x, y, isRight) => {
    const { length } = paint.parts;
    if (!isRight) floor = y;
    garment?.arm?.(x, y, isRight);
    if (paint.parts.length > length) sleeves.push([length, paint.parts.length - length]);
  };
  dressed.hang = (x, y, isRight) => drawnBy(() => garment?.arm?.(20, 20, isRight)).forEach(([left, top2, w, h, color]) => put(x + half((top2 - 20) * 1.25), y + (isRight ? left - 21 : 24 - left - w), half(h * 1.25), w, color));
  const { face, over } = extra ?? {};
  if (face !== void 0) {
    dressed.beard = beardOf(face);
    dressed.face = (left, y, gap2) => {
      const apart = Number.isInteger(gap2) ? gap2 : Math.round(left + gap2) - Math.round(left);
      lined(() => face(staysOn(face, Math.round(left), apart), Math.round(y), apart), line);
    };
  }
  if (over !== void 0 && extra?.isHeld !== true) dressed.over = () => over(paint.head[0], paint.head[1], floor ?? paint.head[1] + 8);
  if (over !== void 0 && extra?.isHeld === true) {
    const arm = () => [paint.head[0] - 2, floor ?? paint.head[1] + 8];
    dressed.over = () => {
      if (paint.isAside !== true && paint.isLetGo !== true) over(arm()[0] + 2, paint.head[1], arm()[1]);
    };
    dressed.hold = (x, y) => {
      if (paint.isLetGo !== true) over(x + 4, paint.head[1], y - paint.shrug);
    };
    dressed.falls = (u, at2, from = arm()) => tipping(piecesHeld(extra), u, from, at2);
  }
  const draw = (x, y) => {
    if (hat3 === void 0 || hat3.tall !== void 0 && dressed.cap === void 0) return;
    if (dressed.cap !== void 0) {
      const [left, high] = settled(x, y);
      if (high < y) put(left, high, 24, y - high, CLAY);
      return hat3.draw(left, high - STEP * Math.round(ease(cap2, 0, OFF_BY) * (high + half(paint.drop)) / STEP));
    }
    const room = y + half(paint.drop);
    if (gone > 0) {
      within(x - 12, y - HEIGHT, x + 36, y, () => hat3.draw(x, y + Math.round(tall * gone)));
      within(x - 12, y, x + 36, y + Math.round(low * (1 - gone)), () => hat3.draw(x, y));
    } else if (room < tall) squash(x, y, its, room);
    else hat3.draw(x, y);
  };
  if (top !== void 0) dressed.hat = { x: 0, y: 0, draw, ...top };
  dressed.body = (x, y, h) => {
    const left = x + half(paint.origin);
    shoulders = [y + COLLAR3 + half(paint.drop), left, left + 24 + paint.wider];
    if (paint.lid !== void 0) floor = paint.lid;
    const under = (begins, draw2) => {
      if (paint.sunk === void 0 || begins === void 0 || !isAtCollar(begins)) return draw2(y, h);
      const [collar, down] = paint.sunk;
      const slips = collar - y - COLLAR3;
      within(-WIDTH, collar - Math.round((COLLAR3 - begins[2]) * (1 - down)), 2 * WIDTH, HEIGHT, () => draw2(y + slips + Math.round((COLLAR3 - begins[2]) * down), h - slips));
    };
    if (garment !== void 0) cutFor(x, () => under(garment.view ?? COLLARED, (at2, high) => garment.body(x, at2, high)));
    if (extra?.body !== void 0) cutFor(x, () => under(extra.view, (at2, high) => lined(() => extra.body?.(x, at2, high), line)));
    const on = x + Math.round(paint.wider / 2);
    if (dressed.hat !== void 0) Object.assign(dressed.hat, { x: on, y });
    draw(on, y);
    dressed.over?.();
  };
};
var sew = () => {
  if (shoulders === void 0) return;
  const [high, left, right] = shoulders;
  for (const [at2, count] of sleeves.reverse()) {
    const [x, y, w, h, color] = paint.parts[at2] ?? [0, HEIGHT, 0, 0, CLAY];
    const from = Math.max(x < left ? x : right, 0);
    const wide = (x < left ? left : x + w) - from;
    const long = Math.min(HEIGHT, high) - (y + h);
    if (long <= 0 || wide <= 0) continue;
    const more = [[from, y + h, wide, long, color]];
    const white = paint.parts.slice(at2, at2 + count).find((part) => part[4] === PAPER);
    if (color === LINE && white !== void 0) more.push([from + (x < left ? 0.5 : 0), y + h - 0.5, wide - 0.5, long + 0.5, PAPER]);
    const [stripe, next] = paint.parts.slice(at2, at2 + count).filter((part) => part[2] === w && part[3] === 1);
    if (stripe !== void 0 && next !== void 0 && next[1] > stripe[1]) {
      const apart = next[1] - stripe[1];
      for (let row = next[1] + apart; row < y + h + long; row += apart) if (row >= y + h) more.push([from, row, wide, 1, stripe[4]]);
    }
    paint.parts.splice(at2 + count, 0, ...more);
  }
  sleeves = [];
};

// ../busy-clawd/hooks/arrivals.ts
var arc = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var along = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
var tallest = () => dressed.hat?.tall ?? 0;
var hidden = () => 20 + tallest();
var him2 = ({ down = 0, squash: squash2 = 0, arms = 0, wave: wave3 = 0, look = "open", ex = 0, ey = 0 } = {}) => {
  paint.drop += down;
  legs(12, 44);
  stub(8, 36 - arms + squash2);
  stub(35, 36 - arms - wave3 + squash2, true);
  body(12, 28 + squash2, 16 - squash2);
  eyes(16 + ex, 32 + squash2 + ey, look, 14);
  paint.drop -= down;
};
var popsUp = (t) => ({ down: hidden() * (1 - ease(t, 0, 7)) - 4 * arc(t, 5, 13), squash: 3 * arc(t, 12, 18) });
var PEEKING = 11;
var climbsUp = (t) => {
  const grip = 3 * ease(t, 0, 4) * (1 - along(t, 33, 36));
  if (t >= 9) {
    const hop2 = 3 * arc(t, 34, 43);
    const down = t < 32 ? hidden() - (hidden() - PEEKING) * ease(t, 9, 14) : PEEKING * (1 - ease(t, 32, 39)) - hop2;
    const squash2 = 3 * arc(t, 42, 49) + 1.5 * arc(t, 28, 33);
    const [ex, look] = [t >= 16 && t < 22 ? -3 : t >= 24 && t < 30 ? 3 : 0, t >= 22 && t < 24 ? "shut" : "open"];
    if (t > 33) him2({ down, squash: squash2, arms: hop2, ex, look });
    else {
      paint.drop += down;
      body(12, 28 + squash2, 16 - squash2);
      eyes(16 + ex, 32 + squash2, look, 14);
      paint.drop -= down;
    }
  }
  if (grip > 0) [6, 37].forEach((x) => r(x, 48 - grip, 5, 3, HAND));
};
var dropsIn = (t) => {
  him2({ down: t < 9 ? -50 * (1 - along(t, 0, 9) ** 2) : -5 * arc(t, 14, 22), squash: 6 * arc(t, 8, 15) + 2.5 * arc(t, 21, 27), arms: t < 9 ? 5 : 0, look: t >= 9 && t < 15 ? "shut" : "open" });
  const late2 = t - 9;
  if (late2 < 0 || late2 > 7) return;
  for (const side of [-1, 1]) {
    r(24 + side * (17 + late2 * 1.3) - 1, 46 - late2 * 0.35, late2 < 3 ? 2 : 1, late2 < 3 ? 2 : 1, LINE);
    r(24 + side * (14 + late2 * 0.7) - 1, 44 - late2 * 0.7, 1, 1, LINE);
  }
};
var switchesOn = (t) => {
  if (t < 8) {
    const wide = 2 + 30 * ease(t, 2, 7);
    return r(24 - wide / 2, 36, wide, 1, PAPER);
  }
  const open = ease(t, 8, 14);
  const [top, low] = [36 - (8 + tallest()) * open, 37 + 11 * open];
  within(-12, top, 84, low, () => him2({ look: t < 21 || t >= 25 && t < 27 ? "shut" : "open" }));
  if (open < 1) [top, low - 1].forEach((y) => r(8, y, 32, 1, PAPER));
};
var comesInALift = (t) => {
  const up = ease(t, 0, 12) * (1 - ease(t, 44, 56));
  const [low, open] = [44 * (1 - up), ease(t, 18, 27)];
  const lift2 = (draw) => {
    paint.drop += low;
    draw();
    paint.drop -= low;
  };
  lift2(() => {
    r(2, 4, 44, 44, GRAY);
    r(5, 9, 38, 39, INK);
    r(20, paint.isCoarse ? 4 : 5, 8, paint.isCoarse ? 5 : 2, t < 13 ? RED : GREEN);
  });
  const door = Math.round(19 * (1 - open));
  if (door === 0) him2({ look: t >= 29 && t < 31 ? "shut" : "open", arms: 4 * arc(t, 32, 42) });
  else within(5 + door, -20, 43 - door, 60, () => him2());
  if (door > 0) {
    lift2(() => {
      r(5, 9, door, 39, PALE);
      r(43 - door, 9, door, 39, PALE);
      if (door > 2) [4 + door, 43 - door].forEach((x) => r(x, 9, 1, 39, LINE));
    });
  }
};
var popsUpAndWaves = (t) => {
  const up = ease(t, 13, 17) * (1 - ease(t, 34, 38));
  him2({ ...popsUp(t), wave: up * (9 + 1.5 * Math.sin((t - 15) * 0.9)), look: up > 0.5 ? "happy" : "open" });
};
var springsUp = (t) => {
  const x = paint.isCoarse && t >= 33.75 ? 0 : (hidden() + 1) * Math.exp(-t / 12) * Math.cos(Math.PI * t / 7.5);
  const up = x < 0 ? Math.min(11, -x) : 0;
  if (up > 1) for (let y = 0; y < up + 1; y += 2) r(19 + y / 2 % 2 * 2, 47 - y, 8, 1, y % 4 === 0 ? GRAY : LINE);
  him2({ down: t <= 7 && x > 0 ? x : -up, squash: t > 7 && x > 0 ? Math.min(6, x) : 0, arms: Math.min(6, up * 0.8), look: up > 5 ? "happy" : "open" });
};
var sprouts = (t) => {
  const down = hidden() * (1 - ease(t, 22, 31)) - 3 * arc(t, 28, 38);
  const squash2 = 2.5 * arc(t, 37, 43);
  const small2 = 1 - ease(t, 47, 53);
  if (t > 21) him2({ down, squash: squash2, ey: t > 38 && t < 47 ? -2 : 0, look: t > 45 && t < 48 ? "shut" : "open" });
  const foot = t > 21 ? Math.min(48, 28 + squash2 - tallest() + down) : 48;
  const tall = 7 * ease(t, 0, 7) * small2;
  if (tall < 1) return;
  const sway = t > 12 && t < 23 ? Math.round(Math.sin(t * 0.9) * 1.2) : 0;
  r(23, foot - tall, 2, tall, GREEN);
  const wide = Math.round(5 * ease(t, 6, 12) * small2);
  if (wide < 1) return;
  r(23 - wide + sway, foot - tall - 1, wide, 2, MINT);
  r(25 + sway, foot - tall - 2, wide, 2, GREEN);
  if (wide > 3 && !paint.isCoarse) {
    r(22 - wide + sway, foot - tall - 2, 2, 2, MINT);
    r(24 + wide + sway, foot - tall - 3, 2, 2, GREEN);
  }
};
var SLABS = [[44, 48], [40, 44], [36, 40], [32, 36], [-20, 32]];
var buildsUp = (t) => {
  if (t >= 27) return him2({ squash: paint.isCoarse ? 0 : 2 * arc(t, 31, 37), look: t < 31 ? "shut" : "open" });
  SLABS.forEach(([top, low], i) => {
    const near2 = along(t, i * 5, i * 5 + 4);
    if (near2 === 0) return;
    const off = Math.round(-8 * (1 - near2 * near2));
    paint.drop += off;
    within(-12, top, 84, low, () => him2({ look: "shut" }));
    paint.drop -= off;
  });
};
var BOX = { side: "#c49a66", lid: "#a5784a", print: "#8f6a41" };
var isDelivered = (t) => {
  const up = 18 * ease(t, 0, 7) * (1 - ease(t, 42, 51));
  const rim = 48 - up;
  if (t >= 22) {
    const down = Math.round(hidden() * (1 - ease(t, 22, 29)) - 9 * ease(t, 26, 30) * (1 - ease(t, 42, 50)));
    const how = { down, squash: 2 * arc(t, 29, 35) + 2 * arc(t, 49, 55), look: t < 40 ? "happy" : "open" };
    if (up === 0) him2(how);
    else {
      within(-12, -40, 84, Math.round(rim) - down, () => him2(how));
      dress();
    }
  }
  if (up === 0) return;
  const shake = t > 9 && t < 20 ? Math.round(Math.sin(t * 1.7) * 1.4) : 0;
  if (t >= 21) [3, 38].forEach((x) => r(x, rim - 1, 7, 2, BOX.lid));
  else r(9 + shake, rim - 1, 30, 1, BOX.lid);
  r(10 + shake, rim, 28, up, BOX.side);
  r(10 + shake, rim, 28, 2, BOX.lid);
  r(22 + shake, rim, 4, 7, PAPER);
  r(14 + shake, rim + 11, 5, 1, BOX.print);
  r(14 + shake, rim + 13, 3, 1, BOX.print);
};
var LONG = 0.4;
var ARRIVE = {
  id: "arrive",
  title: "Turning up",
  when: "When a session starts, or is switched on again",
  mayBeNone: true,
  without: "He is simply there.",
  turns: [
    { id: "climb", name: "Climbs up", lasts: 51, draw: climbsUp },
    { id: "drop", name: "Drops in", lasts: 29, still: 11, draw: dropsIn },
    { id: "switch", name: "Switches on", lasts: 30, still: 11, draw: switchesOn },
    { id: "lift", name: "Comes up in a lift", lasts: 58, still: 24, share: LONG, draw: comesInALift },
    { id: "wave", name: "Pops up and waves", lasts: 40, still: 23, draw: popsUpAndWaves },
    { id: "spring", name: "Springs up", lasts: 44, still: 8, draw: springsUp },
    { id: "sprout", name: "Sprouts", lasts: 55, still: 34, share: LONG, draw: sprouts },
    { id: "build", name: "Builds up", lasts: 39, still: 17, draw: buildsUp },
    { id: "parcel", name: "Is delivered", lasts: 57, still: 32, share: LONG, draw: isDelivered }
  ]
};
var ARRIVALS = ARRIVE.turns;
var nextArrival = (last2, chosen = {}) => pickPlace(ARRIVE, chosen, typeof last2 === "number" ? ARRIVALS[last2]?.id : String(last2));
var arrive = (which, t) => ARRIVALS[which]?.draw(t);

// ../busy-clawd/hooks/minis.ts
var COLLAR4 = 5;
var none = () => void 0;
var hat2 = (low, ...rows) => {
  const draw = picture(...rows);
  return (x, top) => draw(x - 1, top + low - rows.length);
};
var clothes2 = (...rows) => {
  const draw = picture(...rows);
  return (x, top) => draw(x, top + COLLAR4);
};
var SMALL_HATS = {
  santa: hat2(1, ".......rrr....", ".....rrrrrr...", "....rrrrr.ww..", "....rrrrr.ww..", "..wwwwwwwwww.."),
  year: hat2(1, ...smallYearBand(YEAR)),
  // The bobble has to stay closer to it than his.
  nightcap: hat2(2, "...bbbbbb.....", "..bbbbbbbbb...", ".bbbbbbbbbbb..", "bbbbbbbbbbbb..", "bbWWWWWWWWWWWW", "ww............", "ww............"),
  clock: hat2(1, "...rr....rr...", "....oooooo....", "...oWWkkWWo...", "...oWWWkWWo...", "....oooooo....")
};
var SUIT2 = clothes2("nnnWWWWWWnnn", "nnnnWrrWnnnn", "nnnnnrrnnnnn", "nnnnnrrnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn");
var OPEN_SUIT = clothes2("nnnWWWWWWnnn", "nnnnWWWWnnnn", "nnnnnWWnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn");
var SMALL_SLEEVES = { suit: sleeve("n") };
var officeSuit = (suit2) => {
  const rows = ["jjlWWttWWljj", "jjllWttWlljj", "jjjlWttWljjj", "jjjjlttljjjj", "jjjjjlljjjjj", "jjjjjjjjjjjj"];
  const [tied, open] = [pictureIn(rows, inksOf(suit2)), pictureIn(rows, inksOf(suit2, true))];
  return (x, top) => (dressed.isTied === true ? open : tied)(x, top + COLLAR4);
};
var SMALL_CLOTHES = {
  suit: (x, top) => (dressed.isTied === true ? OPEN_SUIT : SUIT2)(x, top),
  ...Object.fromEntries(Object.entries(SUITS).map(([id, suit2]) => [id, officeSuit(suit2)])),
  hivis: clothes2("LLyLxxxxLyLL", "LLyLLLLLLyLL", "yyyyyyyyyyyy", "LLyLLLLLLyLL", "LLyLLLLLLyLL", "LLyLLLLLLyLL"),
  sheriff: clothes2("TTThhhhTToTT", "TTThhhhToooT", "TTThhhhToToT", "TTThhhhTTTTT", "TTThhhhTTTTT", "TTThhhhTTTTT"),
  hawaii: clothes2("qqqqxxxxqqqq", "qWqqqqqqqoqq", "qqqqoqqqqqqq", "qqqqqqqWqqqq", "qqqqqqqqqqqq", "qqWqqqqqqoqq"),
  breton: clothes2("WWWWWWWWWWWW", "nnnnnnnnnnnn", "WWWWWWWWWWWW", "nnnnnnnnnnnn", "WWWWWWWWWWWW", "nnnnnnnnnnnn"),
  christmas: clothes2("rrrrrrrrrrrr", "WrWrWrWrWrWr", "rrrrrrrrrrrr", "gggggggggggg", "rrrrrrrrrrrr", "rrrrrrrrrrrr"),
  football: clothes2("uuuuxxxxuuuu", "uuuWuWWWuuuu", "uuuWuWuWuuuu", "uuuWuWWWuuuu", "uuuuuuuuuuuu", "uuuuuuuuuuuu"),
  pyjamas: clothes2(...Array(6).fill("bpbpbppbpbpb"))
};
var wings = (...rows) => {
  const [left, right] = [picture(...rows), picture(...rows.map((row) => [...row].reverse().join("")))];
  return (x, top) => onMini(x, top, () => {
    left(-(rows[0]?.length ?? 0), 0);
    right(24, 0);
  });
};
var nose2 = (...rows) => {
  const draw = picture(...rows);
  return (eye, y) => draw(eye + 4 - (rows[0]?.length ?? 0) / 2, y + 1);
};
var SMALL_ACCESSORIES = {
  wings: { body: wings("ww...", "wwww.", "wwwww", ".wwww", ".wwww", "..www") },
  bat: { body: wings("v.....", "vv..vv", "vvvvvv", "vvvvvv", "vvvvvv", "v.vv.v", "..v..v") },
  redNose: { face: nose2("rr", "rr") }
};
var find3 = (list3, key) => key !== void 0 && Object.hasOwn(list3, key) ? list3[key] : void 0;
var coarselyWorn = ({ hat: hat3 }) => {
  const { minis = [], onMini: onMini2 } = find3(CAPS, hat3) ?? {};
  return onMini2 && {
    arm: () => void 0,
    side: () => void 0,
    body: (x, top) => {
      const [, high] = settled(x, top, minis.length * STEP);
      r(x, high, 12, Math.max(0, top - high), CLAY);
      onMini2(x, high);
    },
    face: () => void 0
  };
};
var worn = (look = {}) => {
  if (paint.isCoarse) return coarselyWorn(look);
  const character = characterOf(look);
  if (character !== void 0) return { arm: none, side: none, body: none, face: none, character: character.draw };
  const [hatOf4, smallHat] = [find3(HATS, look.hat), find3(SMALL_HATS, look.hat)];
  const [clothesOf2, smallClothes] = [find3(CLOTHES, look.clothes), find3(SMALL_CLOTHES, look.clothes)];
  const [thing2, smallThing] = [find3(ACCESSORIES, look.accessory), find3(SMALL_ACCESSORIES, look.accessory)];
  if ([hatOf4, smallHat, clothesOf2, smallClothes, thing2, smallThing].every((one2) => one2 === void 0)) return void 0;
  const arm = clothesOf2?.arm ?? find3(SMALL_SLEEVES, look.clothes);
  const line = lineAround(look.accessory, look.clothes, look.hat);
  return {
    arm: (x, y, isRight) => onMini(isRight ? x - 0.5 : x - 1, y, () => arm?.(0, 0, isRight)),
    side: (x, from, shoulder, isRight) => {
      if (arm === void 0 || from >= shoulder) return;
      const [, , , , color = LINE] = drawnBy(() => arm(0, 0, isRight)).findLast(([, , w, h]) => w === 3 && h >= 3) ?? [];
      const long = shoulder - from;
      put(x, from, 1, long, color === PAPER ? LINE : color);
      if (color === PAPER) put(isRight ? x : x + 0.5, from - 0.5, 0.5, long + 0.5, PAPER);
    },
    body: (x, top, hem) => {
      const tall = (hem - top) * 2;
      const { isTied = false } = dressed;
      dressed.isTied = thing2?.isTied === true;
      if (smallClothes !== void 0) within(x, top, x + 12, hem, () => smallClothes(x, top));
      else onMini(x, top, () => clothesOf2?.body(0, 0, tall));
      dressed.isTied = isTied;
      if (smallThing !== void 0) smallThing.body?.(x, top);
      else onMini(x, top, () => lined(() => thing2?.body?.(0, 0, tall), line));
      if (smallHat !== void 0) smallHat(x, top);
      else onMini(x, top, () => hatOf4?.draw(0, 0, 0));
      onMini(x, top, () => thing2?.over?.(0, 0, 8));
    },
    face: (eye, y) => {
      if (smallThing !== void 0) smallThing.face?.(eye, y);
      else onMini(eye, y, () => lined(() => thing2?.face?.(0, 0, 14), line));
    }
  };
};
var miniLegs = (x, stride = 0) => {
  if (paint.isCoarse) [1, 9].forEach((q, i) => stride === i + 1 ? void 0 : r(x + q, 44, 4, 4, CLAY));
  else [2, 4, 9, 11].forEach((q, i) => r(x + q, 45, 1, 3 - (stride > 0 && i % 2 === stride - 1 ? 1 : 0), CLAY));
};
var ownHat = (x, top, color) => {
  if (paint.isCoarse) {
    const [, high] = settled(x, top, 0);
    put(x + 4, high - 2 * STEP, 4, STEP, color.toUpperCase());
    r(x, high, 12, top - high, CLAY);
    return put(x, high - STEP, 12, STEP, color.toUpperCase());
  }
  r(x + 4, top - 4, 4, 2, color);
  r(x + 2, top - 2, 8, 2, color);
};
var MINI_TOP = 32;
var [SCREEN, SCREEN_WIDE, OPEN] = [17, 16, 4];
var KEYS = 44;
var coarseLaptop = (frame2, back, on, open = OPEN) => {
  r(SCREEN - 4, KEYS, SCREEN_WIDE + 4, STEP, PALE);
  r(SCREEN, KEYS - open * STEP, SCREEN_WIDE, open * STEP, frame2);
  if (open < 3) return;
  const [x, y, w, h] = [SCREEN + 2, KEYS - (open - 1) * STEP, SCREEN_WIDE - 4, (open - 2) * STEP];
  r(x, y, w, h, back);
  on?.(x, y, w, h);
};
var coarseMini = (top, color, on, areUp = false, stride = 0) => {
  miniLegs(0, stride);
  r(1, top, 12, KEYS - top, CLAY);
  if (areUp) [-1, 13].forEach((x) => r(x, top, 2, STEP, CLAY));
  if (on === void 0) ownHat(1, top, color);
  else on.body(1, top, KEYS);
};
var coarseHand = (up) => r(13, KEYS - STEP * (1 + up), 4, STEP, HAND);
var coarseEyes = (top, look, up = 0) => {
  const y = top + STEP * (1 - up);
  if (look === "shut") return [3, 9].forEach((q) => r(q - 1, y + 2, 2, 1, INK));
  if (look === "open" || !paint.isCoarsest) return [3, 9].forEach((q) => r(q, y, 2, 4, INK));
  [3, 11].forEach((q) => {
    r(q - 1, y + 1, 1, 1, INK);
    r(q, y, 1, 1, INK);
    r(q + 1, y + 1, 1, 1, INK);
  });
};

// ../busy-clawd/hooks/spent.ts
var SPENT = {
  id: "spent",
  title: "Out of usage",
  when: "While your account has no usage left",
  turns: [
    { id: "slump", name: "Asleep on his keyboard" },
    { id: "nightcap", name: "Nightcap and cocoa", isInApp: true },
    { id: "bar", name: "At the bar", isExtra: true, isInApp: true }
  ]
};
var GLYPHS = {
  0: [".##.", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
  1: [".##.", "###.", ".##.", ".##.", ".##.", ".##.", "####"],
  2: [".##.", "#..#", "...#", "..#.", ".#..", "#...", "####"],
  3: ["###.", "...#", "...#", ".##.", "...#", "...#", "###."],
  4: ["#..#", "#..#", "#..#", "####", "...#", "...#", "...#"],
  5: ["####", "#...", "###.", "...#", "...#", "#..#", ".##."],
  6: [".##.", "#...", "#...", "###.", "#..#", "#..#", ".##."],
  7: ["####", "...#", "...#", "..#.", "..#.", ".#..", ".#.."],
  8: [".##.", "#..#", "#..#", ".##.", "#..#", "#..#", ".##."],
  9: [".##.", "#..#", "#..#", ".###", "...#", "...#", ".##."],
  ":": [".", ".", ".", "#", ".", "#", "."],
  A: [".##.", "#..#", "#..#", "####", "#..#", "#..#", "#..#"],
  D: ["###.", "#..#", "#..#", "#..#", "#..#", "#..#", "###."],
  E: ["####", "#...", "#...", "###.", "#...", "#...", "####"],
  F: ["####", "#...", "#...", "###.", "#...", "#...", "#..."],
  H: ["#..#", "#..#", "#..#", "####", "#..#", "#..#", "#..#"],
  I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#..#", "##.#", "##.#", "#.##", "#.##", "#..#", "#..#"],
  O: [".##.", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
  R: ["###.", "#..#", "#..#", "###.", "#.#.", "#..#", "#..#"],
  S: [".###", "#...", "#...", ".##.", "...#", "...#", "###."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#..#", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"]
};
var piecesOf2 = (rows) => {
  const [wide, high] = [rows[0]?.length ?? 0, rows.length];
  const all2 = [];
  times(high, (y) => times(wide, (x) => times(high - y, (h) => times(wide - x, (w) => {
    if (rows.slice(y, y + h + 1).every((row) => !row.slice(x, x + w + 1).includes("."))) all2.push([x, y, w + 1, h + 1]);
  }))));
  const left = new Set(rows.flatMap((row, y) => [...row.matchAll(/#/g)].map(({ index }) => y * wide + index)));
  const its = ([x, y, w, h]) => [...left].filter((dot2) => dot2 % wide >= x && dot2 % wide < x + w && dot2 >= y * wide && dot2 < (y + h) * wide);
  const pieces = [];
  while (left.size > 0) {
    const best = all2.reduce((one2, other2) => its(other2).length > its(one2).length ? other2 : one2);
    its(best).forEach((dot2) => left.delete(dot2));
    pieces.push(best);
  }
  return pieces;
};
var known = /* @__PURE__ */ new Map();
var glyphOf = (letter2) => {
  const rows = GLYPHS[letter2] ?? [];
  const one2 = known.get(letter2) ?? { wide: rows[0]?.length ?? 0, pieces: piecesOf2(rows) };
  known.set(letter2, one2);
  return one2;
};
var TIME_WIDE = 21;
var timeAt = (x, y, text, color) => {
  const glyphs = [...text].map(glyphOf);
  let left = x + Math.floor((TIME_WIDE - glyphs.reduce((sum, { wide }) => sum + wide + 1, -1)) / 2);
  glyphs.forEach(({ wide, pieces }) => {
    pieces.forEach(([a, b, w, h]) => put(left + a, y + b, w, h, color));
    left += wide + 1;
  });
};
var isTwelve = () => {
  try {
    return new Intl.DateTimeFormat(void 0, { hour: "numeric" }).resolvedOptions().hour12 === true;
  } catch {
    return false;
  }
};
var DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
var HOUR = 36e5;
var untilText = (until, now, isTwelve3) => {
  const when = new Date(until);
  const left = until - now;
  if (left > 6 * 24 * HOUR) return `${Math.ceil(left / (24 * HOUR))}D`;
  if (left > 20 * HOUR) return DAYS[when.getDay()] ?? "";
  const hour = isTwelve3 ? when.getHours() % 12 || 12 : when.getHours();
  return `${hour}:${String(when.getMinutes()).padStart(2, "0")}`;
};
var CLOCK = { wide: 25, tall: 12 };
var RINGS = 8;
var RINGS_EVERY = 13;
var QUIET = RINGS_EVERY + RINGS;
var isRinging = (rung) => rung !== void 0 && rung < QUIET && rung % RINGS_EVERY < RINGS;
var DIM = "#3a4742";
var HOURGLASS = [
  ["kkkkkk", "gggggg", ".gggg.", "..gg..", ".pppp.", "pppppp", "kkkkkk"],
  ["kkkkkk", "gggggg", ".gggg.", "..gg..", ".pppp.", "ppggpp", "kkkkkk"],
  ["kkkkkk", "pppppp", ".pggp.", "..gg..", ".pppp.", "gggggg", "kkkkkk"],
  ["kkkkkk", "pppppp", ".pggp.", "..gg..", ".gggg.", "gggggg", "kkkkkk"],
  ["kkkkkk", "pppppp", ".pppp.", "..pp..", ".gggg.", "gggggg", "kkkkkk"]
];
var GLASS = { k: GRAY, p: PALE, g: GOLD };
var hourglass = (gone, up, x) => {
  const rows = HOURGLASS[Math.floor(gone * (HOURGLASS.length - 1))] ?? HOURGLASS[0];
  const top = 48 - rows.length * 4 + 8 * Math.round(4 * (1 - up));
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/([^.])\1*/g)) put(x + run.index * 2, top + j * 4, run[0].length * 2, 4, GLASS[run[1] ?? ""] ?? PALE);
  });
};
var clock = ({ text, gone, up, rung }, x = paint.isCoarse ? -12 : 58) => {
  if (paint.isCoarse) return hourglass(gone, up, x);
  const { wide, tall } = CLOCK;
  const high = Math.round(tall * up);
  if (high <= 0) return;
  const rings2 = isRinging(rung);
  const beat = Math.floor((rung ?? 0) * 1.5) % 2;
  const [left, top] = [x + (rings2 ? beat / 2 : 0), 48 - high];
  const long = Math.round(TIME_WIDE * gone);
  [4, wide - 8].forEach((q, i) => put(left + q, top - 1 - (rings2 && beat === i ? 0.5 : 0), 4, 1.5, GRAY));
  put(left, top, wide, tall, GRAY);
  put(left + 1, top + 1, wide - 2, tall - 2, INK);
  timeAt(left + 2, top + 2, text, PALE);
  put(left + 2, top + 10, TIME_WIDE, 1, DIM);
  if (long > 0) put(left + 2, top + 10, long, 1, GOLD);
  if (!rings2) return;
  const u = (rung ?? 0) % RINGS_EVERY / RINGS;
  [2, 5, wide - 6, wide - 3].forEach((q, i) => put(x + q + half(i % 2 === 0 ? -u : u), top - 4 - half(2 * u), 1, 2, LINE));
};

// ../busy-clawd/hooks/bar.ts
var WOOD = "#8f5d3b";
var LIGHT_WOOD = "#cfa468";
var BAR = 40;
var BAR_WIDE = 71;
var UNDER_BAR = 30;
var lowered = (down, draw) => {
  const { drop } = paint;
  paint.drop += down;
  draw();
  paint.drop = drop;
};
var popUp = (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
var ALL_THERE = 24;
var LEAVES_BAR = 34;
var LEAVES_IN = 44;
var TOASTED = 25;
var upBy = ({ t, rung = 0, leaving = 0 }, from, goes = LEAVES_BAR) => t < from ? 0 : popUp(Math.min(1, (t - from) / 5)) * (1 - ease(rung, goes, goes + 6)) * (1 - ease(leaving, 0, 0.7));
var cocktail = (drink, wide) => (x, y) => {
  const deep = (wide - 1) / 2;
  times(deep, (j) => {
    r(x - deep + j, y - deep - 3 + j, wide - j * 2, 1, PALE);
    r(x - deep + j + 1, y - deep - 3 + j, wide - j * 2 - 2, 1, drink);
  });
  r(x, y - 3, 1, 2, PALE);
  r(x - 1, y - 1, 3, 1, PALE);
};
var umbrella = (x, y, color) => {
  put(x + 2, y - 9, 0.5, 3, WOOD);
  r(x, y - 9, 5, 1, color);
  r(x + 1, y - 10, 3, 1, color);
};
var beer = (x, y) => {
  edge(x - 2, y - 6, 4, 2);
  r(x + 2, y - 4, 1, 3, LINE);
  r(x - 2, y - 4, 4, 4, GOLD);
  r(x - 2, y - 6, 4, 2, PAPER);
};
var guest = ({ x, look, hat: hat3, ex, isShut: isShut2, isHappy, lift: lift2 }) => {
  const on = worn(look);
  const top = 33;
  const hem = top + 9;
  if (on?.character !== void 0) return on.character(x, hem + 2);
  [2, 4, 9, 11].forEach((q) => r(x + q, hem - 1, 1, 3, CLAY));
  [[0, 0, 0], [12, 13, lift2]].forEach(([dx, sleeve3, up]) => {
    r(x + dx, top + 4 - up, 2, 2, CLAY);
    on?.arm(x + sleeve3, top + 4 - Math.round(up), dx > 0);
    on?.side(x + sleeve3, top + 6 - Math.round(up), top + 5, dx > 0);
  });
  r(x + 1, top, 12, hem - top, CLAY);
  if (on === void 0) ownHat(x + 1, top, hat3);
  else on.body(x + 1, top, hem);
  on?.face(x + 3 + ex, top + 2);
  [3, 10].forEach((q) => {
    const eye = x + q + ex;
    if (isHappy) [-1, 0, 1].forEach((dx) => r(eye + dx, top + 2 + Math.abs(dx), 1, 1, INK));
    else if (isShut2) r(eye - (ex > 0 ? 1 : 0), top + 3, 2, 1, INK);
    else r(eye, top + 2, 1, 2, INK);
  });
};
var ROUND = 240;
var SIPS = [[8, 22], [32, 44], [54, 66]];
var SIPS_END = 72;
var inRound = (t) => t < ALL_THERE ? -1 : (t - ALL_THERE) % ROUND;
var isAtDrinks = (t) => t < ALL_THERE || inRound(t) < SIPS_END;
var STILL_BAR = ALL_THERE + SIPS_END + 20;
var atTheBar = (moment, [first, second], shown) => {
  const { t, rung = 0, leaving = 0 } = moment;
  const p = inRound(t);
  const w = 1 - ease(leaving, 0, 1);
  const sip = (i) => during(p, SIPS[i]?.[0] ?? 0, SIPS[i]?.[1] ?? 1) * w * (1 - ease(rung, 0, 5));
  const cheers = during(rung, 6, 24, 4) * w;
  const [his2, its, other2] = [sip(0), sip(1), sip(2)];
  const isHappy = cheers > 0.3;
  paint.into = w;
  lettingGo(w * Math.min(1, t / FALLS), UNDER_BAR, () => him({ look: his2 > 0.6 ? "shut" : isHappy ? "happy" : "open", ex: isIn(p, 34, 46) ? -2 : isIn(p, 56, 68) ? 2 : 0, right: Math.max(his2, 4 * cheers) }), HIS_HAND, true);
  paint.into = 1;
  [[-9, first, GOLD, its, 10], [43, second, GREEN, other2, 14]].forEach(([x, look, hat3, sips, from], i) => {
    const up2 = upBy(moment, from, LEAVES_BAR + 2 + i * 2);
    if (up2 <= 0) return;
    lowered(26 * (1 - up2), () => {
      r(x + 1, 44, 12, 4, LIGHT_WOOD);
      r(x + 1, 45, 12, 1, WOOD);
      guest({ x, look, hat: hat3, lift: Math.max(sips, 3 * cheers), isShut: sips > 0.6 || isIn(p, 20 + i * 27, 22 + i * 27), isHappy, ex: isIn(p, 10, 30) ? i === 0 ? 1 : -1 : 0 });
    });
  });
  const up = upBy(moment, 2);
  if (up <= 0) return;
  lowered(26 * (1 - up), () => {
    r(-12, BAR, BAR_WIDE, 1, LIGHT_WOOD);
    r(-12, BAR + 1, BAR_WIDE, 2, WOOD);
    [-10, 55].forEach((x) => r(x, BAR + 3, 2, 5, WOOD));
    const glass = (draw, rests, mouth, sips, high) => draw(Math.round(rests + (mouth - rests) * sips), Math.round(BAR - high * sips - 4 * cheers));
    glass((x, y) => {
      cocktail("#ee8fb4", 9)(x, y);
      umbrella(x, y, MINT);
      hand(x - 2, y - 3);
    }, 39, 25, his2, 1);
    glass((x, y) => {
      beer(x, y);
      r(x + 1, y - 3, 2, 2, HAND);
    }, 5, -1, its, 0);
    glass((x, y) => {
      cocktail(BLUE, 5)(x, y);
      r(x + 1, y - 2, 2, 2, HAND);
    }, 56, 50, other2, 0);
  });
  if (shown !== void 0) board(shown, rung);
};
var board = ({ text, gone, up }, rung) => {
  const high = Math.min(up, 1 - ease(rung, LEAVES_BAR, LEAVES_BAR + 6));
  if (high <= 0) return;
  lowered(20 * (1 - high), () => {
    ;
    [61, 80].forEach((x) => r(x, 45, 2, 3, WOOD));
    r(59, 33, 25, 13, WOOD);
    r(60, 34, 23, 11, INK);
    timeAt(61, 35, text, PAPER);
    r(61, 43, TIME_WIDE, 1, DIM);
    if (gone > 0) r(61, 43, TIME_WIDE * gone, 1, GOLD);
  });
};

// ../busy-clawd/hooks/cells.ts
var ACROSS2 = 4;
var DOWN = 8;
var ROWS = HEIGHT / DOWN;
var OLDER = {
  0: 32,
  1: 118440,
  2: 118443,
  3: 129922,
  5: 9624,
  10: 9629,
  15: 9600,
  20: 130022,
  40: 130023,
  63: 129925,
  64: 118435,
  80: 9622,
  85: 9612,
  90: 9630,
  95: 9627,
  128: 118432,
  160: 9623,
  165: 9626,
  170: 9616,
  175: 9628,
  192: 9602,
  240: 9604,
  245: 9625,
  250: 9631,
  252: 9606,
  255: 9608
};
var ALL = Array.from({ length: 256 }, (_, mask) => mask);
var NEWER = 118016;
var newer = ALL.filter((mask) => OLDER[mask] === void 0);
var BLOCKS = ALL.map((mask) => String.fromCodePoint(OLDER[mask] ?? NEWER + newer.indexOf(mask)));
var SCARCE = { 1: 5, 2: 10, 20: 21, 40: 42, 64: 80, 128: 160 };
var scarce = new Map(Object.keys(SCARCE).map((mask) => [BLOCKS[Number(mask)] ?? "", Number(mask)]));
var signed = (color, sign2) => color + sign2;
var [LINE_IN, LINE_LOW, LINE_LEFT, LINE_RIGHT, SMILE] = ["━", "▂", "╸", "╺", "^"];
var SIGNS = {
  [LINE_IN]: [[0, 3, 4, 2]],
  [LINE_LEFT]: [[0, 3, 2, 2]],
  [LINE_RIGHT]: [[2, 3, 2, 2]],
  [SMILE]: [[1.5, 1, 1, 1], [0.5, 2, 1, 1], [2.5, 2, 1, 1]],
  "─": [[0, 3.5, 4, 1]],
  "│": [[1.5, 0, 1, 8]],
  "╭": [[2.5, 3.5, 1.5, 1], [1.5, 4.5, 1, 3.5]],
  "╮": [[0, 3.5, 1.5, 1], [1.5, 4.5, 1, 3.5]],
  z: [[0.5, 3, 3, 1], [2, 4, 1, 1], [1, 5, 1, 1], [0.5, 6, 3, 1]],
  Z: [[0.5, 1, 3, 1], [2.5, 2, 1, 1], [2, 3, 1, 1], [1, 4, 1, 1], [0.5, 5, 1, 1], [0.5, 6, 3, 1]]
};

// ../busy-clawd/hooks/cases.ts
var BLACK = "#0c0c0c";
var TERM_GREEN = "#5fd38a";
var TERM_GRAY = "#8b9691";
var DIM2 = "#3a4742";
var sign = (x, y, rows, color) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/#+/g)) put(x + run.index, y + j, run[0].length, 1, color);
});
var CROSS = ["##..##", ".####.", "..##..", ".####.", "##..##"];
var TICK = [".......##", "......##.", "##...##..", ".##.##...", "..###....", "...#....."];
var FAN = [[0, 2.4], [5, 7.4], [9.6, 12], [14.2, 16.6]].map(([near2, far]) => {
  const runs = [];
  for (let y = -17; y <= 2; y++) {
    let from;
    for (let x = -14; x <= 14; x++) {
      const [a, b] = [x + 0.5, y + 0.5];
      const d = Math.hypot(a, b);
      const isOn2 = d >= near2 && d < far && (near2 === 0 || Math.abs(a) <= -b + 0.5);
      if (isOn2) from ??= x;
      else if (from !== void 0) {
        runs.push([from, y, x - from]);
        from = void 0;
      }
    }
  }
  return runs;
});
var TRY = 35;
var GOES_OUT = 18;
var THROUGH = 1e6;
var FULL = 12;
var levelAt = (t) => {
  if (t >= THROUGH) return Math.min(4, 2 + Math.floor((t - THROUGH) / 3));
  const p = t % TRY;
  return p < 3 ? 1 : p < 9 ? 2 : p < GOES_OUT ? 3 : 1;
};
var ARCS = ["╭───╮", "╭─╮"];
var BIG_CROSS = ["##..##", ".####.", "..##..", ".####.", "##..##"];
var OUT = "#5d6f66";
var lineLevelAt = (t) => {
  const level = levelAt(t);
  return t >= THROUGH ? Math.min(3, level) : t % TRY >= GOES_OUT ? 0 : level;
};
var lineSignal = (x, y, w, h, t) => {
  const [left, top] = [Math.ceil(x / ACROSS2) * ACROSS2, Math.ceil(y / DOWN) * DOWN];
  const ink2 = (part) => part < lineLevelAt(t) ? BLUE : OUT;
  const under = Math.ceil((y + h) / DOWN) * DOWN - y - h;
  r(x, y, w, h + (under <= 2 ? under : 0), INK);
  ARCS.forEach((arc5, i) => [...arc5].forEach((one2, j) => put(left + (i + j) * ACROSS2, top + i * DOWN, ACROSS2, DOWN, signed(ink2(2 - i), one2))));
  r(left + 8, top + 2 * DOWN, 4, 4, ink2(0));
  if (t >= THROUGH) return;
  BIG_CROSS.forEach((row, j) => {
    for (const run of row.matchAll(/#+/g)) r(left + 20 + run.index * 2, top + 4 + j * 4, run[0].length * 2, 4, RED);
  });
};
var signal = (x, y, w, h, t) => {
  if (paint.isCoarse) return lineSignal(x, y, w, h, t);
  r(x, y, w, h, INK);
  const [cx, cy] = [x + w / 2, y + Math.round(h / 2) + 7];
  FAN.forEach((runs, i) => runs.forEach(([a, b, c]) => r(cx + a, cy + b, c, 1, i < levelAt(t) ? BLUE : DIM2)));
  if (t < THROUGH) [[0, 0], [4, 0], [2, 2], [0, 4], [4, 4]].forEach(([a = 0, b = 0]) => r(cx + 7 + a, cy - 3 + b, 2, 2, RED));
};
var signalRest = (t) => t >= THROUGH ? THROUGH + FULL : Math.max(t, t - t % TRY + GOES_OUT);
var LEANS = [18, 30];
var SHRUGS = [53, 62];
var isPeering = (t) => isIn(t % (4 * TRY), ...LEANS);
var isAsking = (t) => isIn(t % (4 * TRY), ...SHRUGS);
var trying = (t, screen, leaving) => ({
  // In a terminal he would lean by a whole character, and leave his hands or his feet behind.
  lean: paint.isCoarse ? 0 : 2 * during(t % (4 * TRY), ...LEANS, 3) * (1 - leaving),
  shrug: 4 * during(t % (4 * TRY), ...SHRUGS, 2) * (1 - leaving),
  ex: isAsking(t) ? -1 : screen >= THROUGH ? 0 : 2,
  look: screen >= THROUGH + 8 ? "happy" : "open"
});
var [THUD, GIVES] = [2.2, 2.4];
var STANDS = 9;
var [GLINTS, AGAIN, GLINT] = [30, 600, 7];
var glintAt = (t) => (t - GLINTS) % AGAIN;
var isShieldMoving = (t) => t < STANDS || t >= GLINTS && glintAt(t) <= GLINT;
var SHIELD_IS_UP = 10;
var [STEEL, SHINE] = ["#5b7487", "#7b93a5"];
var widthAt = (down) => down < 0.42 ? 1 : 1 - ((down - 0.42) / 0.58) ** 2.3;
var plate = (cx, top, wide, high, color, cut) => {
  let last2;
  const lay2 = (y) => last2 && put(last2[0], last2[2], last2[1] - last2[0], y - last2[2], color);
  for (let y = 0; y <= high; y += 0.5) {
    const side = y < high ? half(wide / 2 * widthAt((y + 0.25) / high)) : 0;
    const [from, to] = cut === void 0 ? [cx - side, cx + side] : [Math.max(cx - side, cut(y)[0]), Math.min(cx + side, cut(y)[1])];
    if (last2 !== void 0 && last2[0] === from && last2[1] === to) continue;
    lay2(top + y);
    last2 = from < to ? [from, to, top + y] : void 0;
  }
};
var [ROWS2, COARSEST_ROWS] = [[0, 0, 0, 0, 0, 0, 2, 2, 4, 6, 8, 10], [0, 0, 0, 2, 6, 10]];
var SHADED = "#3c536a";
var coarseEmblem = (cx, y, h) => {
  const [left, top] = [Math.round((cx - 12 + paint.origin) / 4) * 4 - paint.origin, Math.ceil(y / DOWN) * DOWN];
  const [rows, tall] = paint.isCoarsest ? [COARSEST_ROWS, 4] : [ROWS2, 2];
  const fit = rows.slice(Math.max(0, rows.length - Math.round((y + h - top) / tall)));
  fit.forEach((by, i) => {
    r(left + by, top + i * tall, 12 - by, tall, STEEL);
    r(left + 12, top + i * tall, 12 - by, tall, SHADED);
  });
};
var emblem = (cx, top, high, glint) => {
  const wide = 2 * Math.round(high * 0.55);
  plate(cx, top, wide, high, PALE);
  plate(cx, top + 2, wide - 4, high - 4.5, STEEL);
  if (glint === void 0) return;
  const at2 = cx - wide + 2 * wide * (glint / GLINT);
  plate(cx, top + 2, wide - 4, high - 4.5, SHINE, (y) => [half(at2 - y / 2), half(at2 - y / 2) + 3.5]);
};
var shield = (x, y, w, h, t, leaving, behind2) => {
  const there2 = Math.min(1, t / THUD) ** 2 * (1 - leaving ** 2);
  if (there2 < 1) behind2();
  const step2 = paint.isCoarse ? DOWN : 1;
  const up = Math.round(h * (1 - there2) / step2) * step2;
  const low = up === 0 ? y + h : Math.round((y + h - up) / step2) * step2;
  const gives = t > THUD && t < THUD + GIVES ? Math.sin((t - THUD) / GIVES * Math.PI) : 0;
  within(x, y, x + w, low, () => {
    r(x, y, w, h, INK);
    if (paint.isCoarse) coarseEmblem(x + w / 2, y - up, h);
    else emblem(x + w / 2, y + 1 - up - half(gives), h - 2, t >= GLINTS && glintAt(t) <= GLINT ? glintAt(t) : void 0);
  });
};
var facing = (t, leaving) => {
  const start = ease(t, THUD - 0.4, THUD + 0.8) - ease(t, THUD + 2, THUD + 4.8);
  const isLooking = t >= THUD + 1.6 && leaving < 0.5;
  return { lean: -1.4 * start, shrug: 3 * start, ex: isLooking ? 2 : 0, ey: isLooking ? -1 : 0, look: isIn(t, THUD, THUD + 1.4) ? "shut" : "open" };
};
var goesOff = (x, y, w, h, u) => {
  if (u >= 1) return r(x, y, w, h, INK);
  const shut = Math.round((h / 2 - 1) * Math.min(1, u * 1.4));
  r(x, y, w, shut, INK);
  r(x, y + h - shut, w, shut, INK);
  if (u <= 0.7) return;
  r(x, y + h / 2 - 1, w, 2, INK);
  r(x + w / 2 - 24 * (1 - u), y + h / 2 - 1, 48 * (1 - u), 1, PALE);
};
var nightcap = (y, on) => {
  const from = dressed.isTakenOff === true ? OFF_BY : 0;
  if (on <= from || dressed.hasNightcap === true) return;
  nightcapOn(12, y - Math.round(34 * (1 - ease(on, from, 1))));
  dressed.over?.();
};
var NIGHT = 240;
var SIPS2 = [40, 54];
var NODS = [120, 136, 141, 143];
var WIDE_AWAKE = 150;
var isStirring = (t) => isIn(t % NIGHT, ...SIPS2) || isIn(t % NIGHT, NODS[0], NODS[3]);
var goodnight = (t, comes2, cocoa, leaving, isWoken = false) => {
  const cap2 = dressed.hasNightcap === true ? 1 : comes2;
  const p = t % NIGHT;
  const has = ease(cocoa, 0, 1);
  const sip = during(p, ...SIPS2, 5) * (1 - leaving);
  const nod = (ease(p, NODS[0], NODS[1]) - ease(p, NODS[2], NODS[3])) * (1 - leaving);
  const isSettling = leaving === 0 && cocoa > 0 && cocoa < 0.5;
  const squash2 = (isSettling ? 1 : 0) + 2.4 * nod;
  const isAwake = isWoken || cap2 < 1 || cocoa < 0.5 || leaving > 0 || isIn(p, NODS[3] - 1, WIDE_AWAKE);
  const isShut2 = sip > 0.7 || nod > 0.6;
  lettingGo(has, BESIDE_HIM, () => him({ squash: squash2, right: sip - has, look: isShut2 ? "shut" : isAwake ? "open" : "none", ey: cap2 < 1 ? -2 * (1 - ease(cap2, 0, 1)) : 0 }));
  const y = 28 + Math.round(squash2);
  if (!isShut2 && !isAwake && clicked.him?.(16, y + 4, 14) !== true) {
    dressed.face?.(16, y + 4, 14);
    [16, 30].forEach((x) => paint.isBlinking ? r(x - 1, y + 6, 4, 1, INK) : r(x, y + 6, 2, 2, INK));
  }
  nightcap(y, cap2);
  if (has <= 0) return;
  const [a, b] = [HELD - sip * SIPS_BY, 48 - has * 13 - sip + nod];
  mug(a, b, t);
};
var isGesturing = (scene, t) => scene === "stuck" ? isPeering(t) || isAsking(t) : scene === "shielded" ? isShieldMoving(t) : scene === "spent" && isStirring(t);
var GIVES_OUT = 21.5;
var NOTICED = [5, 20];
var gaveOut = (u, hasFailed, hat3, isBlinking, worn2) => {
  const nudge = worn2?.character === void 0 && (isIn(u, 5.5, 7) || isIn(u, 8.5, 10)) ? 1 : 0;
  const shrug = during(u, 11.5, 18, 2);
  const isReaching = isIn(u, 4, 11);
  const top = 37 + Math.round(u < 1.5 ? -1 : -shrug);
  const lid = Math.round(13 - 12 * ease(u, 17.5, 21));
  r(17 + nudge, 45 - lid, 16, lid, GRAY);
  if (lid > 2) r(18 + nudge, 46 - lid, 14, lid - 2, BLACK);
  if (lid === 13 && hasFailed) sign(22 + nudge, 36, CROSS, RED);
  r(14 + nudge, 45, 20, 2, PALE);
  r(14 + nudge, 47, 20, 1, GRAY);
  if (hasFailed) [1, 4].forEach((from, i) => {
    const v = (u - from) / 9;
    const size = v > 0.6 ? 1 : 2;
    if (v > 0 && v < 1) r(27 + i * 2 + Math.sin(v * 5) * 1.5, 30 - v * 9, size, size, LINE);
  });
  if (worn2?.character !== void 0) return;
  miniLegs(nudge);
  [
    [0, top + 4 - 3 * shrug],
    [12, top + 4 - (isReaching ? 3 : 3 * shrug)]
  ].forEach(([x = 0, y = 0]) => {
    r(x + nudge, y, 2, 2, CLAY);
    worn2?.arm((x > 0 ? 13 : 0) + nudge, Math.round(y), x > 0);
    worn2?.side((x > 0 ? 13 : 0) + nudge, Math.round(y) + 2, top + 5, x > 0);
  });
  r(1 + nudge, top, 12, 46 - top, CLAY);
  if (worn2 === void 0) ownHat(1 + nudge, top, hat3);
  worn2?.body(1 + nudge, top, 46);
  if (u < 11) {
    const [x, y] = isReaching ? [14, 38] : [13, 41];
    r(x + nudge, y, 2, 2, HAND);
    worn2?.arm(x + nudge, y, true);
  }
  const ex = u < 11 ? 1 : 0;
  worn2?.face(3 + ex + nudge, top + 2);
  miniEyes().map((q) => q - 1).forEach((q) => shrug > 0.5 || isBlinking ? r(q + ex - (ex > 0 ? 1 : 0) + nudge, top + 3, 2, 1, INK) : r(q + ex + nudge, top + 2, 1, 2, INK));
};
var coarselyGaveOut = (u, hasFailed, hat3, frame2, isBlinking, worn2) => {
  const isShrugging = isIn(u, 12, 17);
  coarseLaptop(frame2, hasFailed ? RED : BLACK, void 0, 1 + Math.round(3 * (1 - ease(u, 17.5, 21))));
  coarseMini(MINI_TOP, hat3, worn2, isShrugging);
  if (!isShrugging) coarseHand(isIn(u, 5.5, 7) || isIn(u, 8.5, 10) || u >= 17 ? 0 : 1);
  coarseEyes(MINI_TOP, isShrugging || isBlinking ? "shut" : "open");
};
var callDrops = (x, y, w, h, hasFailed) => {
  r(x, y, w, h, BLACK);
  if (hasFailed) sign(x + Math.floor(w / 2) - 3, y + Math.floor(h / 2) - 3, CROSS, RED);
};
var showsEnd = (how) => how === "stopped" ? 6 : 11;
var leftOn = (one2) => {
  const { drop: his2 } = paint;
  paint.drop = paint.isCoarse ? Math.round(one2.drop / DOWN) * DOWN : one2.drop;
  if (one2.what === "watch") (paint.isCoarse ? coarseMonitor : monitor)(one2);
  else littleTerminal(one2);
  paint.drop = his2;
};
var COARSE_TICK = ["....gg", "g..gg.", ".ggg.."];
var COARSE_CROSS = ["rr..rr", "..rr..", "rr..rr"];
var outcome = (x, y, over, how) => {
  if (paint.isCoarse) return how === "stopped" ? void 0 : dotted(68, 24, how === "completed" ? COARSE_TICK.map((row) => row.slice(0, 2 * Math.ceil(over * 3))) : COARSE_CROSS, { g: TERM_GREEN, r: RED });
  if (how === "completed") sign(x, y, TICK.map((row) => row.slice(0, Math.ceil(over * 4))), TERM_GREEN);
  else if (how === "failed") sign(x + 1, y, CROSS, RED);
};
var littleTerminal = ({ t, over, how }) => {
  const { isCoarse } = paint;
  if (isCoarse) {
    r(62, 20, 22, 24, GRAY);
    r(64, 24, 18, 16, BLACK);
    r(64, 44, 16, 4, PALE);
  } else {
    r(63, 23, 21, 17, GRAY);
    r(64, 24, 19, 15, BLACK);
    r(71, 40, 5, 5, GRAY);
    r(67, 45, 13, 3, PALE);
  }
  if (over === void 0 && isCoarse) {
    r(66, 26, 2, 2, TERM_GREEN);
    r(70, 26, 8, 2, PAPER);
    const last2 = Math.floor(t / 13);
    times(2, (j) => {
      const long = pick([12, 7, 10, 14, 6, 11, 8], last2 + j);
      r(66, 30 + j * 6, j === 1 ? Math.min(long, t % 13 * 1.6) : long, 2, (last2 + j) % 4 === 0 ? GOLD : TERM_GRAY);
    });
  } else if (over === void 0) {
    r(66, 26, 1, 1, TERM_GREEN);
    r(67, 27, 1, 1, TERM_GREEN);
    r(66, 28, 1, 1, TERM_GREEN);
    r(69, 27, 4, 1, PAPER);
    r(74, 27, 6, 1, PAPER);
    const last2 = Math.floor(t / 13);
    times(3, (j) => {
      const long = pick([12, 7, 10, 14, 6, 11, 8], last2 + j);
      const typed = j === 2 ? Math.min(long, t % 13 * 1.6) : long;
      r(66, 30 + j * 3, typed, 1, (last2 + j) % 4 === 0 ? GOLD : TERM_GRAY);
      if (j === 2) r(67 + typed, 29 + j * 3, 1, 2, TERM_GREEN);
    });
  } else outcome(69, 29, over, how);
};
var DOT2 = 1.5;
var [SCREEN_BLUE, LAPTOP_BLUE] = ["#1d2a33", "#22333a"];
var dots = (x, up, w, h, color) => put(55.5 + x * DOT2, 38.5 - up * DOT2, w * DOT2, h * DOT2, color);
var TYPES = [8, 32];
var [NEXT, NEXT_LATER] = [240, 900];
var lineAt = (t) => t < 10 * NEXT ? { line: Math.floor(t / NEXT), p: t % NEXT } : { line: 10 + Math.floor((t - 10 * NEXT) / NEXT_LATER), p: (t - 10 * NEXT) % NEXT_LATER };
var isShutAt = (p) => isIn(p, TYPES[1] + 3, TYPES[1] + 5) || isIn(p, 130, 132);
var HOPS2 = 5.5;
var hopAt = (u) => isIn(u, 0.6, 1.4) || isIn(u, 3.2, 4.2) ? 1 : isIn(u, 1.4, 3.2) ? 2 : 0;
var monitor = ({ t, over, how, news }) => {
  put(54, 20, 30, 21, GRAY);
  put(55, 21, 28, 19, SCREEN_BLUE);
  put(66, 41, 6, 4, GRAY);
  put(64, 45, 10, 3, PALE);
  if (over !== void 0 && how === "stopped") return;
  put(81, 40, 1, 1, RED);
  const { line, p } = lineAt(t);
  const isTyping = over === void 0 && news === void 0 && isIn(p, ...TYPES);
  const isGlad = news !== void 0 || over !== void 0 && how === "completed";
  const isSad = over !== void 0 && !isGlad;
  const up = isSad ? -1 : hopAt(news ?? (isGlad ? (over ?? 0) - 1 : 0));
  [1, 3, 6, 8].forEach((x) => dots(x, Math.max(1, 2 + up), 1, isSad ? 1 : 2, CLAY));
  dots(1, 7 + up, 8, 5, CLAY);
  dots(0, (isGlad ? 6 : 5) + up, 1, 1, CLAY);
  dots(9, isGlad ? 6 + up : isTyping && Math.floor(p / 2) % 2 === 0 ? 5 : 4 + up, 1, 1, isGlad ? CLAY : HAND);
  const isShut2 = isSad || !isGlad && isShutAt(p);
  (isGlad ? [2, 6] : [3, 7]).forEach((x) => dots(x, (isShut2 ? 5 : 6) + up, 1, isShut2 ? 1 : 2, INK));
  if (over !== void 0) return outcome(72, 28, over, how);
  dots(11, 1, 7, 1, PALE);
  dots(12, 6, 6, 5, GRAY);
  dots(13, 5, 4, 3, LAPTOP_BLUE);
  times(2, (j) => {
    const long = pick([3, 2, 4, 2, 3, 4, 1], line + j);
    dots(13, 5 - j * 2, j === 0 ? long : Math.max(0, Math.min(long, Math.floor((p - TYPES[0]) / 5))), 1, (line + j) % 3 === 0 ? GOLD : TERM_GREEN);
  });
};
var [SMALL_TICK, SMALL_CROSS] = [["..#", "#.#", ".#."], ["#.#", ".#.", "#.#"]];
var coarseMonitor = ({ t, over, how, news }) => {
  r(52, 16, 32, 28, GRAY);
  r(54, 20, 28, 20, BLACK);
  r(62, 44, 12, 4, PALE);
  if (over !== void 0 && how === "stopped") return;
  const { p } = lineAt(t);
  const isGlad = news !== void 0 || over !== void 0 && how === "completed";
  const isTyping = over === void 0 && isIn(p, ...TYPES) && Math.floor(p / 3) % 2 === 0;
  r(58, 24, 12, 12, CLAY);
  [60, 66].forEach((x) => r(x, 28, 2, 4, BLACK));
  [58, 62, 64, 68].forEach((x) => r(x, 36, 2, 4, CLAY));
  r(56, isGlad ? 28 : 32, 2, 4, CLAY);
  r(70, isGlad || isTyping ? 28 : 32, 2, 4, CLAY);
  if (over === void 0) {
    r(76, 28, 4, 8, GRAY);
    return r(74, 36, 6, 4, PALE);
  }
  ;
  (isGlad ? SMALL_TICK : SMALL_CROSS).forEach((row, j) => [...row].forEach((dot2, i) => dot2 === "#" && r(74 + i * 2, 24 + j * 4, 2, 4, isGlad ? TERM_GREEN : RED)));
};
var mix = (a, b, p) => a + (b - a) * p;
var bump = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var soft = (x, y, w, h, color) => put(half(x), half(y), half(x + w) - half(x), half(y + h) - half(y), color);
var through = (v, from, to) => {
  const i = Math.max(1, from.findIndex((at2, j) => j === from.length - 1 || j > 0 && v <= at2));
  const [a = 0, b = 1, c = 0, d = 1] = [from[i - 1], from[i], to[i - 1], to[i]];
  return mix(c, d, (v - a) / (b - a));
};
var bend = (draw, cuts, toX, toY) => drawnBy(draw).forEach(([x, y, w, h, color]) => {
  const edges = [x, ...w > 7 ? cuts.filter((at2) => at2 > x + 0.01 && at2 < x + w - 0.01) : [], x + w];
  let last2;
  const lay2 = () => {
    if (last2 !== void 0) put(last2[0], last2[1], last2[2] - last2[0], last2[3] - last2[1], color);
  };
  edges.slice(1).forEach((to, i) => {
    const from = edges[i] ?? to;
    const middle = (from + to) / 2;
    const left = half(toX(from));
    const right = Math.max(left + 0.5, half(toX(to)));
    const top = half(toY(y, middle));
    const bottom = Math.max(top + 0.5, half(toY(y + h, middle)));
    if (last2 !== void 0 && last2[1] === top && last2[3] === bottom) last2[2] = right;
    else {
      lay2();
      last2 = [left, top, right, bottom];
    }
  });
  lay2();
});
var LID = { left: 4, top: 0, wide: 40, tall: 19 };
var SCREEN2 = { left: 6, top: 2, wide: 36, tall: 15 };
var LAPTOP_HEIGHT = 26;
var HOLLOW = 1.5;
var seatOn = (flat) => mix(24, 37, flat);
var softLaptop = (flat, dent, drop, page3) => {
  const most = Math.max(0, Math.min(1, flat));
  const seat = seatOn(flat) + drop;
  const wide = mix(20, 26, flat);
  const base = mix(23, 28, flat);
  const low = 48 - mix(5, 4, most) + drop;
  soft(24 - base, low, base * 2, 3, PALE);
  soft(24 - base, 48 + drop - mix(2, 1.5, most), base * 2, 4, GRAY);
  times(11, (i) => soft(24 + (i - 5) * (base - 3) / 5 - 1, low + 1, 2, 1, GRAY));
  const was = [4, 6, 42, 44];
  const is = [24 - wide, 26 - wide, 22 + wide, 24 + wide];
  const toX = (x) => through(x, was, is);
  const cuts = [wide - 1, 17, 15, 13, -13, -15, -17, 1 - wide].map((a) => through(24 - a, is, was));
  const riseAt = (x) => {
    const a = Math.abs(toX(x) - 24);
    return a < 13 ? 0 : a < 15 ? 0.3 : a < 17 ? 0.7 : 1;
  };
  const edge2 = mix(2, 1.5, most);
  const toY = (y, top) => through(y, [0, 2, 17, 19], [top, top + edge2, low - edge2, low]);
  bend(() => {
    r(LID.left, LID.top, LID.wide, LID.tall, GRAY);
    r(SCREEN2.left, SCREEN2.top, SCREEN2.wide, SCREEN2.tall, BLACK);
  }, cuts, toX, (y, x) => toY(y, seat - dent * riseAt(x) + (Math.abs(toX(x) - 24) > wide - 1 ? 1 : 0)));
  const give = dent * ease(flat, 0.05, 0.6);
  bend(page3, cuts, toX, (y, x) => toY(y, Math.max(seat, seatOn(0) + drop) - give * riseAt(x)));
};
var perched = (top, sit, air, look, ex, ey, arms, give) => {
  const { drop } = paint;
  paint.drop = drop + top - 48 - air;
  if (sit < 1) him({ look, ex, ey, left: arms, right: arms, squash: give });
  else {
    const down = Math.round(sit) + give;
    stub(8, 36 + down - arms);
    stub(35, 36 + down - arms, true);
    body(12, 28 + down, 20 - down);
    r(14, 47, 5, 2, HAND);
    r(29, 47, 5, 2, HAND);
    eyes(16 + ex, 32 + down + ey, look, 14);
  }
  paint.drop = drop;
};
var ROUND2 = 45;
var LANDS3 = 10;
var SPRINGS = [15, 21];
var SLIDES = [23, 35];
var RESTS = 36;
var sitsStill = (p) => p >= RESTS;
var canLookUp = (p) => p >= SLIDES[0] + 1 && p <= RESTS - 1;
var canGetOff = (p) => p < 1.5 || p >= LANDS3 && p <= SPRINGS[0] || p >= SPRINGS[1];
var LAST_PRESS = SLIDES[0];
var belt = (draw, dx) => drawnBy(draw).forEach(([x, y, w, h, color]) => {
  const left = Math.max(SCREEN2.left, x + half(dx));
  const right = Math.min(SCREEN2.left + SCREEN2.wide, x + half(dx) + w);
  if (right > left) put(left, y, right - left, h, color);
});
var batches = ({ n, p, isLast }, line) => {
  const [from, room] = [SCREEN2.left + 2, SCREEN2.wide - 4];
  const middle = SCREEN2.top + SCREEN2.tall / 2;
  const across = SCREEN2.wide + 4;
  const batch = (which, pressed2) => () => times(4, (j) => drawnBy(() => line(which, j, from, room)).forEach(([x, y, w, h, color]) => put(x, mix(SCREEN2.top + 1 + j * 3.5 + y, middle, 0.92 * pressed2), w, h, color)));
  if (p < LANDS3) return belt(batch(n, ease(p, 8.5, 10.5)), 0);
  const gone = isLast === true ? 0 : ease(p, ...SLIDES);
  const settled3 = ease(p, ...SPRINGS);
  const [long, thick] = [mix(room, 14, settled3), mix(6, 2, settled3)];
  belt(() => put(half(from + (room - long) / 2), middle - thick / 2, half(long), thick, CLAY), -across * gone);
  if (gone > 0) belt(batch(n + 1, 0), across * (1 - gone));
};
var compacting = (press2, line, isCalled) => {
  if (paint.isCoarse) return shoving(press2, isCalled);
  const { p, up, sat, isLast = false, isGlad = false, isLeaving = false } = press2;
  const isOn2 = up >= 1 && !isLeaving;
  const u = (p - 1.5) / 7;
  const arc5 = isOn2 && u > 0 && u < 1 ? 22 * u * (1 - u) : 0;
  const air = Math.max(0, arc5 - 3);
  const free = Math.min(1, air / 2);
  const settling = isLeaving ? 0 : 0.12 * bump(up, 0.6, 1) + 0.1 * bump(sat, 0, 1);
  const [upFrom, upTo] = SPRINGS;
  const flat = settling + (ease(p, 7.5, 10.5) + 0.06 * bump(p, 10, 13)) * (1 - ease(p, upFrom, upTo)) - 0.06 * bump(p, upTo - 1.5, upTo + 4) - 0.04 * free;
  const drop = LAPTOP_HEIGHT * (1 - ease(up, 0, 1));
  if (up > 0) softLaptop(flat, mix(HOLLOW, 4, Math.max(0, Math.min(1, flat))) * (1 - free), drop, () => batches(press2, line));
  const isBreath = isOn2 && !isLast && (isIn(p, 24, 27.5) || isIn(p, 31, 34.5));
  const isSmiling = isGlad && isLast && p > upFrom + 1;
  const [ex, ey] = isCalled ? [paint.toMinis, 0] : !isLeaving && !isOn2 ? [0, 3] : isLeaving || isLast ? [0, 0] : [isIn(p, 25, 30.5) ? -3 : 0, isIn(p, 18, RESTS) ? 2 : 0];
  const arms = arc5 > 2 || !isLeaving && isIn(up, 0.3, 1) ? 2 : 0;
  const give = isBreath || isOn2 && sat >= 1 && p < 1.5 && p > 0 ? 1 : 0;
  perched(Math.min(48, seatOn(flat) + drop), 3 * ease(sat, 0, 1) - Math.min(3, arc5), air, isSmiling ? "happy" : isOn2 && isIn(p, 7.5, upFrom + 1) ? "shut" : "open", ex, ey, arms, give);
};
var WOOD2 = "#8a5a3c";
var [BOARD, HOME2] = [80, 12];
var [WHOLE, KEYS2, STRIP, GAP] = [32, 4, 8, 2];
var REACH2 = 32;
var [ONCE, TWICE] = [[2, 3.5, 5, 8], [13, 15.1, 16.6, 21]];
var [FIRST, BOUNCE, SECOND, ROW] = [16, 4, 8, 24];
var ROW_GIVES = [18.6, 20.6];
var [WALKS, COMES2] = [[23.5, 31], [30, 35.7]];
var STILL_SHOVE = { n: 1, p: 6 };
var INKS3 = [[TERM_GREEN, GOLD], [BLUE, TERM_GREEN], [GOLD, BLUE]];
var inksOf2 = (n) => INKS3[(n + INKS3.length) % INKS3.length] ?? INKS3[0];
var stripsBefore = (n) => 1 + n % INKS3.length;
var sideOf = (n) => BOARD - STRIP * stripsBefore(n);
var standsAt = (n) => sideOf(n) - WHOLE + KEYS2 - REACH2;
var toStep2 = (v) => STEP * Math.round(v / STEP);
var late = () => Math.round(half(paint.drop) / STEP) % 2 === 0 ? 0 : STEP;
var laptop = (right, wide, n) => {
  const [left, room, by] = [right - wide + KEYS2, wide - KEYS2 - 2 * STEP, late()];
  const [first, last2] = inksOf2(n);
  r(left, 12, wide - KEYS2, 28 + by, GRAY);
  r(left + 2, 16, wide - KEYS2 - 4, 24 + by, BLACK);
  [[first, PAPER, 0.8], [TERM_GRAY, TERM_GRAY, 0.6], [last2, TERM_GRAY, 1]].forEach(([word, rest, long], j) => {
    r(left + STEP, 16 + j * 8, Math.max(STEP, toStep2(long * room)), 4, rest);
    r(left + STEP, 16 + j * 8, STEP, 4, word);
  });
  r(left - KEYS2, 40 + by, wide, 4, PALE);
  r(left - KEYS2, 44 + by, wide, 4, GRAY);
};
var strip = (left, n, gap2 = GAP) => {
  const [x, wide, by] = [left + gap2, STRIP - gap2, late()];
  const [first, last2] = inksOf2(n);
  r(x, 12, wide, 28 + by, GRAY);
  r(x, 16 + by, wide, 8, first);
  r(x, 32 + by, wide, 8, last2);
  r(x, 40 + by, wide, 8, PALE);
};
var shoving = ({ n, p, up, sat, isLast = false, isGlad = false, isLeaving = false }, isCalled) => {
  const isLeaning = isIn(p, ONCE[1], ONCE[3]) || isIn(p, TWICE[1], TWICE[3]);
  const drawsBack = isIn(p, ONCE[0], ONCE[1]) || isIn(p, TWICE[0], TWICE[1]);
  const isNext = p >= WALKS[0];
  const now = isNext ? n + 1 : n;
  const shoved = toStep2(FIRST * ease(p, ONCE[1], ONCE[2]) - BOUNCE * ease(p, ONCE[3] - 0.3, ONCE[3] + 0.3) + SECOND * ease(p, TWICE[1], TWICE[2]));
  const further = stripsBefore(n) === INKS3.length ? toStep2(ROW * ease(p, ...ROW_GIVES)) : 0;
  const walked = Math.max(0, Math.min(1, (p - WALKS[0]) / (WALKS[1] - WALKS[0])));
  const at2 = mix(standsAt(n) + shoved + further - (drawsBack ? STEP : 0), standsAt(n + 1), walked);
  const x = toStep2(mix(at2, HOME2, at2 > HOME2 ? ease(1 - up, 0, 0.9) : ease(1 - up, 0.6, 1)));
  const { drop } = paint;
  if (up > 0) {
    paint.drop = drop + toStep2(36 * (1 - ease(up, standsAt(now) < HOME2 ? 0.4 : 0, 1)));
    r(BOARD, 12, 4, 36, WOOD2);
    const last2 = isNext ? 0 : sideOf(n) - STRIP + further;
    times(stripsBefore(now), (i) => BOARD - STRIP * (i + 1) > last2 && strip(BOARD - STRIP * (i + 1), now - stripsBefore(now) + i));
    if (isNext) {
      paint.drop += toStep2(36 * (1 - ease(p, ...COMES2)));
      laptop(sideOf(now), WHOLE, now);
    } else if (shoved < WHOLE - KEYS2 - STRIP) laptop(sideOf(n), WHOLE - shoved, n);
    else strip(last2, n, isLeaning ? 0 : GAP);
    paint.drop = drop;
  }
  const isWaiting = !isLeaving && (up < 1 || isIn(p, ...COMES2));
  const isWalking = up < 1 ? x !== HOME2 : isIn(p, ...WALKS);
  const look = isGlad && isLast && p >= TWICE[3] ? "happy" : isLeaning && up === 1 ? "shut" : "open";
  const ex = look !== "open" || paint.isBlinking ? 0 : isCalled ? paint.toMinis : isWaiting ? 2 : isWalking ? isLeaving && x < HOME2 ? 3 : -3 : isLeaving ? 0 : 2;
  const isStriding = isWalking && x / STEP % 2 !== 0;
  him({
    dx: x - HOME2,
    look,
    ex,
    ey: isWaiting && !isCalled ? 2 : 0,
    slid: isStriding ? [-2, 2, -2, 2] : look === "shut" ? [-2, -2, -2, -2] : [0, 0, 0, 0]
  });
  if (up === 1 && sat > 0.5 && !isIn(p, WALKS[0], COMES2[1])) hand(x + REACH2 - STEP, 36);
};

// ../busy-clawd/hooks/dials.ts
var DIALS = {
  // Only in the app. A terminal has its characters in one size.
  size: {
    group: "looks",
    title: "His size",
    comes: 100,
    steps: [
      [75, "75%"],
      [100, "100%"],
      [125, "125%"],
      [150, "150%"]
    ],
    less: "Makes him smaller",
    more: "Makes him larger"
  },
  idle: {
    group: "often",
    title: "Idles come",
    comes: 60,
    steps: [
      [20, "every 20 seconds"],
      [30, "every 30 seconds"],
      [40, "every 40 seconds"],
      [60, "every minute"],
      [90, "every 1½ minutes"],
      [120, "every 2 minutes"],
      [180, "every 3 minutes"],
      [300, "every 5 minutes"],
      [600, "every 10 minutes"],
      ["never", "never"]
    ],
    less: "Idles come more often",
    more: "Idles come less often"
  },
  first: {
    group: "often",
    title: "The first after an answer comes",
    comes: 4,
    steps: [
      [4, "after 4 seconds"],
      [10, "after 10 seconds"],
      [20, "after 20 seconds"],
      [30, "after 30 seconds"],
      ["same", "like the others"]
    ],
    less: "The first idle after an answer comes sooner",
    more: "The first idle after an answer comes later"
  },
  silly: {
    group: "often",
    title: "Gets silly in a long think",
    comes: 6,
    steps: [
      ["never", "never"],
      [20, "1 time in 20"],
      [10, "1 time in 10"],
      [6, "1 time in 6"],
      [3, "1 time in 3"],
      [2, "1 time in 2"],
      [1, "every time"]
    ],
    less: "Gets silly in a long think less often",
    more: "Gets silly in a long think more often"
  },
  cheer: {
    group: "often",
    title: "Celebrates answers",
    comes: 0,
    steps: [
      [0, "of any length"],
      [30, "over 30 seconds"],
      [60, "over 1 minute"],
      [300, "over 5 minutes"]
    ],
    less: "Celebrates shorter answers too",
    more: "Celebrates only longer answers"
  },
  sleep: {
    group: "long",
    title: "Falls asleep",
    comes: 300,
    steps: [
      [60, "after 1 minute"],
      [120, "after 2 minutes"],
      [180, "after 3 minutes"],
      [300, "after 5 minutes"],
      [600, "after 10 minutes"],
      [900, "after 15 minutes"],
      [1800, "after 30 minutes"],
      [3600, "after 1 hour"],
      ["never", "never"]
    ],
    less: "Falls asleep sooner",
    more: "Falls asleep later"
  },
  pause: {
    group: "long",
    title: "Stays at his desk if you stop Claude",
    comes: 30,
    steps: [
      [5, "for 5 seconds"],
      [10, "for 10 seconds"],
      [30, "for 30 seconds"],
      [60, "for 1 minute"],
      [120, "for 2 minutes"],
      [300, "for 5 minutes"]
    ],
    less: "Leaves his desk sooner if you stop Claude",
    more: "Stays at his desk longer if you stop Claude"
  },
  screen: {
    group: "long",
    title: "Each screen stays up for at least",
    comes: 1.5,
    steps: [
      [1.5, "1.5 seconds"],
      [3, "3 seconds"],
      [5, "5 seconds"]
    ],
    less: "Screens may change sooner",
    more: "Each screen stays up longer"
  }
};
var DIAL_IDS = Object.keys(DIALS);
var stepFor = ({ steps: steps2 }, kept) => {
  const all2 = steps2.map(([is]) => is);
  if (typeof kept !== "number") return all2.find((is) => is === kept);
  const numbers2 = all2.filter((is) => typeof is === "number");
  if (!(kept >= Math.min(...numbers2) && kept <= Math.max(...numbers2))) return void 0;
  return numbers2.reduce((best, is) => Math.abs(is - kept) < Math.abs(best - kept) ? is : best);
};
var ownIn = (kept, key) => typeof kept === "object" && kept !== null && Object.hasOwn(kept, key) ? kept[key] : void 0;
var dialsFrom = (kept) => Object.fromEntries(
  DIAL_IDS.flatMap((id) => {
    const is = stepFor(DIALS[id], ownIn(kept, id));
    return is === void 0 || is === DIALS[id].comes ? [] : [[id, is]];
  })
);
var setTo = (id, dials) => dials[id] ?? DIALS[id].comes;
var tenthsOf = (id, dials) => {
  const is = setTo(id, dials);
  return typeof is === "number" ? is * 10 : Infinity;
};
var idlesIn = (isFirst, dials) => tenthsOf(isFirst && setTo("idle", dials) !== "never" && setTo("first", dials) !== "same" ? "first" : "idle", dials);
var sillyChance = (dials) => {
  const is = setTo("silly", dials);
  return typeof is === "number" ? 1 / is : 0;
};

// ../busy-clawd/hooks/mail.ts
var isIn2 = (t, from, to) => t >= from && t < to;
var mix2 = (from, to, p) => from + (to - from) * p;
var during2 = (t, from, to, soft2) => ease(t, from, from + soft2) - ease(t, to - soft2, to);
var isNodding = (t, from) => isIn2(t, from, from + 1.3) || isIn2(t, from + 2.6, from + 3.9);
var WALL = "#33443c";
var half2 = (n) => Math.round(n * 2) / 2;
var picture2 = (x, y, rows, inks) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/([^.])\1*/g)) put(half2(x) + run.index, half2(y) + j, run[0].length, 1, inks[run[1] ?? ""] ?? INK);
});
var LEVEL = ["........##", ".....####.", "..#######.", "########..", "..lllllll.", ".....llll.", "........ll"];
var CLIMB = ["##........", ".####.....", ".l######..", "..l#######", "..ll####..", "..llll....", "...ll.....", "...ll.....", "....l....."];
var DIVE = ["....#.....", "...##.....", "...##.....", "..####....", "..####ll..", "..##llllll", ".###llll..", ".####.....", "##........"];
var plane = (x, y, shape, isMirrored = false) => {
  const rows = isMirrored ? shape.map((row) => [...row].reverse().join("")) : shape;
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/[^.]+/g)) edge(half2(x) + run.index, half2(y) + j, run[0].length, 1);
  });
  picture2(x, y, rows, { "#": PAPER, l: LINE });
};
var SHEET = "#e6eae4";
var COARSE_PLANE = ["......##", "########", "..llllll", "......ll"];
var coarsePlane = (x, y, isMirrored) => COARSE_PLANE.forEach((row, j) => {
  for (const run of (isMirrored ? [...row].reverse().join("") : row).matchAll(/([^.])\1*/g)) put(x + run.index * 2, y + j * STEP, run[0].length * 2, STEP, run[1] === "l" ? LINE : SHEET);
});
var [WIDER, HIGHER] = [6, 9];
var LETS_GO = 4;
var fliesFor = (place) => 7.5 + place * 1.2;
var landsAt = ({ flies }) => LETS_GO + flies;
var opensAt = (one2) => landsAt(one2) + (one2.isDiving ? 2 : 1.5);
var thrownFrom = ({ stub: [x, y] }, isRight) => [x + (isRight ? 8 : 0) - 9, y - 5];
var BESIDE_IT = WIDTH - 13;
var flying = (one2, place, room, isOnRight = false) => {
  const { t, from, isDiving, fallen: fallen2 = 0 } = one2;
  const { isCoarse } = paint;
  const his2 = room * HELPER_WIDTH + LEFT;
  const start = [isOnRight ? BESIDE_IT : his2 + from[0], isCoarse && isOnRight ? HIGHER + STEP : from[1]];
  const its = isOnRight ? WIDTH + place * HELPER_WIDTH : (room - 1 - place) * HELPER_WIDTH;
  const way = isOnRight ? 1 : -1;
  const end = isDiving ? [its + INSET + 12, 50] : isCoarse ? [its + INSET + 16 + (isOnRight ? 0 : WIDER), 12 + HIGHER] : [its + INSET + 19, 25];
  const down = HEIGHT * fallen2 ** 2;
  const grid = isOnRight ? 0 : room * HELPER_WIDTH;
  const fly = (x2, y2, shape) => isCoarse ? coarsePlane(grid + 4 * Math.round((x2 - (isOnRight ? 0 : WIDER) - grid) / 4), STEP * Math.round((y2 - HIGHER) / STEP), isOnRight) : plane(x2, y2, shape, isOnRight);
  if (t < LETS_GO) return fly(start[0] - way * ease(t, 2.6, 3.4), mix2(HEIGHT + (isCoarse ? HIGHER : 0), start[1], ease(t, 0, 2.6)) + down, LEVEL);
  if (t >= landsAt(one2)) return isDiving ? void 0 : fly(end[0], end[1] + down, LEVEL);
  const far = way * (end[0] - start[0]);
  const bend2 = Math.min(far / 2, 26);
  const drop = isDiving ? 24 : bend2;
  const past = isCoarse && isOnRight && !isDiving ? 0.85 : 1;
  const spot = (p) => {
    const gone = Math.min(1, p / past) * far;
    const lift2 = (isCoarse ? 24 : 15) * ease(gone, 0, bend2) * (past < 1 ? 1 - ease(p, past, 1) : ease(far - gone, 0, drop));
    return [start[0] + way * (gone - (1 - ease(p, 0, 0.1))), start[1] + (end[1] - start[1]) * (far > 60 ? ease(gone, far - drop, far) : p) - lift2];
  };
  const s = (t - LETS_GO) / one2.flies;
  const [x, y] = spot(s);
  const slope = (spot(Math.min(1, s + 0.06))[1] - y) / (0.06 * far);
  fly(x, Math.max(isCoarse ? HIGHER : 0.5, y) + down, fallen2 > 0 || slope > 0.7 ? DIVE : slope < -0.7 ? CLIMB : LEVEL);
};
var READS = { page: 13, face: 14, nod: 6 };
var READING_STILL = 5;
var PUTS_AWAY = 9.5;
var isHolding = ({ how, t }) => how === "page" && isIn2(t, 0, 12);
var attends = ({ how, t }) => ({
  ey: how !== "page" ? 0 : t < 1 ? -1 : isIn2(t, 2, 7) ? 1 : 0,
  isNodding: how === "page" ? isIn2(t, 7, 8.2) || isIn2(t, 9.4, 10.6) : isNodding(t, how === "face" ? 6 : 1)
});
var holdsAt = ({ t }) => 41 - 3 * ease(t, 0, 1) * (1 - ease(t, PUTS_AWAY, 12));
var heldPage = ({ t }) => {
  const open = ease(t, 0, 2);
  const high = Math.round(4 + 7 * open);
  const x = half2(19 - 5 * open);
  const y = half2(27 + 2 * open + 18 * ease(t, PUTS_AWAY, 12));
  edge(x, y, 10, high);
  put(x, y, 10, high, PAPER);
  if (open > 0.6) times(3, (i) => put(x + 2, y + 2 + i * 2.5, i === 2 ? 4 : 6, 1, LINE));
};
var coarsePage = ({ t }) => {
  const [x, wide] = [17, 12];
  const [top, high] = t < 0.7 || paint.drop > 0 ? [16, 3] : t < 1.4 ? [16, 4] : [20, 5];
  const away = t < PUTS_AWAY ? 0 : STEP * (1 + 2 * Math.floor((t - PUTS_AWAY) / 0.7));
  within(x, 0, x + wide, HEIGHT - STEP, () => {
    r(x, top + away, wide, high * STEP, SHEET);
    [1, 3].filter((i) => i < high - 1).forEach((i) => r(x + 2, top + away + i * STEP, i === 1 ? 8 : 6, paint.isCoarsest ? STEP : 2, LINE));
  });
};
var coarseFace = (x, y, w, h, { t }) => {
  const reaches3 = (from, to) => y + STEP * Math.round(h / STEP * ease(t, from, to));
  within(x, reaches3(12, READS.face), x + w, reaches3(0, 1.5), () => {
    r(x, y, w, h, CLAY);
    [2, 8].forEach((q) => r(x + q, y + STEP, 2, 4, INK));
  });
};
var hisFace = (x, y, { t }) => {
  const top = y + Math.round(11 * ease(t, 12, READS.face));
  within(x, top, x + 14, y + Math.round(11 * ease(t, 0, 1.5)), () => {
    r(x, y, 14, 11, WALL);
    const slide = Math.round(12 * (1 - ease(t, 0.5, 2.5)));
    r(x + 2 + slide, y + 4, 10, 7, CLAY);
    r(x + 4 + slide, y + 6, 1, 2, INK);
    r(x + 9 + slide, y + 6, 1, 2, INK);
  });
};
var ARRIVES = 11.5;
var TYPED = 9;
var PUSHED = 10.5;
var POPS = 17;
var TAKEN = 15;
var SENT = 16.5;
var GOT = 21.5;
var isLetter = ({ way }) => LETTER.turns.some(({ id }) => id === way);
var messageOf = ({ way }) => MESSAGE.turns.find(({ id }) => id === way);
var isThrown = (show2) => messageOf(show2)?.flies === true;
var changesHands = ({ isGetting }) => isGetting ? POPS : PUSHED;
var opens = ({ isGetting }) => isGetting ? GOT : SENT;
var LEAST_READ = 10;
var isReading = (show2) => isLetter(show2) && show2.age === opens(show2) && show2.away === void 0;
var GOES = 5;
var GONE = 7.7;
var TUCKS = 3.4;
var TUCKED = 7;
var THINKS = 55;
var THOUGHT = 2;
var COMES3 = 4.2;
var lastsFor = (show2) => messageOf(show2)?.lasts ?? opens(show2) + GONE;
var stillAt = (show2) => messageOf(show2)?.holds ?? (show2.isGetting ? GOT : LETTER.turns.find(({ id }) => id === show2.way)?.holds ?? 0);
var holdsWork = (show2) => isThrown(show2) ? 1 - ease(show2.t, lastsFor(show2) - 2, lastsFor(show2)) : show2.isOver === true ? show2.over : 1;
var placeAt = (place, isRight) => isRight ? { ...place, middle: place.middle + 8, side: [37, place.side[1]] } : place;
var OUT_OF_SIGHT = HEIGHT;
var REAL = { "#": PAPER, "-": LINE, l: CLAY };
var SEEN = { "#": "#a3b8ad", "-": "#5d766a", l: HAND };
var LETTERS = [
  ["#########", "#-#####-#", "##-lll-##", "###lll###", "#########", "---------"],
  ["###########", "#-#######-#", "##-#####-##", "###-lll-###", "####lll####", "###########", "-----------"],
  ["#############", "#-#########-#", "##-#######-##", "###-#####-###", "####-lll-####", "#####lll#####", "#############", "-------------"],
  ["###############", "#-###########-#", "##-#########-##", "###--#####--###", "#####-lll-#####", "######lll######", "######lll######", "###############", "---------------"]
];
var NOTE = ["##########", "#------###", "##########", "#----##ll#", "#######ll#", "----------"];
var letter = (x, y) => {
  edge(half2(x), half2(y), 15, 9);
  picture2(x, y, LETTERS[3], REAL);
};
var behind = ([x, y, w, h], draw) => within(x, y, x + w, y + h, draw);
var letterAt = (cx, cy, near2, [x, y, w, h]) => {
  const rows = LETTERS[near2 < 0.2 ? 0 : near2 < 0.5 ? 1 : near2 < 0.8 ? 2 : 3] ?? LETTERS[3];
  const [wide, high] = [rows[0]?.length ?? 0, rows.length];
  const [left, top] = [half2(cx - wide / 2), half2(cy - high / 2)];
  if (near2 >= 0.8) return letter(left, top);
  within(-LEFT, 0, x - 2, HEIGHT, () => {
    edge(left, top, wide, high);
    picture2(left, top, rows, REAL);
  });
  within(x - 2, 0, x + w, y + h, () => picture2(left, top, rows, SEEN));
};
var page = (x, y, wide, high) => {
  const [left, top, across, tall] = [half2(x), half2(y), Math.round(wide), Math.round(high)];
  edge(left, top, across, tall);
  put(left, top, across, tall, PAPER);
  put(left, top + tall - 1, across, 1, LINE);
  times(Math.floor((tall - 4) / 3), (i) => put(left + 2, top + 2 + i * 3, across - (i % 2 === 0 ? 6 : 8), 1, LINE));
  if (tall > 9) put(left + across - 6, top + tall - 5, 3, 3, CLAY);
};
var SMALL = { wide: 16, body: 11, high: 14 };
var other = ([gx, gy, , gh], { x, down = 0, ex = 0, ey = 0, look = "open", step: step2 = -1, wave: wave3 = 0, busy = 0 }) => {
  const left = Math.round(gx + x);
  const top = Math.round(gy + gh - SMALL.high + down);
  [1, 4, 10, 13].forEach((q, i) => r(left + q, top + SMALL.body, 2, 3 - (step2 === i % 2 ? 1 : 0), CLAY));
  if (busy < 1) r(left - 3, top + 5, 3, 3, CLAY);
  if (busy < 2) r(left + SMALL.wide, top + 5 - wave3, 3, 3, CLAY);
  r(left, top, SMALL.wide, SMALL.body, CLAY);
  [3, 12].forEach((q) => {
    const at2 = left + q + ex;
    if (look === "open") return r(at2, top + 3 + ey, 1, 3, INK);
    if (look === "shut") return r(at2 - 1, top + 4, 3, 1, INK);
    r(at2 - 1, top + 4, 1, 1, INK);
    r(at2, top + 3, 1, 1, INK);
    r(at2 + 1, top + 4, 1, 1, INK);
  });
};
var stepping = (u, ...walks) => walks.some(([from, to]) => isIn2(u, from, to)) ? Math.floor(u / 1.2) % 2 : -1;
var reads = ([gx, gy, , gh], x, down, open) => {
  const top = gy + gh - 7 + down;
  const left = Math.round(gx + x) + 3;
  const fold = Math.round(top + NOTE.length * (1 - open));
  within(gx, 0, WIDTH, fold, () => picture2(left, top, LETTERS[0], SEEN));
  within(gx, fold, WIDTH, HEIGHT, () => picture2(left, top, NOTE, SEEN));
  [1, 13].forEach((q) => r(gx + x + q, top + 1, 2, 2, HAND));
};
var middleOf = ([, , w]) => Math.round((w - SMALL.wide) / 2) + 1;
var asideOf = ([, , w]) => w - SMALL.wide - 5;
var heldBy = ([gx, gy, , gh], x, down) => [gx + x - 4, gy + gh - 7 + down];
var ALONG = 12;
var BACK = 1.2;
var LOOKS_UP = 11;
var following = (read, wide, lines) => {
  const page3 = ALONG * lines;
  const p = read % (5 * page3 + 2 * LOOKS_UP);
  const looks = (from) => during2(p, from, from + LOOKS_UP, BACK);
  const up = looks(2 * page3) + looks(5 * page3 + LOOKS_UP);
  const q = p < 2 * page3 ? p : Math.min(5 * page3, Math.max(2 * page3, p - LOOKS_UP));
  const line = Math.floor(q / ALONG) % lines;
  const back = ease(q % ALONG, ALONG - BACK, ALONG);
  return { along: Math.min(wide, Math.floor(q % ALONG / (ALONG - BACK) * (wide + 1))) * (1 - back), down: mix2(line, (line + 1) % lines, back), up };
};
var BLINKS = [16, 40, 43, 96, 122, 166];
var isShut = (read) => BLINKS.some((at2) => isIn2(read % 187, at2, at2 + 2));
var waiting = (read) => {
  const p = read % 187;
  return { ex: -1, ey: isIn2(p, 64, 78) || isIn2(p, 140, 150) ? 1 : 0, look: isShut(read) ? "shut" : "open", step: stepping(p, [108, 112.8]) };
};
var studying = (read, g) => {
  const { along: along4, down, up } = following(read, 2, 2);
  const stays = 1 - ease(g, 0, 1);
  return { ex: mix2(along4 - 1, -2, up) * stays, ey: down * (1 - up) * stays, look: g > 0 ? "happy" : isShut(read) ? "shut" : "open", busy: 2 };
};
var watching = (u, from, g) => ({
  // A smile is wider than an open eye, and there is just room for it this far to the side.
  ex: 2 * ease(u, from, from + 1) - ease(g, 0, 0.6) - ease(g, GOES, GONE),
  ey: 0,
  isAside: false,
  look: isIn2(g, 0.6, GONE) ? "happy" : void 0,
  lift: 0
});
var says = (g) => ({ ex: -1, look: "happy", wave: (3 + Math.sin(g * 1.8)) * during2(g, 0, GOES + 1, 1) });
var hops = (g) => 2 * Math.sin(Math.min(1, g / 3) * Math.PI);
var thoughtOf = (read, g, away) => ({
  t: Math.max(0, read - THINKS),
  size: Math.max(0, Math.min(1, (read - THINKS) / THOUGHT, 1 - g / THOUGHT, 1 - away / 0.4))
});
var towards = (rest, [x, y], p) => {
  const from = rest ?? [x, OUT_OF_SIGHT];
  return p <= 0 ? rest === void 0 ? OUT_OF_SIGHT : 0 : [mix2(from[0], x, p), mix2(from[1], y, p)];
};
var lowOf = (one2) => typeof one2 === "number" ? one2 : OUT_OF_SIGHT;
var goesAway = (away) => ({
  drops: OUT_OF_SIGHT * Math.min(1, away / 0.55) ** 2,
  leaves: ease(away, 0, 0.6),
  slackens: 1 - ease(away, 0, 0.45),
  returns: ease(away, 0.5, 1)
});
var letsGo = (one2, away) => {
  const { drops, returns } = goesAway(away);
  if (away === 0) return one2;
  if (typeof one2 === "number") return one2 * (1 - returns);
  return drops < OUT_OF_SIGHT ? [one2[0], one2[1] + drops] : OUT_OF_SIGHT * (1 - returns);
};
var rounded = (i, tall) => Math.sqrt(Math.max(0, 1 - ((i + 0.5) / (tall / 2) - 1) ** 2));
var TALL = 17;
var bulge = ([x], y, far) => times(TALL, (i) => {
  const e = Math.round(far * rounded(i, TALL));
  if (e < 1) return;
  r(x - 2 - e, y - TALL / 2 + i, 2, 1, GRAY);
  r(x - e, y - TALL / 2 + i, e, 1, WALL);
});
var GIVES2 = "#50685c";
var SHINES = "#a9beb3";
var pocket = ([x], y, far) => times(TALL, (i) => {
  const e = Math.round(far * rounded(i, TALL));
  if (e < 1) return;
  const top = y - TALL / 2 + i;
  r(x - 2, top, e + 1, 1, GIVES2);
  r(x - 1 + e, top, 2, 1, GRAY);
  if (i < TALL / 2 && e > 2) r(x - 2 + e, top, 1, 1, SHINES);
});
var wobble = (since) => since < 0 || since > 4.5 ? 0 : 4 * Math.abs(Math.cos(since * 1.5)) * (1 - since / 4.5);
var popping = (u, from, g) => {
  const p = Math.max(0, Math.min(1, (u - from) / 3)) - 1;
  return 16 * (ease(g, GOES, GONE) - (2.4 * p ** 3 + 1.4 * p ** 2));
};
var pushesIn = ({ u, g, read, away }, { glass, side, hands }) => {
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves, slackens } = goesAway(away);
  const push = ease(u, 6, PUSHED);
  const down = popping(u, 0.2, g) + 16 * leaves - hops(g);
  const x = asideOf(glass);
  const cy = side[1] + 4.5;
  const rises = (HEIGHT - side[1]) * (1 - ease(u, 3.2, 5.6));
  const cx = mix2(side[0], gx - 6, push) + 7.5;
  const holding = [Math.min(side[0] - 1, cx - 9.5), side[1] + 3 + rises];
  const right = u < 3.2 ? OUT_OF_SIGHT * ease(u, 1.4, 3.2) : u < PUSHED - 1 ? holding : towards(hands[1], holding, 1 - ease(u, PUSHED - 1, PUSHED + 1.5));
  return {
    ...watching(u, 5, g),
    thought: thoughtOf(read, g, away),
    low: [0, lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      other(glass, { x, down, ...u < TAKEN ? { ex: -1, look: isIn2(u, 2.6, 5.6) ? "happy" : "open", busy: u > PUSHED + 2 ? 1 : 0 } : studying(read, g) });
      if (u >= TAKEN) reads(glass, x, down, ease(u, TAKEN, SENT));
    },
    front: () => {
      if (isIn2(u, 3.2, PUSHED)) {
        pocket(glass, cy, Math.max(0, cx + 9.5 - gx) * ease(u, 5.5, 8) * slackens);
        letterAt(cx, cy + rises + drops, 1, glass);
      } else if (u >= PUSHED) {
        bulge(glass, cy, wobble(u - PUSHED) * slackens);
        const takes2 = ease(u, PUSHED + 0.5, PUSHED + 3);
        const brings = ease(u, PUSHED + 3, TAKEN);
        const [hx, hy] = heldBy(glass, x, down);
        if (u < TAKEN) behind(glass, () => letterAt(mix2(mix2(gx + 5, hx, takes2), gx + x + 7.5, brings), mix2(cy, hy, takes2) + 3 * brings + 30 * leaves, 0.75 * (1 - takes2), glass));
      }
      holds(letsGo(right, away));
    }
  };
};
var holds = (one2) => {
  if (typeof one2 !== "number") hand(one2[0], one2[1]);
};
var tucked = (g) => (HEIGHT + 4) * ease(g, TUCKS, TUCKED);
var comesUp = (g) => OUT_OF_SIGHT * (1 - ease(g, TUCKED, TUCKED + 2));
var comesThrough = ({ u, read, g, away }, { glass, side, hands }) => {
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves, slackens } = goesAway(away);
  const down = popping(u, 6, g) + 16 * leaves - hops(g);
  const tries = 4 * during2(u, 11.6, 13, 0.7);
  const push = ease(u, 13, POPS);
  const x = mix2(asideOf(glass), 11, ease(u, 10.6, 11.8)) - 5 * push + (middleOf(glass) - 4) * ease(u, POPS + 0.5, POPS + 3);
  const cy = side[1] + 4.5;
  const [hx, hy] = heldBy(glass, x, down);
  const hop2 = ease(u, POPS, POPS + 1.8);
  const at2 = mix2(gx - 9, side[0], hop2);
  const { along: along4, down: line, up } = following(read, 2, 3);
  const y = side[1] - 3 * Math.sin(hop2 * Math.PI) + 2 * up + tucked(g);
  const right = g < TUCKED ? towards(hands[1], [at2 - 2, y + 3], ease(u, POPS - 2.5, POPS)) : comesUp(g);
  const starts = ease(u, POPS + 3, GOT) * (1 - ease(g, 0, 1));
  return {
    ex: (ease(u, 8.6, 9.4) + ease(u, 11.2, 12)) * (1 - ease(g, GOES, GONE)) - (2 - along4) * (1 - up) * starts,
    ey: line * (1 - up) * starts,
    isAside: false,
    look: isIn2(u, 9.4, 11.2) ? "happy" : void 0,
    lift: 0,
    thought: thoughtOf(read, g, away),
    low: [0, lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      other(glass, {
        x,
        down,
        ...u < GOT ? { ex: -1, look: isIn2(u, 8.8, 10.8) ? "happy" : "open", step: stepping(u, [10.6, 11.8], [13.5, 16.5], [POPS + 0.5, POPS + 3]) } : g === 0 ? waiting(read) : says(g)
      });
    },
    front: () => {
      if (u < POPS) {
        const cx = hx - tries * 0.5 - 7 * push;
        const mid = mix2(hy, cy, ease(u, 10.8, 12));
        const near2 = 0.75 * push;
        const from = cx - (near2 < 0.2 ? 4.5 : near2 < 0.5 ? 5.5 : 6.5);
        bulge(glass, cy, Math.max(tries * 0.7, push > 0 ? gx - from + 2 : 0) * slackens);
        within(gx - 40, gy, gx + gw, gy + gh, () => letterAt(cx + (push > 0 ? 24 * leaves : 0), mid + 24 * leaves, near2, [gx - 40, gy, gw + 40, gh]));
        behind(glass, () => r(cx + 3 * near2 + 3, mid + 24 * leaves, 3, 2, HAND));
      } else {
        bulge(glass, cy, wobble(u - POPS) * 1.5 * slackens);
        const open = ease(u, POPS + 2, POPS + 4);
        if (open === 0) letter(at2, y + drops);
        else if (g < TUCKED) page(at2, y - 3 * open + drops, 15, 9 + 6 * open);
      }
      holds(letsGo(right, away));
    }
  };
};
var lapOf = ({ middle, eyes: high }) => [middle - 8, high + 5];
var reach2 = ([gx, , gw], x, at2, y) => within(-LEFT, 0, gx + gw, HEIGHT, () => {
  r(at2, y, Math.max(0, gx + x - at2), 3, CLAY);
  r(at2, y, 3, 3, HAND);
});
var frontOf = ({ glass, pass }) => Math.max(2, pass[0] + 17 - glass[0]);
var walking2 = (glass, u, from, g) => mix2(glass[2] + (g === 0 ? 10 : 4), middleOf(glass), ease(u, from, from + 3.4) - ease(g, GOES, GONE + 0.5));
var isTaken = ({ u, read, g, away }, place) => {
  const { glass, pass, hands } = place;
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves } = goesAway(away);
  const near2 = ease(u, 5.6, 8) - ease(u, PUSHED + 0.5, PUSHED + 4);
  const x = walking2(glass, u, 0, g) + (frontOf(place) - middleOf(glass)) * near2 + (gw + 12) * leaves;
  const isReaching = isIn2(u, 7.4, PUSHED + 2.6);
  const [lx, ly] = lapOf(place);
  const offer = ease(u, 5.5, 8);
  const at2 = mix2(lx, pass[0], offer);
  const y = mix2(ly, pass[1], offer) + (HEIGHT - ly) * (1 - ease(u, 3.4, 5.4));
  const stub2 = Math.min(gy + gh - 6, pass[1] + 1);
  const fetches = OUT_OF_SIGHT * ease(u, 1.6, 3.4);
  const left = u < 3.4 ? fetches : towards(hands[0], [at2 - 2, y + 3], 1 - ease(u, PUSHED, PUSHED + 2.5));
  const right = u < 3.4 ? fetches : towards(hands[1], [Math.min(at2, lx + 2) + 13, y + 3], 1 - ease(u, 6, 8.4));
  const both = (ease(u, 0, 3.4) - ease(u, PUSHED + 1, PUSHED + 4)) * (1 - goesAway(away).returns);
  return {
    ...watching(u, 5.4, g),
    ey: isIn2(u, 3.6, 5.4) ? 1 : 0,
    thought: thoughtOf(read, g, away),
    low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
    both,
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      other(glass, {
        x,
        down: -hops(g),
        ...u < TAKEN ? { ex: away === 0 ? -1 : 0, look: isIn2(u, 3.4, 5.6) ? "happy" : "open", busy: isReaching || u > PUSHED + 2 ? 1 : 0 } : studying(read, g),
        step: away > 0 ? Math.floor(away * 6) % 2 : g > 0 ? stepping(g, [GOES, GONE]) : stepping(u, [0, 3.2], [5.6, 8], [PUSHED + 0.5, PUSHED + 4])
      });
      if (u >= TAKEN) reads(glass, x, -hops(g), ease(u, TAKEN, SENT));
    },
    front: () => {
      if (isIn2(u, 3.4, PUSHED)) letter(at2, y + drops);
      if (isIn2(u, 7.4, PUSHED)) reach2(glass, x, mix2(gx + x - 3, pass[0] + 13, ease(u, 7.4, 9) * (1 - leaves)), stub2);
      if (isIn2(u, PUSHED, TAKEN)) {
        const back = ease(u, PUSHED, PUSHED + 3);
        const [hx, hy] = heldBy(glass, x, 0);
        const brings = ease(u, PUSHED + 3, TAKEN);
        const cx = mix2(mix2(pass[0] + 7.5, hx, Math.max(back, leaves)), gx + x + 7.5, brings);
        letterAt(cx, mix2(pass[1] + 4.5, hy, back) + 3 * brings, 1 - Math.max(back, leaves), glass);
        if (isReaching) reach2(glass, x, Math.min(cx + mix2(5.5, 2.5, back), gx + x - 3), mix2(stub2, gy + gh - 9, back));
      }
      holds(letsGo(left, away));
      holds(letsGo(right, away));
    }
  };
};
var leansOut = ({ u, read, g, away }, place) => {
  const { glass, pass, hands } = place;
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves } = goesAway(away);
  const near2 = ease(u, 11, 13.6) - ease(u, POPS + 1.5, POPS + 4);
  const x = walking2(glass, u, 5.4, g) + (frontOf(place) - middleOf(glass)) * near2 + (gw + 12) * leaves;
  const out = ease(u, 12.6, 15.8);
  const isReaching = isIn2(u, 12.6, POPS + 2);
  const [lx, ly] = lapOf(place);
  const open = ease(u, POPS + 2.5, POPS + 4.5);
  const at2 = mix2(pass[0], lx, ease(u, POPS + 0.4, POPS + 2)) - open;
  const { along: along4, down: line, up } = following(read, 3, 2);
  const y = mix2(pass[1], ly, ease(u, POPS, POPS + 1)) + up + tucked(g);
  const wide = 15 + 2 * open;
  const takes2 = ease(u, POPS - 2.5, POPS);
  const [left, right] = g >= TUCKED ? [comesUp(g), comesUp(g)] : [towards(hands[0], [at2 - 2, y + 2], takes2), towards(hands[1], [at2 + wide - 2, y + 2], takes2)];
  const both = (ease(u, POPS - 4, POPS - 0.6) - ease(g, TUCKED, TUCKED + 3)) * (1 - goesAway(away).returns);
  const stub2 = Math.min(gy + gh - 6, pass[1] + 1);
  const starts = ease(u, POPS + 0.5, POPS + 1.5) * (1 - up) * (1 - ease(g, 0, 1));
  return {
    ex: mix2((ease(u, 8, 9) + ease(u, 11.2, 12)) * (1 - ease(g, GOES, GONE)), along4 - 2, starts),
    ey: line * starts,
    isAside: false,
    look: isIn2(u, 9.4, 11.2) ? "happy" : void 0,
    lift: 0,
    thought: thoughtOf(read, g, away),
    low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
    both,
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      other(glass, {
        x,
        down: -hops(g),
        ...u < GOT ? { ex: away > 0 ? 0 : -1, look: isIn2(u, 8.8, 11) ? "happy" : "open", busy: isReaching ? 1 : 0, step: stepping(u, [5.4, 8.6], [11, 13.6], [POPS + 1.5, POPS + 4]) } : g === 0 ? waiting(read) : { ...says(g), step: stepping(g, [GOES, GONE]) },
        ...away > 0 && { step: Math.floor(away * 6) % 2 }
      });
    },
    front: () => {
      const [hx, hy] = heldBy(glass, x, 0);
      if (u < POPS) {
        const cx = mix2(hx, pass[0] + 7.5, out * (1 - leaves));
        letterAt(cx, mix2(hy, pass[1] + 4.5, out), out * (1 - leaves), glass);
        if (isReaching) reach2(glass, x, Math.min(gx + x - 3, cx + mix2(3.5, 5.5, out)), mix2(gy + gh - 9, stub2, out));
        else behind(glass, () => r(cx + 3, hy, 3, 2, HAND));
      } else {
        const back = Math.max(ease(u, POPS, POPS + 2), leaves);
        if (isReaching) reach2(glass, x, mix2(pass[0] + 13, gx + x - 3, back), mix2(stub2, gy + gh - 9, back));
        if (open === 0) letter(at2, y + drops);
        else if (g < TUCKED) page(at2, y + drops, wide, 9 + 2 * open);
      }
      holds(letsGo(left, away));
      holds(letsGo(right, away));
    }
  };
};
var portrait = (x, floor, { color, worn: worn2 }, isShut2) => {
  if (worn2?.character !== void 0) return pictured(() => worn2.character?.(x - 7, floor));
  r(x - 6, floor - 8, 12, 8, CLAY);
  pictured(() => worn2 === void 0 ? ownHat(x - 6, floor - 8, color) : worn2.body(x - 6, floor - 8, floor));
  worn2?.face(x - 4, floor - 6);
  [x - 4, x + 3].forEach((q) => r(q, floor - (isShut2 ? 5 : 6), 1, isShut2 ? 1 : 2, INK));
};
var calls = ({ to = 0, was, isSeen }, u, away, { glass }, known2) => {
  const { leaves } = goesAway(away);
  return {
    ex: 0,
    ey: 0,
    isAside: isSeen === true && u > TYPED + 1 && away === 0,
    lift: 0,
    low: [0, 0],
    screen: () => {
      const [x, y, w, h] = glass;
      r(x, y, w, h, WALL);
      const comes2 = was === void 0 ? ease(u, 0, 2) : ease(u, 1, 2.5);
      if (was !== void 0 && comes2 === 0) portrait(x + 9, y + h - 1 + 14 * ease(u, 0, 1), known2(was), false);
      else portrait(x + 9, y + h - 1 + 14 * Math.max(1 - comes2, leaves), known2(to), isSeen !== true && isNodding(u, ARRIVES - 0.5));
      const go = Math.max(ease(u, TYPED, ARRIVES), leaves);
      const left = x + 13 - go * 13;
      const wide = Math.round((w - 15) * (1 - go) * comes2);
      if (wide < 2) return;
      r(left + 1, y + 2, wide, 8, PAPER);
      r(left + 1, y + 10, 2, 2, PAPER);
      r(left + 3, y + 4, Math.min(wide - 4, u * 2), 2, CLAY);
      r(left + 3, y + 7, Math.min(wide - 7, Math.max(0, u - 5) * 2.4), 1, LINE);
    }
  };
};
var throws = (_, t, away) => ({ ex: 0, ey: 0, isAside: isIn2(t, 1, 9) && away === 0, lift: 5 * during2(t, 0.5, 7, 2.5) * (1 - ease(away, 0, 1)), low: [0, 0] });
var MESSAGE = {
  id: "message",
  title: "Messaging a subagent",
  when: "When Claude writes to one of its own agents",
  turns: [
    { id: "plane", name: "A paper plane", flies: true, still: 7, lasts: 9, next: 7, holds: 0, pose: throws },
    { id: "call", name: "A call", still: 12, lasts: 15, next: 12.5, holds: 8, pose: calls }
  ]
};
var LETTER = {
  id: "letter",
  title: "Letters between sessions",
  when: "When Claude writes to another session, or hears from one",
  turns: [
    { id: "jelly", name: "Pushed through the screen", still: 9, holds: 5.6, gives: pushesIn, gets: comesThrough },
    { id: "walk", name: "Handed over", still: 9.5, holds: 5.4, gives: isTaken, gets: leansOut }
  ]
};
var VISITOR = [".cccccc.", ".ckcckc.", "cccccccc"];
var WAVING = [".cccccc.", ".ckcckcc", "ccccccc."];
var HAS_PAGE = "ccwwwwcc";
var [LEGS, GOES_ON2, PAGE_ENDS] = ["..c..c..", ".cccccc.", "..wllw.."];
var ENVELOPE = ["wllllw", "wwrrww"];
var OPENED = ["wwwwww", "wllllw", "wwwwww", "wlllww"];
var INKS4 = { c: CLAY, k: INK, w: PAPER, l: LINE, r: RED };
var steps = (n) => STEP * Math.round(n / STEP);
var whole2 = (n) => 2 * STEP * Math.round(n / (2 * STEP));
var handsOver = ({ u, read, g, away }, { glass, side, eyes: face }, isGetting) => {
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves } = goesAway(away);
  const down = steps(popping(u, isGetting ? 6 : 0.2, g) + 16 * leaves);
  const x = STEP * Math.floor((gx + gw - 16) / STEP);
  const top = whole2(gy + gh - 14) + down;
  const [near2, high] = [STEP * Math.floor((gx - 14) / STEP), whole2(Math.max(side[1], face - 1))];
  const [far, low] = [x - 12, top + 2 * STEP];
  const p = isGetting ? 1 - ease(u, 12, POPS) : ease(u, 6.5, PUSHED);
  const rises = isGetting ? 0 : (HEIGHT - high) * (1 - ease(u, 2.5, 5));
  const isOpen = isGetting && u >= POPS + 2;
  const fetches = isGetting ? g < TUCKED ? OUT_OF_SIGHT * ease(u, POPS - 2.5, POPS) : comesUp(g) : OUT_OF_SIGHT * (ease(u, 1.4, 3.2) - ease(u, PUSHED, PUSHED + 1.5));
  return {
    ...watching(u, 5, g),
    // What he was given is right beside his face, so he looks straight ahead over it, and smiles once it is gone.
    ...isGetting && { ex: 2 * during2(u, 8.6, 13.5, 1), look: isIn2(g, TUCKS + 2, GONE) ? "happy" : void 0 },
    thought: thoughtOf(read, g, away),
    low: [0, lowOf(letsGo(fetches, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL);
      const hasPage = !isGetting && u >= TAKEN && g === 0;
      const upper = g > 0 && g < GOES + 1 && Math.floor(g * 0.8) % 2 === 0 ? WAVING : VISITOR;
      const hasLegs = (gy + gh) % (2 * STEP) === 0;
      const seen = [upper[0], upper[1], hasPage ? HAS_PAGE : upper[2], !hasLegs ? GOES_ON2 : hasPage ? PAGE_ENDS : LEGS];
      dotted(x, top, g === 0 && read > 0 && isShut(read) ? seen.map((row) => row.replaceAll("k", "c")) : seen, INKS4);
    },
    front: () => {
      if (!isGetting && (u < 2.5 || u >= TAKEN)) return;
      const [at2, y] = [mix2(near2, far, p), whole2(mix2(high, low, p) + rises + drops + tucked(g) * (isGetting ? 1 : 0))];
      const draw = () => dotted(STEP * Math.round(at2 / STEP), y, isOpen ? OPENED : ENVELOPE, INKS4);
      if (p === 1) return behind(glass, draw);
      draw();
      if (p < 0.3) r(near2 - STEP, y + STEP, STEP, STEP, HAND);
    }
  };
};
var stage = (show2, at2, isRight, known2) => {
  const { way, isGetting, t, away = 0 } = show2;
  const place = placeAt(at2, isRight);
  const message = messageOf(show2);
  if (message !== void 0) return message.pose(show2, t, away, place, known2);
  if (paint.isCoarse) return handsOver({ u: Math.min(t, opens(show2)), read: show2.line ?? 0, g: Math.max(0, t - opens(show2)), away }, place, isGetting);
  const { gives, gets } = LETTER.turns.find(({ id }) => id === way) ?? { gives: pushesIn, gets: comesThrough };
  return (isGetting ? gets : gives)({ u: Math.min(t, opens(show2)), read: show2.line ?? 0, g: Math.max(0, t - opens(show2)), away }, place);
};

// ../busy-clawd/hooks/nap.ts
var mix3 = (from, to, p) => from + (to - from) * p;
var at = (from, to, p) => Math.round(mix3(from, to, p));
var bump2 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var REPEATS = 3;
var WAITS = 5;
var TURNS = 3.5;
var [REPEATS_THERE, TURNS_THERE] = [1, 5];
var typedAt = (t, most, isInTerminal) => {
  if (t < WAITS) return { letters: t < 0 ? 0 : 1, turned: 1 };
  const [repeats, turns] = isInTerminal ? [REPEATS_THERE, TURNS_THERE] : [REPEATS, TURNS];
  const fills = most / repeats;
  const p = (t - WAITS) % (fills + turns);
  return p < fills ? { letters: Math.min(most, 1 + Math.floor(p * repeats + 1e-3)), turned: 1 } : { letters: 0, turned: (p - fills) / turns };
};
var BEFORE_KEY = -25;
var STILL_PAGE = 8;
var PITCH = 5;
var roomOn = (w, h, isInTerminal) => isInTerminal ? [Math.floor(w / ACROSS2) - 2, Math.floor(h / DOWN)] : [Math.floor((w - 2) / PITCH), Math.floor((h - 2) / PITCH)];
var isWritten = (t, [, , w, h], isInTerminal = false) => {
  const [across, down] = roomOn(w, h, isInTerminal);
  return typedAt(t, across * down, isInTerminal).letters >= across;
};
var letters = (x, y, across, many) => {
  const lines = Math.ceil(many / across);
  const inLine = (j) => Math.min(across, many - j * across);
  const deep = (i) => Math.ceil((many - i) / across) * PITCH - 1;
  times(Math.min(across, many), (i) => put(x + i * PITCH + 1, y, 1, deep(i), INK));
  times(lines, (j) => {
    const top = y + j * PITCH;
    put(x, top - (j === 0 ? -1 : 2), across * PITCH - 1, j === 0 ? 1 : 4, PAPER);
    if (j > 0) put(x, top - 2, inLine(j - 1) * PITCH - 1, 1, INK);
    put(x, top, inLine(j) * PITCH - 1, 1, INK);
    if (j === lines - 1) put(x, top + 3, inLine(j) * PITCH - 1, 1, INK);
  });
  times(Math.min(across, many) - 1, (i) => put(x + i * PITCH + 4, y, 1, deep(i + 1), PAPER));
  times(many, (i) => put(x + i % across * PITCH + 2, y + Math.floor(i / across) * PITCH + 1, 1, 1, INK));
};
var realLetters = (x, y, across, down, { letters: typed, turned }, isWaiting) => {
  const [left, top] = [(Math.ceil(x / ACROSS2) + 1) * ACROSS2, Math.ceil(y / DOWN) * DOWN];
  const type2 = (i, row, sign2) => put(left + i % across * ACROSS2, top + row * DOWN, ACROSS2, DOWN, signed(INK, sign2));
  const gone = turned < 1 ? Math.floor(turned * (down + 1)) : 0;
  times(turned < 1 ? across * down : typed, (i) => {
    const row = Math.floor(i / across) - gone;
    if (row >= 0) type2(i, row, "z");
  });
  if (turned === 1 && typed < across * down && !isWaiting) type2(typed, Math.floor(typed / across), "│");
};
var zeds = (x, y, w, h, t) => {
  const [across, down] = roomOn(w, h, paint.isCoarse);
  const most = across * down;
  const page3 = typedAt(t, most, paint.isCoarse);
  const { letters: typed, turned } = page3;
  const isWaiting = t < 0 && Math.floor((t - BEFORE_KEY) / 5) % 2 === 1;
  r(x, y, w, h, PAPER);
  if (paint.isCoarse) return realLetters(x, y, across, down, page3, isWaiting);
  const gone = Math.round((h + 2) * ease(turned, 0, 1));
  within(x, y, x + w, y + h, () => {
    if (turned < 1) {
      within(x, 0, x + w, y + h - gone, () => letters(x + 2, y + 2 - gone, across, most));
      r(x, y + h - gone, w, 2, PALE);
    }
    const top = turned < 1 ? y + h + 2 - gone : y;
    if (typed > 0) letters(x + 2, top + 2, across, typed);
    if (typed < most && !isWaiting) r(x + 2 + typed % across * PITCH, top + 2 + Math.floor(typed / across) * PITCH, 1, 4, INK);
  });
};
var [NODS2, JERKS, IS_AWAKE, BREATHES, DROPS, HITS, SETTLES] = [6, 12, 13.6, 20, 21.4, 24.2, 26.3];
var LIES = 28;
var CLOCK_COMES = 30;
var BREATH = 34;
var STILL_ASLEEP = LIES + BREATH;
var [LIFTS, IS_UP, DROPS_KEY, LOOKS2, LOOKED] = [QUIET + 1, QUIET + 9, QUIET + 14, QUIET + 18, QUIET + 32];
var CLEARS = QUIET + 26;
var WAKES = QUIET + 34;
var WAKES_ON_BOX = QUIET + 20;
var LOOKS_AGAIN = QUIET + 18;
var downAt = (t) => {
  const nod = paint.isCoarse ? 0.5 : 0.22;
  if (t < NODS2) return 0;
  if (t < JERKS) return nod * ease(t, NODS2, JERKS);
  if (t < IS_AWAKE) return nod * (1 - ease(t, JERKS, IS_AWAKE));
  if (t < DROPS) return -0.06 * bump2(t, BREATHES, DROPS);
  if (t < HITS) return ((t - DROPS) / (HITS - DROPS)) ** 2;
  return 1 + 0.12 * bump2(t, HITS, SETTLES);
};
var isShutAt2 = (t) => isIn(t, 9, JERKS) || t >= DROPS;
var stillDown = ({ rung = 0, leaving = 0 }) => (1 - ease(rung, LIFTS, IS_UP)) * (1 - ease(leaving, 0, 1));
var HEAD = 11;
var COLLAR5 = 10;
var lies = (x, ground, w) => [x, ground - HEAD, w, HEAD];
var FLOPS = 0.7;
var leftArm = (p, [x], up, down) => stub(x - at(4, 5, p), at(up, down, Math.max(0, p)));
var rightArm = (p, [x, , w], up, down) => stub(x + w - at(1, 0, p), at(up, down, Math.max(0, p)), true);
var reaches = (p, [x, , w], up, down, far, high) => {
  const y = at(up, down, p);
  stub(x + w - 1, y, true);
  if (Math.round(2 * p) > 0) stub(x + w - 1 + Math.round(2 * p), y, true);
  if (p < FLOPS) hand(x + w + at(far, 5, p), at(high, down, p));
  else r(x + w + at(far, 5, p), y, 4, 3, HAND);
};
var legsTo = ([x, y, , h], ground) => {
  const long = ground - y - h + 1;
  if (long > 1) [2, 6, 16, 20].forEach((q) => r(x + q, y + h - 1, 2, long, CLAY));
};
var ON_LAPTOP = {
  up: [12, 27, 24, 17],
  down: lies(17, 44, 27),
  face: [7, 12],
  line: 41,
  clock: -12,
  drops: 30,
  floor: 48,
  side: 3,
  lean: 2,
  behind: (p, box) => {
    legsTo(box, 48);
    leftArm(p, box, 35, 41);
    reaches(p, box, 35, 38, 3, 35);
  }
};
var onGiant = (isRight) => ({
  up: [isRight ? 14 : 6, 20, 24, 16],
  down: lies(isRight ? 11 : 5, 40, 27),
  face: [7, 12],
  line: 40,
  clock: 58,
  drops: 2,
  behind: (p, box) => {
    legsTo(box, 40);
    leftArm(p, box, 28, 36);
    rightArm(p, box, 28, 36);
  }
});
var ON_BIG = {
  up: [12, 23, 24, 20],
  down: lies(14, 42, 28),
  face: [7, 12],
  line: 42,
  clock: 58,
  drops: 3,
  perch: 40,
  behind: (p, box) => {
    if (p >= FLOPS) return;
    leftArm(p, box, 32, 39);
    rightArm(p, box, 32, 39);
  },
  over: (p, [x, , w]) => {
    if (p < FLOPS) return [x - 4, x + w].forEach((q) => hand(q, at(36, 39, p)));
    within(0, 0, 60, 43, () => [0, 2].forEach((q) => {
      stub(x - 5 + q, 40);
      stub(x + w - 2 + q, 40, true);
    }));
  }
};
var BIG_IN_TERMINAL = {
  up: [12, 23, 24, 20],
  down: [12, 32, 24, 12],
  face: [7, 12, 5],
  line: 42,
  clock: 58,
  drops: 3,
  behind: (p) => {
    if (p >= FLOPS) return;
    stub(8, 32);
    stub(35, 32, true);
  },
  over: (p) => [8, 36].forEach((x) => hand(x, p < FLOPS ? 36 : 40))
};
var onBig = () => paint.isCoarse ? BIG_IN_TERMINAL : ON_BIG;
var ON_SMALL = {
  up: [10, 28, 24, 18],
  down: lies(17, 47, 27),
  face: [7, 12],
  line: 44,
  clock: 58,
  drops: 11,
  floor: 48,
  side: 3,
  lean: 2,
  behind: (p, box) => {
    ;
    [2, 17].forEach((q) => r(box[0] + q - 4 * Math.max(0, p), 46, 5, 2, HAND));
    leftArm(p, box, 36, 44);
    reaches(p, box, 36, 41, 2, 37);
  }
};
var LID2 = 32;
var BESIDE = [2, 41];
var OVER_LID = {
  up: [10, 20, 24, 14],
  down: lies(11, 35, 27),
  face: [5, 12],
  line: 30,
  clock: 54,
  drops: 1,
  floor: LID2,
  lid: LID2,
  behind: (p) => {
    const gone = 6 * Math.max(0, Math.min(1, (p - 0.25) / (FLOPS - 0.25)));
    hand(2 + gone, 41);
    hand(38 - gone, 41);
  },
  over: (p, [x, , w]) => {
    if (p <= 0.25) {
      dressed.hold?.(...BESIDE);
      hand(...BESIDE);
    }
    if (p < FLOPS) return;
    const long = Math.round(6 * Math.min(1, p));
    [x + 1, x + w - 6].forEach((q, i) => {
      r(q, LID2, 5, long, CLAY);
      within(q, LID2, q + 5, LID2 + long, () => dressed.hang?.(q, LID2, i === 1));
    });
  }
};
var BOX2 = {
  up: [12, 28, 24, 16],
  down: lies(11, 48, 27),
  face: [4, 14],
  line: 48,
  clock: 58,
  drops: 5,
  behind: (p, box) => {
    legsTo(box, 48);
    leftArm(p, box, 36, 44);
    rightArm(p, box, 36, 44);
  }
};
var lying = ([x, y, w, h], lean, p) => {
  const [all2, down] = [h - COLLAR5, Math.max(0, Math.min(1, p))];
  Object.assign(paint, { wider: w - 24, sunk: [y + h - Math.max(1, Math.round(all2 + (1 - all2) * down)), down] });
  if (lean > 0) {
    r(x + lean, y, w - lean, 2, CLAY);
    r(x + lean / 2, y + 2, w - lean / 2, 3, CLAY);
    r(x, y + 5, w, h - 5, CLAY);
  } else r(x, y, w, h, CLAY);
  paint.head = [x, y];
  dressed.body?.(x, y, h);
  paint.sunk = void 0;
};
var stuckKey = (x, y, rung, floor) => {
  const u = Math.max(0, rung - DROPS_KEY);
  if (rung < LIFTS + 2 || paint.isCoarse) return;
  within(0, 0, 60, floor, () => {
    r(x, y + 1.6 * u * u, 4, 3, PALE);
    r(x + 1, y + 1 + 1.6 * u * u, 2, 1, GRAY);
  });
};
var sleeps = ({ up, down, face: [across, gap2, asleep = gap2 === 12 ? 7 : across + 1], line, floor = line, side = 0, lean = 0, lid, perch, drops, behind: behind2, over }, around2, moment, hasKey) => {
  const { t, rung, leaving = 0 } = moment;
  const isWaking2 = rung !== void 0;
  const p = downAt(t) * stillDown(moment);
  const letGo = Math.min((t - DROPS) / FALLS, (p - 0.15) / 0.5);
  paint.isLetGo = letGo > 0;
  const q = Math.max(0, downAt(t - 0.7) * stillDown({ ...moment, rung: Math.max(0, (rung ?? 0) - 0.7) }));
  const breath = t > LIES && !isWaking2 && leaving === 0 ? Math.round((1 - Math.cos((t - LIES) / BREATH * Math.PI * 2)) / 2) : 0;
  const [x, y, w, h] = [0, 1, 2, 3].map((i) => at(up[i] ?? 0, down[i] ?? 0, p));
  const top = paint.isCoarse ? settled(x, y)[1] : y - breath;
  const him3 = (from2, to2) => within(from2, -HEIGHT, to2, lid ?? HEIGHT, () => lying([x, top, w, h + y - top], p > FLOPS ? lean : 0, p));
  him3(Math.max(x + w, around2.edge), 2 * WIDTH);
  around2.behind();
  behind2(p, [x, y, w, h]);
  Object.assign(paint, { lid: p >= FLOPS ? perch ?? lid : lid, isAside: lid !== void 0 });
  him3(-WIDTH, around2.edge);
  Object.assign(paint, { lid: void 0, isAside: false });
  Object.assign(paint, { head: [x, paint.isCoarse ? top : y], moved: [0, 0] });
  const isAwake = (rung ?? 0) >= IS_UP - 2;
  const look = leaving > 0.6 ? "open" : isAwake ? isIn(rung ?? 0, LOOKS2 + 5, LOOKS2 + 7) ? "shut" : "open" : isShutAt2(t) ? "shut" : "open";
  const rests = Math.max(down[1] + 1, line - Math.max(5, dressed.beard ?? 0));
  const [from, to] = [up[1] + 4, hasKey && paint.isCoarse ? Math.min(36, rests) : rests];
  const high = Math.max(paint.isCoarse ? top + STEP : 0, at(from, to, q));
  const slips = paint.isCoarse && look === "shut" && !isAwake ? 1 : q;
  const eye = x + Math.floor((w - 24) / 2) + at(across, asleep, slips) + Math.round(side * q) + (hasKey && isIn(rung ?? 0, LOOKS2, LOOKED) ? 2 : 0);
  eyes(eye, high, look, gap2);
  if (hasKey && isWaking2 && leaving === 0) stuckKey(eye + gap2 - 3, high + 5, rung, floor);
  paint.wider = 0;
  around2.front();
  over?.(p, [x, y, w, h]);
  if (letGo > 0) dressed.falls?.(Math.min(1, letGo), drops, lid === void 0 ? void 0 : [BESIDE[0] + 2, BESIDE[1]]);
};
var napping = (bed, desk, glass, screen, moment, shown) => {
  const behind2 = () => {
    desk.behind(screen);
    if (shown !== void 0) clock(shown, paint.isCoarse ? void 0 : bed.clock);
  };
  sleeps(bed, { behind: behind2, front: desk.keys, edge: glass - 2 }, moment, true);
};
var flopped = (moment) => sleeps(BOX2, { behind: () => void 0, front: () => void 0, edge: WIDTH }, moment, false);

// ../busy-clawd/hooks/note.ts
var LINES = "#94701c";
var UNDER = "#fbe3a6";
var SIZE = 8;
var HELD2 = 10;
var [LOOKS_UP2, TAKES2, READS2, BACK2, STUCK] = [3, 9, 12, 22, 25];
var NOTE_LASTS = 27.5;
var [WAKES_HIM, TAKES_IT] = [LOOKS_UP2, TAKES2];
var FLAP = 5;
var offBy = ({ t = 0, into: into2, stays }) => ease(t, TAKES2, READS2) * (stays ? 1 - ease(t, BACK2, STUCK) : 1) * (stays ? into2 : 1);
var downBy = ({ t = 0, into: into2, stays }) => stays ? 0 : (HEIGHT - 24) * (1 - (1 - ease(t, BACK2, STUCK)) * into2);
var attendsTo = (note2, eye = 4) => {
  if (note2?.t === void 0 || !note2.isFree || note2.t < LOOKS_UP2) return void 0;
  if (paint.isCoarse) return looksOver(note2, note2.t, eye);
  const { t, into: into2, stays } = note2;
  const isReading2 = isIn(t, READS2 - 1, BACK2) && into2 === 1;
  const along4 = (t - READS2) % 5 / 5;
  const slaps = stays && isIn(t, STUCK - 0.6, NOTE_LASTS - 0.8);
  return { ex: isReading2 ? Math.round(-1 + 3 * Math.max(0, along4)) : 0, ey: isReading2 ? 2 : isIn(t, TAKES2, READS2) ? 1 : 0, look: slaps ? "shut" : "open", squash: slaps ? 1.6 : 0, isSquinting: t < TAKES2 + 1, hands: offBy(note2) };
};
var standsWith = ({ ex, ey, look, squash: squash2, isSquinting, lift: lift2 = 0 }) => {
  him({ ex, ey, squash: squash2, left: lift2, look: isSquinting ? "none" : look });
  if (isSquinting) eyes(18, paint.head[1] + 2, "open", 11);
};
var paper = (x, y, high, curls) => {
  if (high <= 0) return;
  put(x, y, SIZE, high, GOLD);
  if (high > 3) put(x + 1.5, y + 2, 5, 1, LINES);
  if (high > 5) put(x + 1.5, y + 4, 3, 1, LINES);
  if (curls) put(x, y + high, SIZE, 1, UNDER);
};
var stick = (note2, at2) => {
  if (paint.isCoarse) return holdOn(note2, attendsTo(note2)?.lift ?? 0);
  if (offBy(note2) > 0) return;
  const { body: body2, face } = dressed;
  let again = () => void 0;
  const wear = (x, y) => {
    const { t, flaps, on } = note2;
    const up = t === void 0 || t >= TAKES2 + 1 ? 0 : Math.max(0, Math.sin(flaps / FLAP * Math.PI * 2));
    const high = half(SIZE * Math.min(1, on) - 4 * up);
    const left = x + at2 + Math.round(paint.wider / 2);
    within(x, y - HEIGHT, x + 24 + paint.wider, y + HEIGHT, () => paper(left + paint.turned, y - 1, high, up > 0.3));
  };
  dressed.body = (x, y, h) => {
    body2?.(x, y, h);
    wear(x, y);
    again = () => wear(x, y);
  };
  if (face === void 0) return;
  dressed.face = (left, y, gap2) => {
    face(left, y, gap2);
    again();
  };
};
var holdNote = (note2, at2) => {
  const off = offBy(note2);
  if (off <= 0 || paint.isCoarse) return;
  const [x, top] = paint.head;
  const [a, b] = [x + at2, half(top - 1 + (HELD2 + 1) * off + downBy(note2))];
  paper(a, b, SIZE, false);
  [a - 3, a + SIZE - 1].forEach((q) => r(q, b + 3, 4, 4, HAND));
};
var YELLOW = "#f6d145";
var WRITING = "#b8902f";
var [ACROSS3, ROWS3] = [4, 4];
var WIDE2 = 3 * ACROSS3;
var GRIPS = 2;
var muchOf = ({ on, t = 0, into: into2, stays }) => Math.min(1, on) * (stays || t < TAKES2 ? 1 : (1 - ease(t, STUCK - 0.5, NOTE_LASTS - 0.5)) * into2);
var looksOver = (note2, t, eye) => ({
  ex: note2.into > 0.5 && t < STUCK ? 2 - eye : 0,
  ey: 0,
  look: isIn(t, 16.5, 17.5) ? "shut" : "open",
  squash: 0,
  isSquinting: false,
  hands: 0,
  lift: STEP * ease(t, TAKES2, READS2) * (1 - ease(t, BACK2, STUCK)) * note2.into
});
var flapOf = ({ t, flaps }) => t === void 0 || t >= TAKES2 + 1 ? 0 : Math.round(Math.sin(flaps / FLAP * Math.PI * 2));
var stepAt = (y) => STEP * Math.round((y + half(paint.drop)) / STEP) - half(paint.drop);
var besideArm = (x) => Math.max(-half(paint.origin), ACROSS3 * (Math.ceil(x / ACROSS3) - 1) - WIDE2);
var inHand = (note2, x, y, end) => {
  const rows = Math.round(ROWS3 * muchOf(note2));
  const [left, row] = [besideArm(x), stepAt(y)];
  if (rows > 0) r(left + WIDE2, row, end - left - WIDE2, STEP, CLAY);
  if (rows < ROWS3) return r(left, row - (rows > 1 ? STEP : 0), WIDE2, rows * STEP, YELLOW);
  const [top, flap] = [row - 2 * STEP, flapOf(note2)];
  r(left, top - flap * STEP, ACROSS3, ROWS3 * STEP, YELLOW);
  r(left + ACROSS3, top, WIDE2 - ACROSS3, ROWS3 * STEP, YELLOW);
  if (flap === 0) r(left + 2, top + STEP, 6, STEP, WRITING);
  else r(left + ACROSS3, top + STEP, ACROSS3, STEP, WRITING);
  r(left + WIDE2 - GRIPS, row, GRIPS, STEP, CLAY);
};
var flutters = (note2, u, at2, [x, y]) => {
  if (muchOf(note2) < 0.5) return;
  const [from, to] = [besideArm(x), Math.max(-half(paint.origin), ACROSS3 * Math.floor(at2 / ACROSS3) - WIDE2)];
  const thick = STEP * (u < 0.12 ? ROWS3 : u < 0.3 ? 2 : 1);
  const low = y + 2 * STEP;
  const top = stepAt(Math.min(HEIGHT, low + (HEIGHT - low) * Math.min(1, u / 0.9) ** 2)) - thick;
  const sways = isIn(u, 0.3, 0.9) ? 4 * Math.sin((u - 0.3) / 0.6 * Math.PI) : 0;
  const left = Math.max(-half(paint.origin), ACROSS3 * Math.round((from + (to - from) * u + sways) / ACROSS3));
  const flap = u < 1 ? 0 : flapOf(note2);
  if (flap === 0) return r(left, top, WIDE2, thick, YELLOW);
  r(left + (flap > 0 ? ACROSS3 : 0), top, WIDE2 - ACROSS3, thick, YELLOW);
  r(left + (flap > 0 ? 0 : WIDE2 - ACROSS3), top - STEP, ACROSS3, thick, YELLOW);
};
var holdOn = (note2, lift2) => {
  const { body: body2 } = dressed;
  const overLid = () => [paint.head[0] - 4, paint.head[1] + 2 * STEP];
  if (muchOf(note2) >= 0.5 / ROWS3) {
    dressed.hold = () => {
      const [x, y] = overLid();
      if (paint.isLetGo !== true) inHand(note2, x, y - lift2 - paint.shrug, paint.head[0]);
    };
  }
  dressed.falls = (u, at2, from) => flutters(note2, u, at2, from === void 0 ? paint.arms[0] : overLid());
  dressed.body = (x, y, h) => {
    body2?.(x, y, h);
    if (paint.isLetGo === true || paint.isAside === true) return;
    const { lies: lies2 = 0 } = note2;
    const [arm, high] = paint.arms[0];
    if (lies2 > 0) flutters(note2, lies2, BESIDE_HIM, [arm, high]);
    else inHand(note2, arm, high, arm);
  };
};

// ../busy-clawd/hooks/thoughts.ts
var mix4 = (from, to, p) => from + (to - from) * p;
var wave2 = (t, period) => Math.sin(t / period * Math.PI * 2);
var arc2 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var risesFrom = (x) => {
  const { hat: hat3, held } = dressed;
  const [left] = paint.head;
  const over = (from, to) => Math.max(hat3?.over(from - hat3.x, to - hat3.x) ?? 0, held?.(from - left, to - left) ?? 0);
  let at2 = x + 22;
  while (over(at2 - 1, at2 + 3) > 2 || over(at2 + 1, at2 + 6) > 5) at2 -= 1;
  return at2;
};
var trail = (x, y, size, color, gone = 0) => {
  const from = risesFrom(x);
  const at2 = (left, top, big) => r(mix4(left, x + 17, gone), mix4(top, y - 16, gone), big, big, color);
  if (size > 0.3) at2(from + 2, y - 8, 3);
  if (size > 0 && !paint.isCoarse) at2(from, y - 4, 2);
};
var DOTS = [1, 2, 3, 2];
var dotsAt = (t) => pick(DOTS, Math.floor(t / 8));
var dot = (x, y, i) => r(x + 11 + i * 5, y - 16, 3, 3, INK);
var loop = (x, y, t) => times(dotsAt(t), (i) => dot(x, y, i));
var gathered = (t, plain2) => Math.min(3, dotsAt(plain2 - Math.floor(t)) + Math.floor(t / 3));
var FLATTER = 2;
var bubble = (x, y, size, dots2, color = PALE, gone = 0, flat = 0) => {
  const top = y - 20;
  if (size > 0.45) {
    const across = Math.round(12 * ease(size, 0, 1)) * 2;
    const tall = Math.round(10 * ease(size, 0, 1));
    const less = Math.round(FLATTER * flat);
    const left = x + 6 + Math.round((24 - across) * 0.6);
    r(left, top + 11 - tall, across, tall - 2 - less, color);
    r(left + 2, top + 10 - tall, across - 4, tall - less, color);
  }
  trail(x, y, size, color, gone);
  if (size >= 1) dots2();
};
var [WHOLE2, SMALL2, PUFF] = [["pppppppppp", "pppppppppp", "pppppppppp", ".....pp..."], ["", "..pppppp..", "..pppppp..", ".....pp..."], ["", "", "", ".....pp..."]];
var DOT3 = 2;
var [COLUMN, ROW2] = [STEP, 2 * STEP];
var [WIDE3, BODY, TALL2] = [10 * DOT3, 3 * STEP, 4 * STEP];
var dotAt = (i) => DOT3 + i * 3 * DOT3;
var toStep3 = (n) => STEP * Math.round(n / STEP);
var onScreen = (draw) => {
  const { drop } = paint;
  paint.drop = ROW2 * Math.round(drop / ROW2);
  draw();
  paint.drop = drop;
};
var spelled2 = (left, top, size, many) => onScreen(() => {
  if (size <= 0) return;
  (size > 0.6 ? WHOLE2 : size > 0.3 ? SMALL2 : PUFF).forEach((row, j) => {
    const from = row.indexOf("p");
    if (from >= 0) put(left + from * DOT3, top + j * STEP, (row.lastIndexOf("p") + 1 - from) * DOT3, STEP, PALE);
  });
  if (size >= 1) times(many, (i) => put(left + dotAt(i), top + STEP, 2 * DOT3, STEP, INK));
});
var isFree = (left, top, head) => {
  const { hat: hat3 } = dressed;
  return hat3 === void 0 || hat3.over(left - DOT3 - hat3.x, left + WIDE3 + DOT3 - hat3.x) < head - top - BODY;
};
var rowsFor = (head) => {
  const low = ROW2 * Math.max(0, Math.floor((head - TALL2 - STEP) / ROW2));
  return [low, Math.max(0, low - ROW2)];
};
var FROM_APP = 8;
var besideHat = (x, side, y) => {
  if (!paint.isCoarse) return 0;
  const [left, head] = [toStep3(side) - WIDE3, toStep3(y)];
  const isBeside = rowsFor(head).some((top) => isFree(left, top, head));
  return x + FROM_APP - Math.max(-LEFT, isBeside ? left : left - COLUMN);
};
var hangsAt = (x, y) => {
  const [left, head] = [x + FROM_APP, toStep3(y)];
  const [low, high] = rowsFor(head);
  return [left, isFree(left, low, head) ? low : high];
};
var thought = (x, y, t, size) => paint.isCoarse ? spelled2(...hangsAt(x, y), size, dotsAt(t)) : bubble(x, y, size, () => loop(x, y, t));
var staysFor = (i, plain2, into2) => i < dotsAt(plain2) ? 1 : Math.min(1, 2 * into2);
var BONKS = [8, 21, 34];
var bonks = {
  id: "bonk",
  name: "Bonks his forehead on the desk",
  isInApp: true,
  lasts: 48,
  still: 35,
  isAtDesk: true,
  words: /^(Smooshing|Kneading|Crunching|Hashing|Befuddling|Puzzling|Flummoxing|Honking)$/i,
  pose: (t) => {
    const down = BONKS.reduce((sum, at2) => sum + ease(t, at2 - 5, at2) - ease(t, at2 + 3, at2 + 8) - 0.18 * arc2(t, at2, at2 + 2.5), 0);
    return { dip: 7 * down, ey: 1.5 * down, look: down > 0.5 ? "shut" : "open" };
  },
  // Every bonk knocks another dot into place.
  draw: (t, { x, y, size, into: into2, plain: plain2 }) => {
    if (into2 < 0.5) return thought(x, y, plain2, size);
    const many = BONKS.filter((at2) => t >= at2).length;
    const hop2 = BONKS.reduce((sum, at2) => sum + arc2(t, at2, at2 + 4), 0);
    bubble(x, y, size, () => times(Math.max(1, many), (i) => r(x + 11 + i * 5, y - 16 - (i === many - 1 ? hop2 * 2 : 0), 3, 3, INK)));
  }
};
var TURNS2 = [[4, 30], [34, 60]];
var turnedBy = (t) => TURNS2.reduce((sum, [from, to]) => sum + ease(t, from, to), 0);
var spins = {
  id: "spin",
  name: "Spins slowly round",
  isInApp: true,
  lasts: 64,
  still: 14,
  words: /^(Flibbertigibbeting|Spinning|Swirling|Whirring|Whirlpooling|Orbiting|Twisting|Whisking|Topsy-turvying|Churning)$/i,
  pose: (t) => {
    const p = turnedBy(t) % 1;
    const step2 = p > 0.03 && p < 0.97 ? Math.floor(t / 3) % 2 : -1;
    return { turned: p < 0.5 ? p * 48 : (p - 1) * 48, ex: 0, ey: 0, feet: [step2 === 0 ? 1 : 0, step2 === 1 ? 1 : 0], offKeys: during(t, 0, 64) };
  },
  // His dots go round with him.
  draw: (t, { x, y, size, into: into2, plain: plain2 }) => {
    if (into2 < 0.5) return thought(x, y, plain2, size);
    const gone = turnedBy(t) * 18;
    bubble(x, y, size, () => within(x + 8, y - 20, x + 28, y - 10, () => times(4, (i) => r(x + 5 + (i * 6 + gone + 6) % 24, y - 16, 3, 3, INK))));
  }
};
var BEAT = 4;
var [FIRST2, THROWS, SLIPS] = [16, 12, 6];
var throwAt = (nth) => FIRST2 + nth * BEAT;
var ALL_BACK = throwAt(THROWS + 2) + SLIPS;
var handOf = (nth) => nth % 2 === 0 ? 0 : 1;
var whereIs = (i, t) => {
  const nth = pick([0, 2, 1], i);
  const [caught, last2] = [throwAt(nth) - BEAT, throwAt(THROWS + nth)];
  if (t < caught - SLIPS || t >= last2 + SLIPS) return { from: "bubble", to: "bubble", p: 0 };
  if (t < caught) return { from: "bubble", to: handOf(nth), p: 1 - (caught - t) / SLIPS };
  if (t >= last2) return { from: handOf(THROWS + nth), to: "bubble", p: (t - last2) / SLIPS };
  const now = nth + 3 * Math.floor((t - caught) / (3 * BEAT));
  const [from, since] = [handOf(now), t - throwAt(now)];
  return since < 0 ? { from, to: from, p: 0 } : { from, to: from === 0 ? 1 : 0, p: since / (2 * BEAT) };
};
var [LETS_GO2, WAITS2, GIVES3] = [4.8, 2.4, 0.4];
var swings = (hand2, t) => {
  const [first, last2] = [throwAt(hand2), throwAt(THROWS + 2 - hand2)];
  if (t < first - BEAT) return WAITS2 * ease(t, 2, 8);
  if (t >= last2) return LETS_GO2 * (1 - ease(t, last2 + 1, last2 + 8));
  const p = (t - first + 2 * BEAT) % (2 * BEAT);
  if (p < BEAT) return mix4(LETS_GO2, WAITS2, ease(p, 0, BEAT - 1));
  return p < BEAT + 1.5 ? mix4(WAITS2, GIVES3, ease(p, BEAT, BEAT + 1.5)) : mix4(GIVES3, LETS_GO2, ease(p, BEAT + 1.5, 2 * BEAT));
};
var ARCH = { first: 16, beat: 5, rounds: 3, flies: 12.5, lands: 0.6, passes: 0.6, slips: 3 };
var ROUND3 = 3 * ARCH.beat;
var throwOf = (nth) => ARCH.first + nth * ARCH.beat;
var leavesAt = (nth) => throwOf(nth) - ARCH.slips - 1;
var backAt = (nth) => throwOf(nth) + ARCH.rounds * ROUND3;
var ALL_THERE2 = backAt(2) + ARCH.slips;
var FAR = 4;
var wayOf = (nth, t) => {
  if (t < leavesAt(nth) || t >= backAt(nth) + ARCH.slips) return 0;
  if (t < throwOf(nth)) return Math.min(1, (t - leavesAt(nth)) / ARCH.slips);
  if (t >= backAt(nth)) return 1 - (t - backAt(nth)) / ARCH.slips;
  const u = (t - throwOf(nth)) % ROUND3;
  if (u < ARCH.flies + ARCH.lands) return 1 + (FAR - 1) * Math.min(1, u / ARCH.flies);
  return u < ARCH.flies + ARCH.lands + ARCH.passes ? void 0 : 1;
};
var lifts = (hand2, t) => {
  const [since, many, before, after2] = hand2 === 0 ? [t - ARCH.first, 3 * ARCH.rounds + 2, 0.6, 1.2] : [t - ARCH.first - ARCH.flies, 3 * ARCH.rounds - 1, 1.2, 0.7];
  const u = since - ARCH.beat * Math.max(0, Math.min(many, Math.round(since / ARCH.beat)));
  return u > -before && u < after2 ? STEP : 0;
};
var looksAlong = (t) => {
  const way = wayOf(0, t) ?? 1;
  return way < 1 ? -2 * way : mix4(-2, 2, (way - 1) / (FAR - 1));
};
var juggled = (t, { x, y, size, front, into: into2, plain: plain2, until = Infinity }) => {
  const [side] = paint.head;
  const head = toStep3(y);
  if (front < 16) {
    const hang2 = head + 2 * STEP + toStep3(2 * STEP * (1 - during(t, 0, ALL_THERE2 + 6, 5) * into2));
    within(side - LEFT, 0, side, head + front, () => stub(side - 4, hang2 - lifts(0, t) * into2));
    within(side + 24, 0, side + 24 + LEFT, head + front, () => stub(side + 23, hang2 - lifts(1, t) * into2, true));
  }
  const { arms, drop } = paint;
  const stays = Math.min(into2, size);
  const [near2, low] = hangsAt(x, y);
  const aside = (ease(t, leavesAt(0) - 3, leavesAt(0) - 1) - ease(t, ALL_THERE2 + 1, ALL_THERE2 + 3)) * ease(stays, 0, 0.2);
  const [left, top] = [near2 + DOT3 * Math.round(aside * (Math.max(-LEFT, near2 - COLUMN) - near2) / DOT3), low - STEP * Math.round(aside * low / STEP)];
  const from = COLUMN * Math.floor(arms[0][0] / COLUMN) - COLUMN;
  const beyond = COLUMN * Math.ceil((arms[1][0] + 5) / COLUMN);
  const isNarrow = beyond + COLUMN > until;
  const [to, starts, ends] = [isNarrow ? beyond - COLUMN : beyond, head + STEP, isNarrow ? head : head + STEP];
  const peak = Math.max(0, Math.min(head - 20, head - (dressed.hat?.tall ?? 0) - 2 * STEP));
  const topOver = (one2, other2) => head - (dressed.hat?.over(one2 - dressed.hat.x, other2 - dressed.hat.x) ?? 0);
  const isBehind = (column, row) => row < head && row + STEP > topOver(column - DOT3, column + 3 * DOT3);
  const ball = (atX, atY) => {
    const [column, row] = [DOT3 * Math.round(atX / DOT3), STEP * Math.round(atY / STEP)];
    const isUnder = row === head && head % ROW2 > 0 && topOver(column, column + DOT3) < head !== topOver(column + DOT3, column + 2 * DOT3) < head;
    if (isBehind(column, row) || isUnder) return;
    const hat3 = topOver(COLUMN * Math.floor(column / COLUMN), COLUMN * Math.ceil((column + 2 * DOT3) / COLUMN));
    const above = ROW2 * Math.floor(hat3 / ROW2);
    const isIn5 = hat3 < head && row < head && row + STEP > above;
    if (isIn5 && above === 0) put(COLUMN * Math.round(column / COLUMN), -half(drop), 2 * DOT3, STEP, BLUE);
    else put(column, (isIn5 ? above - STEP : row) - half(drop), 2 * DOT3, STEP, BLUE);
  };
  const over = (p) => {
    if (isNarrow && p >= 1) return;
    const isUp2 = p < 0.5;
    const base = isUp2 ? starts : ends;
    let row = STEP * Math.round((base - (1 - Math.abs(2 * p - 1) ** 3) * (base - peak)) / STEP);
    let column = DOT3 * Math.round(((from + to) / 2 - (to - from) / 2 * Math.cos(p * Math.PI)) / DOT3);
    const first = row < TALL2 ? left + WIDE3 + DOT3 : from - DOT3;
    const last2 = Math.min(to + DOT3, COLUMN * Math.floor(until / COLUMN) - COLUMN);
    column = Math.max(first, column);
    while (isBehind(column, row) && (isUp2 ? column > first : column < last2)) column += isUp2 ? -DOT3 : DOT3;
    if (row >= TALL2 && row < TALL2 + STEP && column < left + 8 * DOT3) row = TALL2 + STEP;
    ball(column, row);
  };
  let home = 0;
  times(3, (nth) => {
    const now = wayOf(nth, t);
    if (now === void 0) return;
    const way = now - (1 - stays) * (FAR + 1);
    if (way <= (now > 1 && stays < 1 ? 1.6 : 0)) return void (home += 1);
    if (way > 1) return over((way - 1) / (FAR - 1));
    ball(mix4(Math.min(from, left + dotAt(t < backAt(nth) ? 2 - nth : nth)), from, way), mix4(top + TALL2 + STEP, arms[0][1], way ** 1.6));
  });
  const many = t < leavesAt(0) ? gathered(t, plain2) : t >= ALL_THERE2 ? Math.max(dotsAt(plain2), 3 - Math.floor((t - ALL_THERE2) / 3)) : home;
  spelled2(left, top, size, stays < 0.1 ? dotsAt(plain2) : many);
};
var juggles = {
  id: "juggle",
  name: "Juggles his three dots",
  lasts: ALL_BACK + 8,
  still: 36,
  takesBoth: (t) => during(t, 0, ALL_BACK + 6, 5),
  words: /^(Juggling|Prestidigitating|Razzle-dazzling|Razzmatazzing|Orchestrating|Choreographing|Tomfoolering|Shenaniganing)$/i,
  pose: (t) => {
    if (paint.isCoarse) return { arms: [lifts(0, t), lifts(1, t)], ex: looksAlong(t), ey: 0, offKeys: during(t, 0, ALL_BACK + 8, 5) };
    const { from, to, p } = whereIs(0, t);
    const at2 = (place) => place === "bubble" ? 0 : place === 0 ? -2.4 : 2.4;
    return { arms: [swings(0, t), swings(1, t)], ex: mix4(at2(from), at2(to), ease(p, 0, 1)), ey: from === to && from !== "bubble" ? 0 : -1, offKeys: during(t, 0, ALL_BACK + 8, 5) };
  },
  draw: (t, spot) => {
    if (paint.isCoarse) return juggled(t, spot);
    const { x, y, size, front, into: into2, plain: plain2 } = spot;
    const [side, top] = paint.head;
    const busy = during(t, 0, ALL_BACK + 6, 5) * into2;
    if (front < 16) {
      const hang2 = top + 8 + 5 * (1 - busy);
      within(side - LEFT, 0, side, top + front, () => stub(side - 4, hang2 - swings(0, t) * into2));
      within(side + 24, 0, side + 24 + LEFT, top + front, () => stub(side + 23, hang2 - swings(1, t) * into2, true));
    }
    const { arms } = paint;
    const flat = (ease(t, FIRST2 - 1, FIRST2 + 3) - ease(t, throwAt(THROWS) - 3, throwAt(THROWS) + 1)) * into2;
    bubble(x, y, size, () => void 0, PALE, busy, flat);
    const there2 = ease(size, 0, 1);
    const home = (i) => [x + 18 + 2.4 * (1 - there2) + (i - 1) * 5 * there2 - 2, y - 11 - 5 * there2];
    const tall = 3;
    const over = (hand2, up) => Math.round(arms[hand2][1] + swings(hand2, t) * into2) - up - tall;
    const beside3 = (hand2) => arms[hand2][0] + 2 * hand2;
    const place = (i) => {
      const { from, to, p } = whereIs(i, t);
      const [homeX, homeY] = home(i);
      if (from === "bubble") {
        if (to === "bubble") return [homeX, homeY];
        const [begins, ends2, falls] = to === 1 ? [0.1, 0.85, 1.6] : [0.5, 0.95, 1.2];
        return [mix4(homeX, beside3(to), ease(p, begins, ends2)), mix4(homeY, over(to, WAITS2), p ** falls)];
      }
      if (to === "bubble") return [mix4(beside3(from), homeX, ease(p, 0.1, 0.7)), mix4(over(from, LETS_GO2), homeY, 1 - (1 - p) ** 2)];
      if (from === to) return [beside3(from), arms[from][1] - tall];
      const [highest, steep] = from === 0 ? [top - 10, 4] : [top - 4.5, 2];
      const [starts, ends] = [over(from, LETS_GO2), over(to, WAITS2)];
      return [mix4(beside3(from), beside3(to), ease(p, 0, 1)), mix4(starts, ends, p) - (mix4(starts, ends, 0.5) - highest) * (1 - Math.abs(2 * p - 1) ** steep)];
    };
    const many = t < ALL_BACK ? gathered(t, plain2) : Math.max(dotsAt(plain2), 3 - Math.floor((t - ALL_BACK) / 3));
    times(many, (i) => {
      const [a, b] = place(i);
      const [homeX, homeY] = home(i);
      const big = half(3 * there2 * staysFor(i, plain2, into2));
      const [left, high] = [mix4(homeX, a, into2 * there2), mix4(homeY, b, into2 * there2)];
      const low = y - 10 - Math.round(FLATTER * flat);
      put(half(left), half(high), big, big, LINE);
      within(x + 6, 0, x + 30, low, () => put(half(left), half(high), big, big, INK));
    });
  }
};
var THREAD = [
  [16, -11, 5, true],
  [16, -6, 8],
  [24, -6, 5, true],
  [18, -1, 7],
  [11, 0, 7],
  [4, 1, 7],
  [-2, 2, 6],
  [-3, 2, 6, true],
  [-3, 8, 8],
  [5, 9, 7],
  [12, 10, 7],
  [19, 11, 8],
  [26, 9, 2, true],
  [19, 9, 7],
  [12, 10, 7],
  [5, 11, 7],
  [-3, 12, 8],
  [-3, 13, 2, true],
  [-2, 14, 8],
  [6, 13, 7]
];
var isLeftward = (i) => i >= 3 && i <= 6 || i >= 13 && i <= 16;
var THICK_THREAD = [[16, -12, 6, true], [16, -6, 8], [24, -6, 8, true], [0, 0, 26], [-2, 0, 12, true], [-2, 10, 28]];
var THREAD_BESIDE = [[-8, -12, 12, true], [-8, 0, 34], [24, 0, 12, true], [-2, 10, 28]];
var longOf = (thread) => thread.reduce((sum, [, , long]) => sum + long, 0);
var tangles = {
  id: "tangle",
  name: "Gets tangled in his thought",
  isInApp: true,
  lasts: 74,
  words: /^(Noodling|Bamboozling|Canoodling|Discombobulating|Unravell?ing|Reticulating|Wrangling|Finagling|Fiddle-faddling|Slithering)$/i,
  pose: (t) => ({ lean: 1.4 * during(t, 26, 50, 3) * wave2(t - 26, 8), ex: isIn(t, 4, 12) ? 3 : isIn(t, 12, 20) ? -3 : 2 * during(t, 24, 52, 3) * wave2(t - 26, 8), ey: isIn(t, 4, 24) ? 1 : 0, look: isIn(t, 30, 33) || isIn(t, 46, 50) ? "shut" : "open" }),
  draw: (t, { x, y, size, front, into: into2, plain: plain2 }) => {
    const out = (ease(t, 3, 26) - ease(t, 52, 70)) * into2;
    thought(x, y, plain2, size);
    if (out === 0) return;
    const [side, top] = paint.head;
    const [thread, thick] = !paint.isCoarse ? [THREAD, 1] : [dressed.cap === void 0 ? THICK_THREAD : THREAD_BESIDE, 2];
    let left = longOf(thread) * out * size;
    within(-20, 0, 100, top + front, () => thread.forEach(([a, b, long, isDown], i) => {
      const some = Math.min(long, left);
      left -= long;
      if (some <= 0) return;
      if (isDown === true) r(side + a, top + b, thick, some, PALE);
      else r(side + a + ((paint.isCoarse ? i === 3 : isLeftward(i)) ? long - some : 0), top + b, some, thick, PALE);
    }));
  }
};
var PUFFS = [[8, 16], [19, 27], [30, 38]];
var POPS2 = 46;
var fullAt = (t) => PUFFS.reduce((sum, [from, to]) => sum + ease(t, from, to), 0) / 3;
var CRAM = [
  [-1, 0, 0],
  [0, 0, 0],
  [1, 0, 0],
  [-2, 0, 0.05],
  [2, 0, 0.09],
  [0, -1, 0.19],
  [0, 1, 0.205],
  [-1, -1, 0.22],
  [1, 1, 0.235],
  [1, -1, 0.25],
  [-1, 1, 0.265],
  [-2, 1, 0.38],
  [2, -1, 0.41],
  [-2, -1, 0.45],
  [2, 1, 0.49],
  [3, 0, 0.54],
  [-3, 0, 0.58],
  [3, 1, 0.69],
  [-3, -1, 0.71],
  [3, -1, 0.73],
  [-3, 1, 0.75],
  [-4, 0, 0.83],
  [4, 0, 0.85],
  [4, -1, 0.87],
  [-4, 1, 0.89],
  [4, 1, 0.91],
  [-4, -1, 0.93]
];
var CRAM_BESIDE = CRAM.filter(([column]) => Math.abs(column) < 3).map(([column, row], i, { length }) => [column, row, i < 3 ? 0 : 0.05 + 0.88 * (i - 3) / (length - 4)]);
var crams = () => dressed.cap === void 0 ? CRAM : CRAM_BESIDE;
var inCharacter = (x, y) => [4 * Math.round(x / 4), 4 * Math.round(y / 4)];
var grownAt = (i, full) => i < 3 ? 1 : Math.max(0, Math.min(1, (full - (crams()[i]?.[2] ?? 1)) / 0.06));
var reaches2 = (y, full, there2, quivers = 0) => {
  const more = Math.min(1, 1.8 * full);
  const top = Math.max(0, y - 10 - Math.round(10 * there2 + 4 * more));
  return [top, Math.min(y - (dressed.cap === void 0 ? 3 : 2 * STEP), Math.max(y - 10, top + Math.round(10 * there2 + 8 * more))) - quivers];
};
var blows = {
  id: "blow",
  name: "Blows it up until it pops",
  isInApp: true,
  lasts: POPS2 + 24,
  still: 28,
  words: /^(Percolating|Fermenting|Leavening|Proofing|Billowing|Bloviating|Pontificating|Incubating|Hullaballooing)$/i,
  pose: (t) => ({ dip: PUFFS.reduce((sum, [from, to]) => sum - 1.4 * arc2(t, from - 3, from + 1) + 1.6 * arc2(t, from, to), 0) + 2 * arc2(t, POPS2, POPS2 + 6), ex: 1, ey: isIn(t, 2, POPS2) ? -1 : 0, look: isIn(t, POPS2, POPS2 + 4) ? "shut" : "open" }),
  draw: (t, { x, y, size, into: into2, plain: plain2 }) => {
    const late2 = t - POPS2;
    const full = fullAt(t) * (late2 < 0 ? into2 * size : 1);
    const there2 = ease(size, 0, 1);
    const quivers = late2 < 0 && t > PUFFS[2][1] ? 0.6 * Math.max(0, wave2(t, 3)) * into2 : 0;
    const wider = dressed.cap === void 0 ? 9 * full + quivers : 0;
    const across = 2 * Math.round(12 * there2 + wider);
    const [top, low] = reaches2(y, full, there2, Math.round(quivers));
    const left = x + 6 + Math.round(14.4 * (1 - there2) - wider);
    const blown = fullAt(t);
    const some = Math.min(1, blown * 6) * into2;
    const [highest, lowest] = reaches2(y, blown, 1);
    const [middle, center] = [x + 16 + some / 2, mix4(y - 16, (highest + lowest - 3) / 2, some)];
    const at2 = (column, row) => [middle + column * mix4(5, 4.5, Math.min(1, blown * 1.5) * into2), center + row * 4.5];
    if (late2 >= 0) {
      const [side, head] = paint.head;
      const big = half(3 * (1 - ease(late2, 5, 12)) * into2 * size);
      crams().forEach(([column, row], i) => {
        const [a, b] = at2(column, row);
        const [over, down] = [half(a + column * 1.1 * ease(late2, -2, 8)), half(Math.max(0, b + row * 0.6 * late2 - (0.9 + i * 5 % 7 * 0.12) * late2 + 0.3 * late2 ** 2))];
        const isOnHim = over > side - 3 && over < side + 24;
        const ground = isOnHim ? head - (dressed.hat?.over(over - side, over - side + 3) ?? 0) : y + 28;
        if (!paint.isCoarse) return within(-LEFT, 0, x + 42, ground, () => put(over, down, big, big, LINE));
        const [left2, line] = inCharacter(over, down);
        if (big > 1 && left2 < x + 36 && line + 8 <= ground) put(left2, line, 2, paint.isCoarsest ? 4 : 2, LINE);
      });
      return thought(x, y, plain2, size * mix4(1, ease(late2, 10, 20), into2));
    }
    trail(x, y, size, PALE, ease(full, 0.4, 0.7));
    if (across < 7) return;
    r(left, top + 1 + Math.round(2 * some), across, low - top - 2 - 2 * Math.round(2 * some), PALE);
    r(left + 1, top + 1, across - 2, low - top - 2, PALE);
    r(left + 2 + Math.round(some), top, across - 4 - 2 * Math.round(some), low - top, PALE);
    within(left, top, left + across, low, () => crams().forEach(([column, row], i) => {
      const [a, b] = at2(column, row);
      if (paint.isCoarse && full >= CRAM[3][2]) {
        const [first, line] = inCharacter(x + 16, center);
        if (i < 3 || grownAt(i, full) > 0.5) put(first + column * 4 + (paint.isCoarsest && row !== 0 ? 2 : 0), line + row * 4, 2, paint.isCoarsest ? 4 : 2, INK);
        return;
      }
      const grown = i < 3 ? i < gathered(t, plain2) ? staysFor(i, plain2, into2) : 0 : grownAt(i, full);
      const big = half(3 * grown);
      put(half(a + (3 - big) / 2), half(b + (3 - big) / 2), big, big, INK);
    }));
  }
};
var DROPS2 = [[9, 0], [25, 3], [15, 5], [5, 7], [21, 9], [29, 2], [11, 6]];
var FALLS2 = 11;
var SOAKS = [14, 58];
var rains = {
  id: "rain",
  name: "Gets rained on",
  isInApp: true,
  lasts: 80,
  still: 45,
  words: /^(Marinating|Drizzling|Precipitating|Misting|Infusing|Stewing|Simmering|Brewing|Thundering|Nebulizing)$/i,
  pose: (t) => ({ ex: isIn(t, 8, 20) ? 1 : 0, ey: isIn(t, 8, 20) ? -2 : isIn(t, 20, 60) ? 1 : 0, look: isIn(t, 22, 60) ? "shut" : "open", dip: 1.5 * during(t, 20, 62, 4), lean: 1.6 * during(t, 63, 74, 3) * wave2(t - 63, 4) }),
  draw: (t, { x, y, size, into: into2, plain: plain2 }) => {
    const dark = during(t, 2, 76, 12) * into2;
    if (dark === 0) return thought(x, y, plain2, size);
    const cloud = (color) => {
      const hump = Math.min(y - 20, Math.round(3 * dark));
      if (size >= 1 && hump > 0) r(x + 12, y - 20 - hump, 9, hump, color);
      bubble(x, y, size, () => loop(x, y, plain2), color);
    };
    cloud(PALE);
    within(x - LEFT, y - Math.round(24 * dark), x + 36, y, () => cloud(GRAY));
    const now = t + FALLS2 * (1 - into2);
    const [side, top] = paint.head;
    DROPS2.forEach(([dx, after2]) => {
      const u = (now - SOAKS[0] - after2) % FALLS2;
      const began = now - u;
      if (now < SOAKS[0] + after2 || began > Math.min(t, SOAKS[1])) return;
      const isBlown = dressed.cap !== void 0;
      const at2 = x + dx + (isBlown ? 18 * (u / FALLS2) : 0);
      const isOnHim = !isBlown && at2 > side - 2 && at2 < side + 25;
      const ground = isOnHim ? top - (dressed.hat?.over(at2 - side, at2 - side + 1) ?? 0) : top + 16;
      const fallen2 = y - 10 + 34 * (u / FALLS2) ** 1.6;
      if (paint.isCoarse && fallen2 < y - 4) return;
      if (fallen2 + 3 <= ground) r(at2, fallen2, 1, 3, BLUE);
      else if (isOnHim && fallen2 < ground + 3) [-1, 1].forEach((way) => r(at2 + way, ground - 1, 1, 1, BLUE));
    });
  }
};
var SILLIES = [bonks, spins, juggles, tangles, blows, rains];
var SILLY = { id: "silly", title: "Lost in thought", when: "Now and then, in a long think", mayBeNone: true, without: "He only thinks.", turns: SILLIES };

// ../busy-clawd/hooks/phone.ts
var [WIDE4, TALL3] = [12, 23];
var SCREEN3 = "#2d4a63";
var [LEFT_AT, TOP] = [-9, HEIGHT - TALL3];
var HEAD2 = 28;
var [IS_UP2, STILLS, HOPS_OUT, SINKS] = [3.5, 6.5, 7.5, 13];
var LANDS4 = 14;
var PHONE_LASTS = 18;
var mix5 = (a, b, p) => a + (b - a) * p;
var popUp2 = (p) => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
var looksAt = (t) => ({ ex: Math.round(mix5(-3, 1, ease(t, HOPS_OUT, LANDS4))), ey: Math.max(paint.isCoarse ? -1 : -3, -Math.round(3 * ease(t, HOPS_OUT - 1, HOPS_OUT + 2))) });
var IS_HIGH = 10.5;
var SINKS_THERE = [8.5, 14.5];
var hopsUp = (t) => {
  const x = -besideHat(0, 12, HEAD2);
  if (t >= IS_HIGH) return thought(x, HEAD2, 0, mix5(0.4, 0.9, (t - IS_HIGH) / (LANDS4 - IS_HIGH)));
  const p = ease(t, HOPS_OUT, IS_HIGH);
  const [left, top] = [mix5(LEFT_AT + 3, x + 14, p), mix5(TOP + 7, HEAD2 - 4 * STEP, p)];
  const by = top > TOP - STEP ? DOWN : STEP;
  r(2 * Math.round(left / 2), by * Math.round(top / by), 2 * ACROSS2, DOWN, PALE);
};
var phone = (t, gone) => {
  const { drop } = paint;
  const isBuzzing = t >= IS_UP2 && t < STILLS;
  const down = Math.max(TALL3 * (1 - popUp2(t / IS_UP2)) + TALL3 * (paint.isCoarse ? ease(t, ...SINKS_THERE) : ease(t, SINKS, PHONE_LASTS)), 0) + HEIGHT * gone;
  if (paint.isCoarse) {
    paint.drop += DOWN * Math.round(down / DOWN);
    r(LEFT_AT + 1, 24, 12, 24, GRAY);
    r(LEFT_AT + 3, 28, 8, 16, SCREEN3);
  } else {
    const x = LEFT_AT + (isBuzzing ? Math.floor(t * 1.5) % 2 === 0 ? -0.5 : 0.5 : 0);
    paint.drop += down;
    put(x + 1, TOP, WIDE4 - 2, TALL3, GRAY);
    put(x, TOP + 1, WIDE4, TALL3 - 2, GRAY);
    put(x + 1.5, TOP + 2, WIDE4 - 3, TALL3 - 4, SCREEN3);
    [TOP + 3, TOP + TALL3 - 4].forEach((y) => put(x + 4.5, y, 3, 1, GRAY));
    if (isBuzzing) [3, 15].forEach((dy) => r(LEFT_AT + WIDE4 + 2 + Math.floor(t * 1.5 % 2), TOP + dy, 1, 4, LINE));
  }
  if (t >= 5 && t < LANDS4 && paint.isCoarse) {
    if (t >= HOPS_OUT) paint.drop = drop + DOWN * Math.round(HEIGHT * gone / DOWN);
    hopsUp(t);
  } else if (t >= 5 && t < LANDS4) {
    const p = ease(t, HOPS_OUT, LANDS4);
    const grows = popUp2((t - 5) / 2);
    const [w, h] = [mix5(8 * grows, 24, p), mix5(6 * grows, 10, p)];
    const [cx, cy] = [mix5(LEFT_AT + WIDE4 / 2, 18, p), mix5(TOP + 11, 13, p) - 9 * Math.sin(p * Math.PI)];
    const [left, top, corner] = [half(cx - w / 2), half(Math.max(0.5, cy - h / 2)), Math.round(mix5(1, 2, p))];
    if (p > 0) paint.drop = drop + HEIGHT * gone;
    put(left, top + 1, half(w), half(h) - 2, PALE);
    put(left + corner, top, half(w) - corner * 2, half(h), PALE);
    if (p > 0.8) thought(0, HEAD2, 0, 2 * (p - 0.8));
  }
  paint.drop = drop;
};

// ../busy-clawd/hooks/mouse.ts
var DESKTOP = "#3f70b8";
var mix6 = (a, b, p) => a + (b - a) * p;
var clamp = (n, from, to) => Math.max(from, Math.min(to, n));
var isIn3 = (t, from, to) => t >= from && t < to;
var along2 = (t, from, to) => clamp((t - from) / (to - from), 0, 1);
var into = (t, from, to) => along2(t, from, to) ** 2;
var arc3 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var popUp3 = (p) => p <= 0 ? 0 : 1 + 2.4 * (Math.min(1, p) - 1) ** 3 + 1.4 * (Math.min(1, p) - 1) ** 2;
var picture3 = (x, y, rows) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/([^.])\1*/g)) put(Math.round(x) + run.index, Math.round(y) + j, run[0].length, 1, run[1] === "i" ? INK : PAPER);
});
var SMALL3 = ["w......", "ww.....", "wiw....", "wiiw...", "wiiiw..", "wiiiiw.", "wiiwwww", "wwiw...", "w.www.."];
var LARGE = ["ww......", "wiw.....", "wiiw....", "wiiiw...", "wiiiiw..", "wiiiiiw.", "wiiiiiiw", "wiiiiwww", "wiiwiiw.", "wiw.wiiw", "ww..wwww"];
var HUGE = [
  "ww..........",
  "wiw.........",
  "wiiw........",
  "wiiiw.......",
  "wiiiiw......",
  "wiiiiiw.....",
  "wiiiiiiw....",
  "wiiiiiiiw...",
  "wiiiiiiiiw..",
  "wiiiiiiiiiw.",
  "wiiiiiiwwwww",
  "wiiiwiiw....",
  "wiiwwiiiw...",
  "wiw..wiiw...",
  "ww...wiiiw..",
  "w.....www..."
];
var through2 = (t, stops) => {
  const next = stops.findIndex(([at2]) => t < at2);
  const i = next === -1 ? stops.length - 1 : Math.max(1, next);
  const [[from, a, b], [to, c, d]] = [stops[i - 1] ?? [0, 0, 0], stops[i] ?? [0, 0, 0]];
  const p = ease(t, from, to);
  return [mix6(a, c, p), mix6(b, d, p) - (to - from > 5 ? 2 * Math.sin(p * Math.PI) : 0)];
};
var TICK2 = ["......w", ".....ww", "w...ww.", "ww.ww..", ".www...", "..w...."];
var [OPENS, FIELD, TYPES2, TYPED2, PRESSES, SHUTS, AGAIN2] = [11, 23, 27, 44, 53, 56, 62];
var ICONS = [GOLD, MINT];
var isTypingAt = (way, t) => way === 0 && isIn3(t % AGAIN2, TYPES2, TYPED2);
var POINTER = ["kkk", "kk.", "k.k"];
var coarseDesktop = (x, y, w, h, t) => {
  const [n, p, dot2] = [Math.floor(t / AGAIN2) % ICONS.length, t % AGAIN2, paint.isCoarsest ? 4 : 2];
  const icon = y + 2 + n * 8;
  const [left, top, wide, tall] = [x + 12, y + 2, w - 14, h - 8];
  const isOpen = isIn3(p, OPENS + 2, SHUTS + 2);
  r(x, y, w, h, DESKTOP);
  ICONS.forEach((color, i) => r(x + 2, y + 2 + i * 8, 6, 4, color));
  if (isOpen) {
    r(left, top, wide, tall, PAPER);
    r(left + 2, top + 4, Math.max(2, Math.round((wide - 6) * along2(p, TYPES2, TYPED2))), dot2, isIn3(p, FIELD, SHUTS + 2) ? CLAY : LINE);
    r(left + wide - 8, top + tall - 6, 6, 4, p > PRESSES - 1 ? INK : GREEN);
  }
  const rest = [x + w - 12, y + h - 10];
  const field = [left + 4, top + 4 + dot2 * 2];
  const press2 = [left + wide - 6, top + tall - 2];
  const [a, b] = through2(p, [[0, ...rest], [8, x + 8, icon + 4], [15, x + 8, icon + 4], [FIELD, ...field], [TYPED2, ...field], [PRESSES - 2, ...press2], [SHUTS, ...press2], [AGAIN2, ...rest]]);
  within(x, y, x + w, y + h, () => dotted(4 * Math.round(a / 4), b, POINTER, { k: INK }));
};
var desktop = (x, y, w, h, t) => {
  if (paint.isCoarse) return coarseDesktop(x, y, w, h, t);
  const [n, p] = [Math.floor(t / AGAIN2) % ICONS.length, t % AGAIN2];
  r(x, y, w, h, DESKTOP);
  r(x, y + h - 3, w, 3, "#26343c");
  times(3, (i) => r(x + 2 + i * 4, y + h - 2, 2, 1, pick([PALE, GOLD, MINT], i)));
  const icon = (i) => [x + 2, y + 2 + i * 7];
  ICONS.forEach((color, i) => {
    const [a, b] = icon(i);
    if (i === n && isIn3(p, OPENS - 2, SHUTS + 3)) r(a - 1, b - 1, 7, 7, "#85a9de");
    r(a, b, 5, 5, color);
  });
  const open = popUp3(along2(p, OPENS, OPENS + 4)) * (1 - into(p, SHUTS, SHUTS + 4));
  const [ix, iy] = icon(n);
  const [wide, tall] = [w - 12, h - 8];
  if (open > 0.1) {
    const [a, b, c, d] = [mix6(ix, x + 10, open), mix6(iy, y + 2, open), mix6(5, wide, open), mix6(5, tall, open)];
    r(a, b, c, d, PAPER);
    r(a, b, c, Math.min(3, d), PALE);
    if (open >= 1) {
      r(a + c - 3, b + 1, 1, 1, CLAY);
      r(a + 2, b + 5, c - 4, 4, isIn3(p, FIELD + 1, PRESSES) ? INK : LINE);
      r(a + 3, b + 6, c - 6, 2, PAPER);
      const long = Math.round((c - 8) * along2(p, TYPES2, TYPED2));
      if (long > 0) r(a + 3, b + 6, long, 2, CLAY);
      if (isIn3(p, FIELD + 1, PRESSES) && (isIn3(p, TYPES2, TYPED2) || p % 6 < 3)) r(a + 4 + long, b + 6, 1, 2, INK);
      r(a + c - 10, b + d - 6, 8, 4, p > PRESSES - 1 ? "#1d5a40" : GREEN);
    }
  }
  const rest = [x + w - 12, y + h - 13];
  const [fx, fy, bx, by] = [x + 23, y + 8, x + w - 9, y + tall - 3];
  const [px, py] = through2(p, [[0, ...rest], [8, ix + 2, iy + 2], [15, ix + 2, iy + 2], [FIELD, fx, fy], [TYPED2, fx, fy], [PRESSES - 2, bx, by], [SHUTS, bx, by], [AGAIN2, ...rest]]);
  const click = Math.round(arc3(p, 8.5, OPENS) + arc3(p, FIELD, FIELD + 2.4) + arc3(p, PRESSES - 1.5, PRESSES + 1));
  within(x, y, x + w, y + h, () => picture3(px + click, py + click, SMALL3));
};
var CLICKS = [8, 21, 34, 47];
var [COMES_IN, NEXT_FOUR] = [51, 62];
var clickAt = (t) => CLICKS.reduce((sum, at2) => sum + arc3(t % NEXT_FOUR, at2 - 1, at2 + 1.5), 0);
var tileAt = ([x, y, w, h], i) => {
  const [wide, tall] = [(w - 6) / 2, (h - 6) / 2];
  return [x + 2 + i % 2 * (wide + 2), y + 2 + Math.floor(i / 2) * (tall + 2), wide, tall];
};
var aimAt = (glass, t) => {
  const aims = CLICKS.map((at2, i) => {
    const [a2, b2, wide, tall] = tileAt(glass, i);
    return [at2, a2 + wide / 2, b2 + tall / 2 - 2];
  });
  const [, a = 0, b = 0] = aims[0] ?? [];
  return through2(t % NEXT_FOUR, [[0, a + 6, b + 9], ...aims.flatMap(([at2, x, y]) => [[at2 - 1, x, y], [at2 + 3, x, y]]), [NEXT_FOUR, a + 6, b + 9]]);
};
var tiles = (x, y, w, h, t) => {
  const p = t % NEXT_FOUR;
  const goes = (w + 2) * ease(p, COMES_IN, NEXT_FOUR - 1);
  r(x, y, w, h, DESKTOP);
  within(x, y, x + w, y + h, () => {
    ;
    [0, 1].forEach((next) => times(4, (i) => {
      const [a, b, wide, tall] = tileAt([x, y, w, h], i);
      const clicked2 = CLICKS[i] ?? 0;
      const [isDone, dips] = [next === 0 && p >= clicked2 + 1, next === 0 ? arc3(p, clicked2 - 0.5, clicked2 + 2.5) : 0];
      const left = Math.round(a - goes + next * (w + 2));
      r(left + dips, b + dips, wide - 2 * dips, tall - 2 * dips, isDone ? GREEN : PAPER);
      if (isDone) return picture3(left + Math.floor((wide - 7) / 2), b + Math.floor((tall - 6) / 2), TICK2);
      r(left + 2, b + 3, wide - 5, 1, LINE);
      r(left + 2, b + 6, wide - 8, 1, LINE);
    }));
    const [px, py] = aimAt([x, y, w, h], t);
    const click = Math.round(clickAt(t));
    picture3(px + click, py + click, LARGE);
  });
};
var [POKES, MOVES_ON, NEXT_BOX] = [6, 9, 14];
var ROW3 = 8;
var boxAt = ([, y, , h]) => y + (h === 26 ? 12 : 8);
var list2 = (x, y, w, h, t) => {
  const gone = Math.floor(t / NEXT_BOX) + ease(t % NEXT_BOX, MOVES_ON, NEXT_BOX - 1);
  const isPoked = t % NEXT_BOX >= POKES;
  r(x, y, w, h, PAPER);
  within(x, y, x + w, y + h, () => times(7, (j) => {
    const i = Math.floor(gone) - 2 + j;
    const top = boxAt([x, y, w, h]) + Math.round((i - gone) * ROW3);
    const now = Math.floor(t / NEXT_BOX);
    const isDone = i < now || i === now && isPoked;
    const dips = i === now && isIn3(t % NEXT_BOX, POKES, POKES + 2) ? 1 : 0;
    r(x + 2 + dips, top + dips, 7 - 2 * dips, 6 - 2 * dips, isDone ? GREEN : LINE);
    if (!isDone) r(x + 3, top + 1, 5, 4, PAPER);
    else if (dips === 0) picture3(x + 2, top + 1, [".....w", "w...ww", "ww.ww.", ".www.."]);
    if (top + 5 < y + h) r(x + 13, top + 2, pick([15, 11, 16, 13, 9], i + 5), 2, isDone ? PALE : GRAY);
  }));
};
var pokeAt = (t) => {
  const p = t % NEXT_BOX;
  return 4 * (into(p, POKES - 1.5, POKES) - ease(p, POKES + 1.5, POKES + 4)) - 1.5 * arc3(p, POKES - 5, POKES - 0.5);
};
var MOUSE = {
  id: "mouse",
  title: "Mouse and keyboard",
  when: "While Claude uses your computer",
  turns: [
    { id: "desktop", name: "A small desktop", still: 46, screen: desktop, round: AGAIN2, calm: [0, 16, 26, 45] },
    { id: "hand", name: "With the mouse in his hand", isInApp: true, still: 25, screen: tiles, round: NEXT_FOUR, calm: [0, 11, 24, 37] },
    { id: "pointer", name: "With the pointer in his hand", isInApp: true, still: 7.5, screen: list2, round: NEXT_BOX, calm: [0] }
  ]
};
var wayAt = (way = 0) => pick(MOUSE.turns, way);
var mouseScreen = (x, y, w, h, t, way) => wayAt(way).screen(x, y, w, h, t);
var mouseRest = (t, way) => {
  const { round, calm } = wayAt(way);
  const began = Math.floor(t / round) * round;
  return began + (calm.find((at2) => began + at2 >= t) ?? round);
};
var seatFor = (way) => way === void 0 || way % MOUSE.turns.length === 0 ? void 0 : way;
var MAT = "#33443c";
var mouse = (x, down, low, at2 = 1) => {
  r(x, 42 + down, 9, 4 - down, PALE);
  r(x - 1, 43 + down, 11, 3 - down, PALE);
  r(x + 6, 42 + down, 1, 2, GRAY);
  hand(x + at2, 38 + down + low);
};
var isOnLeft = (way, computer2) => seatFor(way) === 1 && computer2 === 0;
var withMouse = ({ computer: computer2, glass, behind: behind2, desk, low, watch: watch2 }, t) => {
  const [px, py] = aimAt(glass, t);
  const [mx, my] = [Math.round(((px - glass[0]) / glass[2] - 0.4) * 5), Math.max(0, Math.round(((py - glass[1]) / glass[3] - 0.4) * 2))];
  const down = Math.round(clickAt(t));
  behind2();
  if (computer2 === 0) {
    desk.keys();
    r(-9, 46, 20, 2, MAT);
    legs(12, 44);
    stub(8, 37);
    stub(35, 35, true);
    body(12, 27, 17);
    hand(39, 35 + low[1]);
    watch2(19, 31);
    mouse(clamp(mx, -1, 1), down, low[0], 5);
  } else if (computer2 === 1) {
    const x = 1 + mx;
    r(x + 3, 40, 26, 2, PALE);
    r(x + 1, 42, 28, 2, PALE);
    r(x, 44, 29, 2, PALE);
    r(x + 33, 38 + down, 4, 4, GRAY);
    r(x + 30, 40 + down, 7, 2 - down, PALE);
    r(x + 30, 41 + down, 9, 3 - down, PALE);
    r(x + 30, 44, 10, 2, PALE);
    r(x, 46, 40, 2, GRAY);
    r(x + 40, 45, 53 - x - 40, 1, GRAY);
    legs(6 + mx, 36);
    stub(2 + mx, 28 - my);
    stub(29 + mx, 28 - my, true);
    body(6 + mx, 20 + down, 16 - down);
    watch2(13 + mx, 24 + down);
  } else if (computer2 === 2) {
    stub(8, 32);
    stub(35, 34 + my, true);
    body(12, 23, 20);
    watch2(19, 27);
    r(0, 42, 27, 4, PALE);
    r(0, 46, 27, 2, GRAY);
    keys(3, 43, 6, 4);
    r(30, 46, 19, 2, MAT);
    hand(8, 36 + low[0]);
    mouse(35 + mx, down, low[1]);
  } else if (computer2 === 3) {
    r(33, 46, 18, 2, MAT);
    stub(6, 36);
    stub(33, 35 + my, true);
    body(10, 28, 18);
    r(12, 46, 5, 2, HAND);
    r(27, 46, 5, 2, HAND);
    watch2(17, 32);
    mouse(36 + mx, down, low[1]);
  } else {
    Object.assign(paint, { lid: 32, isAside: true });
    body(10, 20, 14);
    Object.assign(paint, { lid: void 0, isAside: false });
    watch2(15, 24);
    desk.keys();
    r(36, 46, 20, 2, MAT);
    dressed.hold?.(2, 41 + low[0]);
    hand(2, 41 + low[0]);
    mouse(38 + mx, down, low[1]);
  }
};
var AT_SCREEN = [[27, 17, 0], [20, 16, 0], [23, 20, 4], [28, 18, 0], [20, 14, 3]];
var movedTo = (way, computer2, glass) => seatFor(way) === 2 ? glass[0] - 27 - ([12, 6, 12, 10, 10][computer2] ?? 12) : 0;
var withPointer = ({ computer: computer2, glass, behind: behind2, desk, low, watch: watch2 }, t) => {
  const [y, h, along4] = AT_SCREEN[computer2] ?? AT_SCREEN[0];
  const [tipX, tipY] = [glass[0] + 3, boxAt(glass) + 6 - Math.round(pokeAt(t))];
  const x = tipX - 30;
  const down = 3 * low[1];
  const holds2 = Math.min(tipY + 11, 44);
  const keyboard = () => {
    const { origin } = paint;
    paint.origin += along4;
    desk.keys();
    paint.origin = origin;
  };
  behind2();
  if (computer2 === 0 || computer2 === 1) keyboard();
  if (computer2 === 0) legs(x, 44);
  if (computer2 === 1) legs(x, 36);
  stub(x - 4, y + 9);
  stub(x + 23, Math.min(holds2, y + h - 5), true);
  if (computer2 === 4) Object.assign(paint, { lid: 32, isAside: true });
  body(x, y, h);
  if (computer2 === 4) Object.assign(paint, { lid: void 0, isAside: false });
  if (computer2 === 3) [2, 17].forEach((q) => r(x + q, 46, 5, 2, HAND));
  watch2(x + 7, y + 4);
  if (computer2 === 2 || computer2 === 4) keyboard();
  if (computer2 === 4) dressed.hold?.(5, 41 + low[0]);
  if (computer2 === 2 || computer2 === 4) hand(computer2 === 2 ? x - 4 : 5, (computer2 === 2 ? 36 : 41) + low[0]);
  picture3(tipX, tipY + down, HUGE);
  hand(tipX - 3, holds2 + down);
};
var atMouse = (way, seated, t) => (seatFor(way) === 2 ? withPointer : withMouse)(seated, t);

// ../busy-clawd/hooks/tiny.ts
var SEATS = 2;
var EDGE = 32;
var SEAT = [18, 26];
var TINY_HEIGHT = 9;
var TINY_SHRUGS = 6;
var TINY_HOPS = 7;
var tinyAt = ({ id, age, seat, drop = 0, leaving, cut, isBlinking }, color) => {
  if (seat === void 0 || drop >= TINY_HEIGHT) return;
  const t = age + id * 7;
  const isBusy = leaving === void 0;
  const isCut2 = cut !== void 0 && leaving !== void 0;
  const hop2 = leaving === void 0 || isCut2 || leaving >= TINY_HOPS ? 0 : 3 * Math.sin(leaving / TINY_HOPS * Math.PI);
  const x = SEAT[seat] ?? SEAT[0];
  const top = EDGE - 5 - Math.round(hop2 * 2) / 2 + Math.round(drop * 2) / 2 + (isBusy && t % 31 < 22 && Math.floor(t / 2) % 2 === 1 ? 0.5 : 0);
  within(x - 1, 0, x + 7, EDGE, () => {
    put(x + 2, top - 2, 2, 1, color);
    put(x + 1, top - 1, 4, 1, color);
    put(x, top, 6, 5, CLAY);
    const arm = top + (isCut2 ? 1 : 2.5);
    put(x - 0.5, arm, 0.5, 1, CLAY);
    put(x + 6, arm, 0.5, 1, CLAY);
    [1, 4].forEach((q) => isBlinking === true || !isBusy ? put(x + q - 0.5, top + 2, 1.5, 0.5, INK) : put(x + q, top + 1.5, 1, 1.5, INK));
  });
  if (drop > 0) return;
  const swings2 = isBusy ? Math.floor(t / 9) % 3 : 0;
  times(2, (i) => put(x + 1 + i * 3, Math.min(top + 5, EDGE), 1, 1.5 - (swings2 === i + 1 ? 0.5 : 0), CLAY));
};

// ../busy-clawd/hooks/swarm.ts
var TAU = Math.PI * 2;
var mix7 = (from, to, p) => from + (to - from) * p;
var clamp2 = (n) => Math.max(0, Math.min(1, n));
var dice = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
var EXACT = 10;
var manyFor = (done, most) => done <= EXACT ? done : EXACT + (most - EXACT) * (1 - Math.exp(-(done - EXACT) / 60));
var OPENS2 = 6;
var ROLLS = 3;
var [RUSHES, GREENS, ENDS] = [21, 33, 60];
var LONG_AGO = -1e3;
var FRAME = 1 / 3;
var FRESH = { t: 0, shown: 0, was: 0, since: LONG_AGO, many: 0, born: [], taken: [], open: 0 };
var settled2 = (swarm, done) => ({
  ...swarm,
  shown: done,
  was: done,
  since: swarm.t + LONG_AGO,
  many: done,
  born: Array.from({ length: Math.min(EXACT, done) }, (_, i) => swarm.born[i] ?? swarm.t + LONG_AGO),
  taken: Array.from({ length: Math.min(EXACT, Math.max(0, done - EXACT)) }, (_, i) => swarm.taken[i] ?? swarm.t + LONG_AGO),
  open: OPENS2
});
var counts = (swarm, done) => {
  const { t, shown, since, born, taken } = swarm;
  if (done === shown || t - since < ROLLS) return swarm;
  const isMore = (had, all2) => had < Math.min(EXACT, all2);
  return {
    ...swarm,
    shown: done,
    was: shown,
    since: t,
    born: [...born, ...isMore(born.length, done) ? Array.from({ length: Math.min(EXACT, done) - born.length }, (_, i) => t + i * 1.2) : []],
    taken: [...taken, ...isMore(taken.length, done - EXACT) ? Array.from({ length: Math.min(EXACT, done - EXACT) - taken.length }, (_, i) => t + i * 1.5) : []]
  };
};
var swarmOn = (was, news, isSeen, isStill) => {
  if (news === void 0) return void 0;
  const isNew = was?.run !== news.run;
  if (isNew && news.over !== void 0) return void 0;
  const swarm = was === void 0 || isNew ? { ...FRESH, run: news.run, way: news.way } : was;
  if (!isSeen) return news.over !== void 0 ? void 0 : settled2(swarm, news.done);
  if (isStill) {
    const over2 = news.over === void 0 ? void 0 : Math.max(GREENS, swarm.over ?? 0) + 1;
    const { over: _, ...there2 } = settled2(swarm, news.done);
    return over2 === void 0 ? there2 : news.over === "stopped" || over2 > ENDS ? void 0 : { ...there2, over: over2 };
  }
  const now = counts({ ...swarm, t: swarm.t + FRAME, many: swarm.many + (news.done - swarm.many) * 0.12 }, news.done);
  const { over = 0, open, ...rest } = now;
  const ended = news.over === "done" ? over + 1 : Math.max(0, over - 1);
  const isLeaving = news.over === "stopped" || ended > ENDS;
  const isOpen = isLeaving ? open - 1 : Math.min(OPENS2, open + 1);
  return isOpen < 0 ? void 0 : { ...rest, open: isOpen, ...ended > 0 && { over: ended } };
};
var isEnding = (swarm, news) => swarm !== void 0 && news?.run === swarm.run && news.over === "done" && (swarm.over ?? 0) < ENDS;
var BIG = 1.5;
var HIGH = 7 * BIG;
var wideOf = (n) => (String(n).length * 5 - 1) * sizeFor(n);
var sizeFor = (n) => n >= 1e4 ? 1 : BIG;
var digits = (cx, y, now, was, rolled, color) => {
  const size = sizeFor(now);
  const is = String(now);
  const old = String(was).padStart(is.length, " ");
  const from = half(cx - wideOf(now) / 2);
  const glyph = (letter2, x, dy, edge2, ink2) => drawnBy(() => timeAt(0, 0, letter2, ink2)).forEach(([a, b, w, h]) => put(x + (a - Math.floor((TIME_WIDE - 4) / 2)) * size - edge2, y + b * size + dy - edge2, w * size + 2 * edge2, h * size + 2 * edge2, ink2));
  within(from - 1, y - 0.5, from + wideOf(now) + 1, y + HIGH + 0.5, () => [...is].forEach((letter2, i) => {
    const x = from + i * 5 * size;
    const before = old[i] ?? " ";
    const isSame = before === letter2 || rolled >= 1;
    const dy = isSame ? 0 : half((1 - ease(rolled, 0, 1)) * (HIGH + 2));
    for (const [edge2, ink2] of [[0.5, INK], [0, color]]) {
      glyph(letter2, x, dy, edge2, ink2);
      if (!isSame && before !== " ") glyph(before, x, dy - HIGH - 2, edge2, ink2);
    }
  }));
};
var COARSE = [
  ["###", "#.#", "#.#", "#.#", "###"],
  [".#.", "##.", ".#.", ".#.", "###"],
  ["###", "..#", "###", "#..", "###"],
  ["###", "..#", ".##", "..#", "###"],
  ["#.#", "#.#", "###", "..#", "..#"],
  ["###", "#..", "###", "..#", "###"],
  ["###", "#..", "###", "#.#", "###"],
  ["###", "..#", "..#", ".#.", ".#."],
  ["###", "#.#", "###", "#.#", "###"],
  ["###", "#.#", "###", "..#", "###"]
];
var coarseNumber = (x, y, w, h, n, color) => {
  const [across, down] = [2, 4];
  const letters2 = [...String(n)];
  const left = x + 2 * Math.round((w - (letters2.length * 4 - 1) * across) / 4);
  const top = 4 * Math.round((y + (h - 5 * down) / 2) / 4);
  letters2.forEach((letter2, i) => COARSE[Number(letter2)]?.forEach((row, j) => [...row].forEach((dot2, k) => dot2 === "#" && r(left + (i * 4 + k) * across, top + j * down, across, down, color))));
};
var SHADES = ["#1f3d31", "#2f6b52", "#4fae84", "#9df0c8"];
var amongBy = ({ taken, t }, i) => {
  const from = taken[i];
  return i >= EXACT ? 1 : from === void 0 ? 0 : ease(t, from, from + 16);
};
var sizeOf = ({ many }, i) => i < EXACT ? 1 : clamp2(many - i);
var seenAt = (swarm, i, { x, y, z, size = 1 }) => {
  const from = swarm.born[i];
  if (i >= EXACT) return { x, y, z, size };
  if (from === void 0 || swarm.t < from) return { x, y, z, size: 0 };
  const [far, among] = [1 + 1.1 * (1 - ease(swarm.t, from, from + 9)), amongBy(swarm, i)];
  return { x: x * far, y: y * far, z: mix7(1, z, among), size: mix7(1, size, among) };
};
var LONG2 = 5.6;
var placeOf = (i) => i < EXACT ? i / EXACT * LONG2 : i * 0.618034 % 1 * LONG2;
var wrapped = (s) => ((s + Math.PI) % TAU + TAU) % TAU - Math.PI;
var [FLOWS, TURNS3] = [0.13, 0.021];
var TURNS_OFF = 13.6;
var roundIt = ({ swarm, wide }, i, s, x, y) => {
  const isFront = Math.cos(s) > 0;
  const togo = wrapped(isFront ? s : s - Math.PI);
  const side = Math.sin((swarm.t - togo / FLOWS) * TURNS3) >= 0 ? 1 : -1;
  const clears = ease(TURNS_OFF - Math.abs(x), 0, TURNS_OFF - Math.min(wide + 1.2, 12)) * (isFront ? 1 : 1 - amongBy(swarm, i));
  const high = HIGH / 2 + 1.2 + (i < EXACT ? 0.6 : 3.4) * dice(i + 9);
  const own = side * y;
  return [mix7(y, side * 0.5 * (own + high + Math.sqrt((own - high) ** 2 + 1.5)), clears), clears];
};
var ribbon = (flight, i) => {
  const { t } = flight.swarm;
  const s = t * FLOWS - placeOf(i);
  const broad = i < EXACT ? 1.2 : 5;
  const [side, up] = [(dice(i) - 0.5) * broad, (dice(i + 50) - 0.5) * broad];
  const slow = t * TURNS3;
  const x = 13.8 * Math.sin(s);
  const [y, clears] = roundIt(flight, i, s, x, 10 * Math.sin(2 * s + slow) * (0.75 + 0.25 * Math.sin(slow * 1.7)));
  return [
    seenAt(flight.swarm, i, {
      x: x + side * Math.cos(t * 0.17 + i),
      y: y + up * Math.sin(t * 0.19 + i * 2) * (1 - clears),
      z: Math.cos(s + 0.6 * Math.sin(slow)),
      size: sizeOf(flight, i)
    })
  ];
};
var [RING2, TWIST] = [0.4, 7.5];
var vortexAt = (flight, i, ago) => {
  const { swarm } = flight;
  const t = swarm.t - ago;
  const isEarly = i < EXACT;
  const pulled = isEarly ? Math.max(0, t - (swarm.taken[i] ?? Infinity)) : t;
  const gone = isEarly ? pulled - 8 * (1 - Math.exp(-pulled / 8)) : t;
  const f = ((gone * (0.012 + 6e-3 * dice(i)) + (isEarly ? RING2 : dice(i + 20))) % 1 + 1) % 1;
  const turn = (isEarly ? i * 2.39996 + 0.1 * (t - gone) - TWIST * RING2 ** 1.5 : dice(i + 40) * TAU) + TWIST * f ** 1.5 + 0.03 * gone;
  const far = mix7(21, 3, f ** 0.85) + (isEarly ? 1.1 * Math.sin(t * 0.07 + i * 2) * Math.exp(-gone / 10) : 0);
  return seenAt(swarm, i, { x: Math.cos(turn) * far, y: Math.sin(turn) * far * 0.74, z: Math.sin(turn) * 0.8 - 1.3 * clamp2(f * 2 - 0.9), size: sizeOf(flight, i) * clamp2(f * 8) * clamp2((1 - f) * 7) });
};
var vortex = (flight, i) => (amongBy(flight.swarm, i) < 0.6 ? [0] : i < 60 ? [0, 0.8, 1.6] : [0, 0.9]).map((ago) => vortexAt(flight, i, ago));
var SWARM = {
  id: "swarm",
  title: "A swarm of agents",
  when: "While a workflow has more than five of them",
  turns: [
    { id: "ribbon", name: "A ribbon round the number", isInApp: true, most: 230, fly: ribbon },
    { id: "vortex", name: "A vortex round the number", isInApp: true, most: 170, fly: vortex }
  ]
};
var wayAt2 = (way) => pick(SWARM.turns, way);
var halfWide = ({ shown, was, since, t }) => mix7(wideOf(was), wideOf(shown), ease(t, since, since + 8)) / 2;
var RESERVED2 = 170;
var swarming = (x, y, w, h, swarm) => {
  const { t, shown, was, since, over = 0 } = swarm;
  const { most, fly } = wayAt2(swarm.way);
  const [cx, cy] = [x + w / 2, y + h / 2];
  const rush = ease(over, 0, RUSHES);
  const flight = { swarm, many: manyFor(swarm.many, most), wide: halfWide(swarm) };
  const [wide, high] = [wideOf(shown) / 2 + 0.5, HIGH / 2 + 0.5];
  const dot2 = ({ x: a, y: b, z, size = 1 }, dim) => {
    const big = size * (z > 0.35 ? 1 : 0.5);
    if (size <= 0.2) return;
    const [left, top] = [cx + a * w * (1 - rush) / 32, cy + b * h * (1 - rush) / 26];
    const long = Math.max(0.5, half(big));
    put(half(left - big / 2), half(top - big / 2), long, long, SHADES[Math.round(clamp2((z + 1) / 2 - dim) * 3)] ?? SHADES[0]);
  };
  const isOver = ({ x: a, y: b }) => Math.abs(a) < wide && Math.abs(b) < high;
  const every = rush > 0.97 ? [] : Array.from({ length: Math.ceil(Math.max(EXACT, flight.many)) }, (_, i) => fly(flight, i));
  let spare = MOST_PARTS - RESERVED2 - paint.parts.length - every.length;
  const all2 = every.map((its) => (spare -= its.length - 1) >= 0 ? its : its.slice(0, 1));
  const draw = (isFront) => all2.forEach((its, i) => [...its].reverse().forEach((one2, j) => {
    if (one2.z > 0 === isFront && !(isFront && isOver(one2) && i % 4 !== 0 && amongBy(swarm, i) >= 0.5)) dot2(one2, (its.length - 1 - j) * 0.22);
  }));
  r(x, y, w, h, INK);
  const green = ease(over, RUSHES - 3, GREENS);
  if (green > 0) r(x, y, w, Math.round(h * green), GREEN);
  draw(false);
  digits(cx, cy - HIGH / 2 - 0.25, shown, was, (t - since) / ROLLS, PAPER);
  draw(true);
};
var swarmScreen = (x, y, w, h, swarm, bars) => {
  const { open, shown, over = 0 } = swarm;
  if (open < OPENS2) bars();
  within(x, y, x + w, y + Math.round(h * open / OPENS2), () => {
    if (!paint.isCoarse) return swarming(x, y, w, h, swarm);
    r(x, y, w, h, over > RUSHES ? GREEN : INK);
    coarseNumber(x, y, w, h, shown, PAPER);
  });
};

// ../busy-clawd/hooks/trials.ts
var TRIALS = [
  { id: "pile", name: "A pile grows as the conversation fills up", isExtra: true, isInApp: true },
  { id: "page", name: "Your page comes up if you write while he works", isExtra: true },
  { id: "mishap", name: "A red line if a command fails", isExtra: true },
  { id: "lock", name: "A padlock if you are signed out", isExtra: true },
  { id: "plan", name: "A blueprint while Claude plans", isExtra: true }
];
var TRIAL = { id: "trial", title: "Experimental", when: "Being tried out, and off unless ticked", isEach: true, mayBeNone: true, without: "He is just as he always was.", turns: TRIALS };
var isTrying = (id, chosen, isInTerminal = false) => TRIAL.turns.some((turn) => turn.id === id && fits(isInTerminal)(turn) && isTicked(TRIAL, turn, chosen));
var isIn4 = (t, from, to) => t >= from && t < to;
var arc4 = (t, from, to) => isIn4(t, from, to) ? Math.sin((t - from) / (to - from) * Math.PI) : 0;
var [SIDE, WIDE5] = [-11, 11];
var PAGE = 2;
var PAGES = 12;
var ASKEW = [0, 0.5, -0.5, 0.5, 1, 0, -0.5, 0, 0.5, -0.5, 1, 0];
var stack = (high, give) => {
  if (high < 0.5) return;
  const top = 48 - half(high);
  times(Math.ceil((48 - top) / PAGE), (i) => {
    const y = Math.max(top, 46 - i * PAGE);
    const [x, w] = [SIDE + (ASKEW[i % ASKEW.length] ?? 0) - give, WIDE5 + give * 2];
    const from = Math.max(-12, x - 0.5);
    put(from, y - 0.5, x + w + 0.5 - from, 48 - i * PAGE - y + 0.5, LINE);
    if (i % 5 === 3) put(x + w, y, 1.5, 1, i % 2 === 0 ? CLAY : GOLD);
    put(x, y, w, 48 - i * PAGE - y - 0.5, PAPER);
  });
  put(SIDE, 48, WIDE5, 4, PAPER);
};
var fallen = (high, p) => {
  const y = half(-3 + (49.5 - high) * p ** 2);
  put(SIDE - 0.5, y - 0.5, WIDE5 + 1, 2.5, LINE);
  put(SIDE, y, WIDE5, 1.5, PAPER);
};
var [SLIPS2, LIES_DOWN] = [15, 12];
var isFull = (high) => high >= PAGES * PAGE;
var sheet = (x, y, h) => {
  const [top, high] = [half(y), half(h)];
  if (high <= 0) return;
  if (paint.isCoarse) {
    const from = Math.round((top - 2) / 8) * 8;
    r(x - 1, high < 8 ? top : from, 12, high < 8 ? high : 24, PALE);
    if (high > 7) r(x + 1, from + 4, 8, paint.isCoarsest ? 4 : 2, CLAY);
    return;
  }
  put(x - 0.5, top - 0.5, WIDE5 + 1, high + 1, LINE);
  put(x, top, WIDE5, high, PAPER);
  if (high > 5) put(x + 2, top + 2, 5, 2, CLAY);
  [7, 7, 4].forEach((long, i) => high > 7 + i * 2 && put(x + 2, top + 5.5 + i * 2.5, long, 1, LINE));
};
var slip = ({ t, onto = 0 }) => {
  const stays = onto > 0 && !isFull(onto);
  const lies2 = stays ? ease(t, LIES_DOWN, SLIPS2) : 0;
  const high = 14 + (PAGE - 14) * lies2;
  const { drop } = paint;
  paint.drop += (16 + onto) * (1 - ease(t, 0, 4)) - 1.5 * arc4(t, 2.5, 5) + (stays ? 0 : (16 + onto) * Math.max(0, (t - LIES_DOWN) / (SLIPS2 - LIES_DOWN)) ** 2);
  sheet(SIDE, 48 - onto - high, high + (lies2 > 0 ? 0 : 6));
  paint.drop = drop;
};
var nods = (t) => {
  const isDown = isIn4(t, 7.5, 9.3);
  return isIn4(t, 1.5, 13) ? { ex: -3, ey: isIn4(t, 4, 11) ? 1 : 0, look: isDown ? "shut" : "open", dip: isDown ? 1 : 0, arms: 0 } : void 0;
};
var beside2 = ({ pile, page: page3 }) => {
  const { drop } = paint;
  paint.drop = 0;
  if (page3 !== void 0) slip(page3);
  if (pile !== void 0 && !paint.isCoarse) {
    paint.drop = pile.drop;
    if (pile.falls !== void 0) fallen(pile.high, pile.falls);
    stack(pile.high, pile.give);
  }
  paint.drop = drop;
};
var WINCES = 13;
var redLine = (x, top, w, by) => within(x, top - 1, x + Math.round(w * by), top + 3, () => {
  r(x, top - 1, w, 4, RED);
  if (!paint.isCoarse) [[2, 5], [8, 9], [18, 4]].forEach(([q = 0, long = 0]) => r(x + q, top, long, 2, "#f3c4bf"));
});
var winces = (t) => isIn4(t, 1, 4.5) ? { ex: 1, ey: 0, look: "shut", dip: isIn4(t, 1, 3.5) ? 2 : 1, arms: 1 } : isIn4(t, 4.5, WINCES) ? { ex: 2, ey: 0, look: "open", dip: 0, arms: 0 } : void 0;
var [TRIES, SHRUGS2] = [[12, 18], [23, 32]];
var [OPENS3, STAYS_OPEN] = [1e3, 9];
var STILL_LOCK = 50;
var isLockMoving = (t) => t < SHRUGS2[1] + 1 || t >= OPENS3 && t < OPENS3 + STAYS_OPEN;
var lock = (left, top, up, isOpen) => {
  put(left + 3, top - 7 - up, 10, 2, PALE);
  put(left + 2, top - 6 - up, 3, 7 + up, PALE);
  put(left + 11, top - 6 - up, 3, isOpen ? 4 : 7, PALE);
  put(left, top, 16, 12, isOpen ? MINT : GOLD);
  put(left + 7, top + 3, 2, 6, INK);
};
var coarseLock = (left, top, isOpen) => {
  r(left + 2, top - 8, 12, 4, PALE);
  r(left + 2, top - 4, 4, 4, PALE);
  if (!isOpen) r(left + 10, top - 4, 4, 4, PALE);
  r(left, top, 16, 12, isOpen ? MINT : GOLD);
  r(left + 6, top + 4, 4, 4, INK);
};
var padlock = (x, y, w, h, t) => {
  const isOpen = t >= OPENS3;
  r(x, y, w, h, INK);
  if (paint.isCoarse) return coarseLock(Math.round((x + w / 2 - 8) / 4) * 4, Math.round((y + h / 2 - 2) / 4) * 4, isOpen);
  const rattles = isIn4(t, ...TRIES) ? [0, 1, 0, -1][Math.floor(t * 1.5) % 4] ?? 0 : 0;
  const u = Math.min(1, (t - OPENS3) / 3);
  lock(x + Math.round(w / 2) - 8 + rattles, y + Math.round(h / 2) - 2, isOpen ? Math.round(3 * (1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2)) : 0, isOpen);
};
var isTryingKey = (t) => isIn4(t, TRIES[0] - 1, TRIES[0] + 2);
var atLock = (t) => {
  const shrug = ease(t, SHRUGS2[0], SHRUGS2[0] + 2) - ease(t, SHRUGS2[1] - 2, SHRUGS2[1]);
  return { ex: t >= OPENS3 + 2 || isIn4(t, ...SHRUGS2) ? 0 : 2, ey: 0, look: t >= OPENS3 + 2 ? "happy" : "open", dip: isTryingKey(t) ? 1 : 0, arms: Math.round(4 * shrug) };
};
var [BLUEPRINT, GRID, WHITE] = ["#2a5b93", "#3a6ca5", "#e4edf6"];
var HOUSE = [[2, 16, 20, 16], [3, 16, 3, 8], [19, 16, 19, 8], [0, 9, 11, 0], [22, 9, 11, 0], [9, 16, 9, 11], [9, 11, 13, 11], [13, 11, 13, 16]];
var [EVERY, SHEET2, TURNS4] = [24, 400, 5];
var STILL_PLAN = 300;
var stroke = (x, y, [a, b, c, d], long) => {
  const all2 = Math.max(Math.abs(c - a), Math.abs(d - b));
  const n = Math.floor(Math.min(all2, long));
  if (n <= 0) return;
  if (b === d) return r(x + Math.min(a, a + Math.sign(c - a) * n), y + b, n, 1, WHITE);
  if (a === c) return r(x + a, y + Math.min(b, b + Math.sign(d - b) * n), 1, n, WHITE);
  times(n, (j) => r(x + a + (c - a) * j / all2, y + b + (d - b) * (j + 0.5) / all2, 1.5, 1.5, WHITE));
};
var COARSE_HOUSE = ["....ww....", "..wwwwww..", "wwwwwwwwww", ".www..www.", ".www..www."];
var blueprint = (x, y, w, h, t) => {
  const u = t % SHEET2;
  const edge2 = u < SHEET2 - TURNS4 ? 0 : Math.round(h * (u - SHEET2 + TURNS4 + 1) / (TURNS4 + 1));
  r(x, y, w, h, BLUEPRINT);
  if (!paint.isCoarse) {
    times(Math.ceil(w / 6) - 1, (i) => r(x + i * 6 + 4, y, 1, h, GRID));
    times(Math.ceil(h / 6) - 1, (i) => r(x, y + i * 6 + 5, w, 1, GRID));
  }
  if (paint.isCoarse) {
    const built = Math.min(COARSE_HOUSE.length, Math.floor((u + EVERY) / (1.6 * EVERY)));
    const top = 4 * Math.round((y + (h - 20) / 2) / 4);
    return within(x, y + edge2, x + w, y + h, () => dotted(4 * Math.round((x + (w - 20) / 2) / 4), top + 4 * (COARSE_HOUSE.length - built), COARSE_HOUSE.slice(COARSE_HOUSE.length - built), { w: WHITE }));
  }
  within(x, y + edge2, x + w, y + h, () => HOUSE.forEach((line, i) => stroke(x + Math.round((w - 23) / 2), y + Math.round((h - 17) / 2), line, u - i * EVERY - 4)));
};

// ../busy-clawd/hooks/wordbook.ts
var reader = () => null;
var wordsFrom = (how) => void (reader = how);
var LIST = [
  ["Accomplishing", "Plants a flag on a mound"],
  ["Actioning", "Snaps a film clapper"],
  ["Actualizing", "Makes a dotted box real"],
  ["Architecting", "Builds an arch out of blocks"],
  ["Baking", "Watches a loaf rise"],
  ["Beaming", "Smiles until he shines"],
  ["Beboppin’", "Bobs along to a bass line"],
  ["Blanching", "Blanches a carrot"],
  ["Boogieing", "Dances under a disco ball"],
  ["Boondoggling", "Plaits a very long lanyard"],
  ["Booping", "Boops a floating button"],
  ["Bootstrapping", "Pulls up his bootstraps"],
  ["Bunning", "Is the filling in a bun"],
  ["Burrowing", "Digs in, pops up over there"],
  ["Calculating", "Counts on beads and feet"],
  ["Caramelizing", "Torches a sugar cube"],
  ["Cascading", "Watches a fountain spill"],
  ["Catapulting", "Fires a tiny catapult"],
  ["Cerebrating", "His brain lifts weights"],
  ["Channeling", "Digs a channel to a glass"],
  ["Clauding", "Waves at his reflection"],
  ["Coalescing", "Catches one big drop"],
  ["Cogitating", "Gears turn in his head"],
  ["Combobulating", "Puts a puzzle together"],
  ["Composing", "Writes a tune and hums it"],
  ["Computing", "Feeds a card to a mainframe"],
  ["Concocting", "Mixes red and blue"],
  ["Considering", "Weighs an apple and a banana"],
  ["Contemplating", "A flower looks back at him"],
  ["Cooking", "Stirs and tastes the soup"],
  ["Crafting", "Cuts a chain of paper Clawds"],
  ["Creating", "Paints one brush stroke"],
  ["Crystallizing", "Grows crystals on a string"],
  ["Cultivating", "Rakes a plot, plants a seed"],
  ["Deciphering", "Cranks a code into a smile"],
  ["Deliberating", "Lets a gavel decide"],
  ["Determining", "Flips a coin and peeks"],
  ["Dilly-dallying", "Picks a daisy's petals"],
  ["Doing", "Ticks a box on his list"],
  ["Doodling", "Draws a friend who waves"],
  ["Ebbing", "Listens to a seashell"],
  ["Effecting", "Tips a domino, rings a bell"],
  ["Elucidating", "Sheds light on a tangle"],
  ["Embellishing", "Puts a bow on a bow"],
  ["Enchanting", "Has his coffee stir itself"],
  ["Envisioning", "Sees himself in a crystal"],
  ["Flambéing", "Flames whoosh from his pan"],
  ["Flowing", "Sails a paper boat"],
  ["Fluttering", "Flaps until he flies"],
  ["Forging", "Hammers out a glowing key"],
  ["Forming", "Throws a vase on a wheel"],
  ["Frolicking", "Skips in a daisy crown"],
  ["Frosting", "Frosts a cupcake and himself"],
  ["Gallivanting", "Strolls off for a souvenir"],
  ["Galloping", "Rides a stick horse"],
  ["Garnishing", "Sets a leaf on a huge plate"],
  ["Generating", "Cranks a bulb alight"],
  ["Germinating", "Watches a seed sprout"],
  ["Gesticulating", "Explains a chart to nobody"],
  ["Gitifying", "Branches off and merges back"],
  ["Grooving", "Sways in his headphones"],
  ["Gusting", "Loses to the wind"],
  ["Harmonizing", "Sings a three-note chord"],
  ["Hatching", "An egg hatches"],
  ["Herding", "Minds a wandering sheep"],
  ["Hyperspacing", "Jumps to light speed"],
  ["Ideating", "Has three ideas"],
  ["Imagining", "Dreams up castles and whales"],
  ["Improvising", "Drums on a pot with a spoon"],
  ["Inferring", "Tracks his own footprints"],
  ["Ionizing", "Rubs a balloon on his head"],
  ["Jitterbugging", "Dances in quick blue shoes"],
  ["Julienning", "Cuts a carrot into sticks"],
  ["Kerfuffling", "Fights a pigeon for a crumb"],
  ["Levitating", "Floats, and checks below"],
  ["Lollygagging", "Loafs with a lollipop"],
  ["Manifesting", "Wishes a gift into being"],
  ["Meandering", "Follows a loopy path"],
  ["Metamorphosing", "Comes out with wings"],
  ["Moseying", "Ambles by in a cowboy hat"],
  ["Mulling", "Stirs up a thought"],
  ["Mustering", "Whistles thoughts into line"],
  ["Nesting", "Gets a nest on his head"],
  ["Newspapering", "Reads a very big newspaper"],
  ["Nucleating", "Watches soda start to fizz"],
  ["Onioning", "Peels an onion"],
  ["Osmosing", "Lets a book soak in"],
  ["Perambulating", "Pushes a pram"],
  ["Perusing", "Reads a very long scroll"],
  ["Philosophizing", "Lectures a marble bust"],
  ["Photosynthesizing", "Grows a leaf in the sun"],
  ["Polishing", "Buffs a gem to a sparkle"],
  ["Pollinating", "Gets dusted by a bee"],
  ["Pondering", "A pigeon lands on his head"],
  ["Pouncing", "Pounces on a red dot"],
  ["Processing", "Stamps boxes on a belt"],
  ["Propagating", "Makes two plants out of one"],
  ["Puttering", "Putts a golf ball"],
  ["Quantumizing", "Finds one cat in two boxes"],
  ["Recombobulating", "Loses his hat to a gust"],
  ["Roosting", "Naps on a branch"],
  ["Ruminating", "Chews slowly, like a cow"],
  ["Sautéing", "Tosses vegetables in a pan"],
  ["Scampering", "Dashes off with an acorn"],
  ["Schlepping", "Drags a stuffed suitcase"],
  ["Scurrying", "Hurries with a paper stack"],
  ["Seasoning", "Salts a steak with flair"],
  ["Shimmying", "Shimmies in a fringe skirt"],
  ["Skedaddling", "Zips off behind a bush"],
  ["Sketching", "Sketches a self-portrait"],
  ["Sock-hopping", "Hops in striped socks"],
  ["Spelunking", "Goes down a cave on a rope"],
  ["Sprouting", "Grows a sprout on his head"],
  ["Sublimating", "Looks for a missing puddle"],
  ["Swooping", "Swoops like a swallow"],
  ["Symbioting", "Gives a small bird a ride"],
  ["Synthesizing", "Turns a knob, notes pop out"],
  ["Tempering", "Checks the chocolate"],
  ["Tinkering", "Tucks a spring into a clock"],
  ["Transfiguring", "Turns a teacup into a mouse"],
  ["Transmogrifying", "Gets striped under a box"],
  ["Transmuting", "Turns a gray lump to gold"],
  ["Undulating", "Sends a wave along his feet"],
  ["Unfurling", "Stretches with a fern"],
  ["Vibing", "Nods along to a lava lamp"],
  ["Waddling", "Leads three ducklings"],
  ["Wandering", "Reads a map upside down"],
  ["Warping", "Lands hard, the floor sags"],
  ["Whatchamacalliting", "Presses an odd gadget"],
  ["Wibbling", "Wobbles along with a jelly"],
  ["Zesting", "Grates a lemon"],
  ["Zigzagging", "Weaves between cones"]
];
var WORDBOOK = LIST.map(([word, name]) => ({
  word,
  name,
  get app() {
    return reader(word.normalize("NFD").replace(/[^\p{L}]/gu, "").toLowerCase()) ?? "";
  },
  terminal: ""
}));

// ../busy-clawd/hooks/words.ts
var plainly = (word) => word.normalize("NFD").replace(/[^\p{L}]/gu, "").toLowerCase();
var FROM = 1e3;
var MOONWALKING = "Moonwalking";
var PLACES2 = new Map([...WORDBOOK.map(({ word }) => word), MOONWALKING].map((word, i) => [plainly(word), FROM + i]));
var play;
var playsWith = (how) => void (play = how);
var made = /* @__PURE__ */ new Map();
var onHisFeet = (id, name, lasts, plays) => ({ id, name, lasts, pose: () => ({}), draw: () => void 0, plays });
var madeFrom = (which, isInTerminal) => {
  const entry = WORDBOOK[which - FROM];
  if (entry === void 0) {
    const walk = which - FROM === WORDBOOK.length ? IDLES.find(({ id }) => id === "moonwalk") : void 0;
    return walk && onHisFeet(walk.id, walk.name, walk.lasts, (t) => walk.draw(t, 0));
  }
  const found2 = actFrom(isInTerminal ? entry.terminal : entry.app, isInTerminal ? "cli" : "desktop");
  if ("wrong" in found2 || play === void 0) return void 0;
  const { lasts, draw } = play(found2.is);
  return onHisFeet(plainly(entry.word), found2.is.name, lasts, draw);
};
var sillyAt = (which, isInTerminal = false) => {
  if (which === void 0 || which < FROM) return SILLIES[which ?? -1];
  const key = `${which} ${isInTerminal}`;
  const known2 = made.get(key);
  if (known2 !== void 0) return known2;
  const one2 = madeFrom(which, isInTerminal);
  if (one2 !== void 0) made.set(key, one2);
  return one2;
};
var isSillyTicked = (which, chosen) => {
  const one2 = SILLIES[which];
  return one2 === void 0 ? which >= FROM : isTicked(SILLY, one2, chosen);
};

// ../busy-clawd/hooks/scenes.ts
var rowsIn = (h) => Math.floor((h - 1) / 4);
var BLACK2 = "#0c0c0c";
var TERM_GREEN2 = "#5fd38a";
var TERM_GRAY2 = "#8b9691";
var COMMANDS = [[3, 4, 6], [4, 2, 7], [3, 3, 3, 5], [5, 8]];
var OUTPUT = [[4, 7, 3, 6], [2, 5, 9, 4], [6, 3, 5], [3, 8, 2, 7], [5, 4, 4, 8], [2, 11, 3], [7, 5, 6]];
var words = (x, y, room, lengths, first, rest) => {
  let at2 = 0;
  lengths.forEach((length, i) => {
    if (at2 < room) r(x + at2, y, Math.min(length, room - at2), 2, i === 0 ? first : rest);
    at2 += length + 1;
  });
  return x + Math.max(0, Math.min(at2, room));
};
var prompt = (x, y) => {
  if (paint.isCoarse) return r(x, y, 2, 2, TERM_GREEN2);
  r(x, y - 1, 1, 1, TERM_GREEN2);
  r(x + 1, y, 1, 1, TERM_GREEN2);
  r(x, y + 1, 1, 1, TERM_GREEN2);
};
var batchLine = (n, line, x, room) => {
  if (line > 0) return void words(x, 0, room, pick(OUTPUT, n * 3 + line), line === 3 ? TERM_GREEN2 : (n + line) % 3 === 0 ? GOLD : TERM_GRAY2, TERM_GRAY2);
  prompt(x, 1);
  words(x + 4, 0, room - 4, pick(COMMANDS, n), PAPER, PAPER);
};
var HATS2 = [GOLD, GREEN, BLUE, RED, "#ee8fb4", MINT, "#a89af0", PALE];
var hatOf3 = (id) => pick(HATS2, id);
var knownBy = ({ helpers }, id) => ({ color: hatOf3(id), worn: worn(helpers.find((one2) => one2.id === id)?.wears) });
var isCut = ({ cut, leaving = -1, reads: reads2 }) => cut !== void 0 && leaving >= 0 && reads2 === void 0;
var isLit = (t) => t % 10 < 6;
var page2 = (x, y, w, rows, first, short, line) => within(x, y + 1, x + w, y + 1 + rows * 4, () => times(rows + 1, (j) => {
  const i = first - Math.ceil(short / 4) + j;
  line(i, y + 2 + (i - first) * 4 + short);
}));
var linesIn = (y, h) => paint.isCoarse && h >= 28 ? { rows: Math.floor((h - 4) / 8), at: (line) => y + 4 + line * 8 } : { rows: rowsIn(h), at: (line) => y + 2 + line * 4 };
var rowEdge = (y, h, by) => {
  const edge2 = 8 * Math.round((y + h * by) / 8);
  return y + h - edge2 < 8 ? y + h : Math.max(y, edge2);
};
var sweep = (x, y, w, by, before, after2) => {
  const edge2 = x + Math.round(w * Math.max(0, Math.min(1, by)));
  within(x, y, edge2, y + 4, after2);
  within(edge2, y, x + w, y + 4, before);
};
var LAST_LINE = 44;
var SCREENS = {
  /** A terminal: a command is typed at the prompt, then its output prints line by line. */
  command(x, y, w, h, t, _, pause, __, red) {
    r(x, y, w, h, BLACK2);
    const { rows, at: at2 } = linesIn(y, h);
    const p = t % 60;
    const isTyping = p < 32;
    const last2 = Math.floor(t / 60) * 5 + (isTyping ? 1 : 1 + Math.min(4, Math.floor((p - 32) / 4))) + 40;
    times(rows, (j) => {
      const i = last2 - rows + j;
      const top = at2(j);
      const room = w - 4;
      if (i % 5 !== 0) return words(x + 2, top, room, pick(OUTPUT, i), i % 5 === 4 ? TERM_GREEN2 : i % 3 === 0 ? GOLD : TERM_GRAY2, TERM_GRAY2);
      const isNow = i === last2 - 1;
      const typed = isNow && isTyping ? Math.floor(p * 0.75) : room - 4;
      prompt(x + 2, top);
      const end = words(x + 6, top, Math.min(room - 7, typed), pick(COMMANDS, i / 5), PAPER, PAPER);
      if (isNow && (pause === void 0 ? p < 26 || p % 6 < 3 : isLit(pause))) r(typed > 0 ? end + 1 : end, top - 1, 2, 3, TERM_GREEN2);
    });
    red?.rounds.forEach((round, i) => {
      const j = rows - last2 + round * 5 + LAST_LINE;
      if (j >= 0 && j < rows) redLine(x, at2(j), w, i === red.rounds.length - 1 ? red.by : 1);
    });
  },
  /** A page filling with lines of writing. */
  reply(x, y, w, h, t, _, pause) {
    r(x, y, w, h, PAPER);
    const { rows, at: at2 } = linesIn(y, h);
    const p = t % 12;
    const last2 = Math.floor(t / 12) + 1 + rows * 5;
    times(rows, (j) => {
      const i = last2 - rows + j;
      const isNow = j === rows - 1;
      const length = pick([0.5, 1, 0.9, 1, 0.6], i) * (w - 5);
      const typed = isNow ? Math.min(length, (p + 1) * length / 9) : length;
      r(x + 2, at2(j), typed, 2, i % 5 === 0 ? CLAY : LINE);
      if (isNow && (pause === void 0 || isLit(pause))) r(x + 3 + typed, at2(j), 1, 2, INK);
    });
  },
  /** An editor: one line is struck out and a new one typed in its place, then the next, on down an endless file. */
  code(x, y, w, h, t, _, pause) {
    r(x, y, w, h, "#26343c");
    const rows = rowsIn(h);
    const edits = Math.max(1, rows - 2);
    const round = Math.floor(t / 56);
    const p = t % 56;
    const first = round - round % edits;
    const short = round > 0 && round === first ? Math.round(edits * 4 * Math.max(0, 1 - p / 5)) : 0;
    page2(x, y, w, rows, first, short, (i, top) => {
      const indent = pick([0, 3, 3, 6, 6, 3, 0, 3], i);
      const length = (w - 5 - indent) * pick([0.6, 0.8, 0.5, 0.75, 0.9, 0.6, 0.4, 0.8], i);
      const plain2 = (long) => {
        r(x + 2 + indent, top, long * 0.35, 2, pick([BLUE, GOLD, MINT], i));
        r(x + 3 + indent + long * 0.35, top, long * 0.6, 2, PALE);
      };
      const marked = (long, back, ink2) => {
        r(x + 1, top - 1, w - 2, 4, back);
        r(x + 2 + indent, top, long, 2, ink2);
      };
      const change2 = (by, before, after2) => sweep(x + 1, top - 1, w - 2, by, before, after2);
      const rewritten = () => plain2((length * 1.1 - 1) / 0.95);
      const struck = () => marked(length * Math.min(1, (23 - p) / 7), "#5a2a2e", "#e0676f");
      const typed = Math.max(0, Math.min(length * 1.1, (p - 23) * 1.2));
      if (i > round + 1 || i < 1) return plain2(length);
      if (i <= round) return rewritten();
      if (p < 23) return change2((p - 4) / 3, () => plain2(length), struck);
      change2(p < 50 ? (p - 22) / 3 : (55 - p) / 3, p < 50 ? struck : rewritten, () => marked(typed, "#1f4a3a", MINT));
      if (pause === void 0 ? p < 46 : isLit(pause)) r(x + 3 + indent + typed, top, 1, 2, PAPER);
    });
  },
  /** A page being read, one highlighted line at a time. From its last line it scrolls on, until that line is the first. */
  read(x, y, w, h, t) {
    r(x, y, w, h, PAPER);
    const rows = rowsIn(h);
    const most = Math.max(1, rows - 1);
    const now = Math.floor(t / 7);
    const first = now - now % most;
    const short = now > 0 && now === first ? Math.round(most * 4 * (1 - t % 7 / 6)) : 0;
    page2(x, y, w, rows, first, short, (i, top) => {
      if (i === now) r(x + 1, top - 1, w - 2, 4, GOLD);
      if (i !== now || !paint.isCoarse) r(x + 2, top, pick([0.9, 1, 0.7, 0.95, 0.5, 1, 0.8], i) * (w - 5), 2, i === now ? INK : LINE);
    });
  },
  /** A browser: an address bar, then a page that loads, and scrolls on to more that loads. */
  web(x, y, w, h, t) {
    const p = t % 60;
    const round = Math.floor(t / 60);
    const rows = rowsIn(h - 14);
    const tall = h - 5;
    const short = round > 0 ? Math.round(tall * Math.max(0, 1 - p / 9)) : 0;
    const part = (top, n, loaded) => {
      within(x, top, x + w, top + 6 + (n > 0 ? 7 : Math.max(0, Math.min(7, (loaded - 8) * 2.4))), () => {
        r(x + 2, top + 6, w - 4, 7, BLUE);
        r(x + 4, top + 9, 6, 4, GREEN);
        r(x + w - 8, top + 7, 3, 3, GOLD);
      });
      times(rows, (j) => {
        if (loaded > 14 + j * 5) r(x + 2, top + 15 + j * 4, pick([1, 0.8, 0.95, 0.6], j + n) * (w - 5), 2, LINE);
      });
    };
    r(x, y, w, h, PAPER);
    within(x, y + 5, x + w, y + h, () => {
      if (short > 0) part(y + short - tall, round - 1, 60);
      part(y + short, round, p);
    });
    r(x, y, w, 4, PALE);
    r(x + 2, y + 1, w - 4, 2, PAPER);
    if (p < 30) r(x, y + 4, w * p / 30, 1, CLAY);
  },
  /** A bar for every agent, those that aren't beside him too. In a very narrow window, a call with up to two instead. And of a large workflow how many are done. */
  team(x, y, w, h, t, crew) {
    const { helpers, room, most: allowed = MOST_HELPERS, swarm } = crew;
    if (swarm !== void 0) return swarmScreen(x, y, w, h, swarm, () => SCREENS.team(x, y, w, h, t, { ...crew, swarm: void 0 }));
    if (helpers.length === 0) return blank(x, y, w, h, t);
    r(x, y, w, h, INK);
    if (room > 0 || allowed < MOST_HELPERS) {
      const agents = everyAgent(crew);
      const easily = Math.floor((h - 1) / 4);
      const most = agents.length > 3 * easily && !paint.isCoarse ? Math.floor(h / 4) : easily;
      const across = Math.min(3, Math.ceil(agents.length / most));
      const down = Math.min(most, Math.ceil(agents.length / across));
      const gap2 = Math.max(4, Math.min(8, Math.floor((h - 1) / down)));
      const thick = gap2 > 5 ? 3 : 2;
      const wide = Math.floor((w - 3) / across);
      const first = y + Math.floor((h - down * gap2 + gap2 - thick) / 2);
      return agents.slice(0, across * down).forEach((helper, i) => {
        const left = x + 2 + Math.floor(i / down) * wide;
        const top = first + i % down * gap2;
        const from = across === 1 ? 5 : across === 2 ? 3 : 0;
        const long = wide - from - 1;
        const soFar = Math.min(0.92, 1 - 1 / (1 + helper.age / 300));
        const filled = helper.cut === void 0 ? soFar + (1 - soFar) * ease(helper.leaving ?? 0, 0, 5) : soFar;
        const ink2 = isCut(helper) ? GRAY : hatOf3(helper.id);
        if (from > 0) r(left, top, from - 2 + (across === 2 ? 1 : 0), thick, ink2);
        r(left + from, top, long, thick, "#3a4742");
        r(left + from, top, Math.max(1, filled * long), thick, ink2);
      });
    }
    const calls2 = helpers.slice(0, 2);
    const tile = Math.floor((w - 1 - calls2.length) / calls2.length);
    calls2.forEach((helper, i) => {
      const { id, isBlinking } = helper;
      const left = x + 1 + i * (tile + 1);
      if (isCut(helper)) return callDrops(left, y + 1, tile, h - 2, helper.cut === "failed");
      const middle = left + Math.floor(tile / 2);
      const p = t + i * 13;
      const tap = p % 26 < 19 ? Math.floor(p / 2) % 2 : -1;
      const top = y + Math.floor(h / 2) - 4 + (tap === 1 ? 1 : 0);
      const desk = y + Math.floor(h / 2) + 2;
      const { color, worn: on } = knownBy(crew, id);
      r(left, y + 1, tile, h - 2, "#33443c");
      if (on?.character !== void 0) return within(left, y + 1, left + tile, y + h - 1, () => on.character?.(middle - 7, desk + 6, { is: "working", t: p, from: [0, 0] }));
      r(middle - 6, top, 12, desk + 5 - top, CLAY);
      if (on === void 0) ownHat(middle - 6, top, color);
      within(left, y + 1, left + tile, desk + 5, () => on?.body(middle - 6, top, desk + 5));
      on?.face(middle - 4, top + 2);
      if (isBlinking === true) {
        r(middle - 4, top + 3, 2, 1, INK);
        r(middle + 2, top + 3, 2, 1, INK);
      } else {
        r(middle - 4, top + 2, 1, 2, INK);
        r(middle + 3, top + 2, 1, 2, INK);
      }
      r(middle - 5, desk, 10, 5, PALE);
      r(middle - 1, desk + 2, 2, 1, CLAY);
      r(middle - 7, desk + 5, 14, 1, GRAY);
      r(middle - 7, desk + (tap === 0 ? 3 : 2), 2, 2, HAND);
      r(middle + 5, desk + (tap === 1 ? 3 : 2), 2, 2, HAND);
    });
  },
  stuck: signal,
  /** The desktop of this computer, or what he has in his hand for it, whichever way it is this time. */
  mouse: (x, y, w, h, t, _, __, way) => mouseScreen(x, y, w, h, t, way)
};
var RESTS2 = {
  command: (t) => Math.ceil(t / 60) * 60,
  reply: (t) => Math.max(t, t - t % 12 + 8),
  code: (t) => Math.max(t, t - t % 56 + 46) + (t % 56 > 52 ? 102 - t % 56 : 0),
  read: (t) => t - t % 7 + 6,
  web: (t) => Math.max(t, t - t % 60 + 30),
  team: (t) => t,
  stuck: signalRest,
  mouse: mouseRest
};
var restOf2 = ({ act, t, way }) => act === "shield" || act === "zeds" || act === "plan" || act === "lock" ? t : RESTS2[act](t, way);
var roundAt = (t, isAtRest) => Math.floor(t / 60) - (isAtRest && t > 0 && t % 60 === 0 ? 1 : 0);
var printedAt = (round) => round * 60 + 48;
var blank = (x, y, w, h, t) => {
  r(x, y, w, h, BLACK2);
  prompt(x + 2, y + 2);
  if (t % 10 < 5) r(x + 6, y + 1, 2, 3, TERM_GREEN2);
};
var tapOf = ({ hands, beat, isPressing }) => {
  if (hands === "still") return isPressing === true ? 1 : -1;
  if (hands === "try") return beat % TRY < 3 ? 1 : -1;
  if (hands === "scroll") return beat % 14 < 2 ? 1 : -1;
  return beat % 30 < 24 ? Math.floor(beat / 2) % 2 : -1;
};
var HOPS3 = { type: [48, 60], scroll: [16, 64], try: [16, TRY] };
var isFromRight = (beat) => Math.floor(beat / 8) % 2 === 1;
var handsFor = (scene) => scene === "command" || scene === "reply" || scene === "code" ? "type" : scene === "stuck" ? "try" : "scroll";
var handsRest = (scene, computer2, beat) => {
  const hands = handsFor(scene);
  if (computer2 !== HOPPER && hands === "try") return beat % TRY < 3 ? void 0 : 0;
  if (computer2 !== HOPPER) return hands === "type" ? beat % 30 < 24 && beat % 2 === 1 ? void 0 : 0 : beat % 14 === 1 ? void 0 : 0;
  const [lasts, again] = HOPS3[hands];
  const p = beat % again;
  if (p >= lasts) return 0;
  if (p % 8 > 0 && p % 8 < 6) return void 0;
  return isFromRight(p + 2) ? 8 : 0;
};
var watch = (left, y, pose) => {
  const [across, down] = [left + paint.lean + (pose.aside ? Math.min(2, paint.toMinis) : pose.ex ?? 0), y + Math.round(paint.dip) + (pose.ey ?? 0) - (pose.isThinking === true ? 1 : 0)];
  if (paint.turned === 0) eyes(across, down, pose.look ?? "open");
  else turnedFace(paint.head[0], Math.round(across), Math.round(down), 12);
};
var monitor2 = (screen) => {
  if (paint.isCoarse) r(60, 33, 8, 12, GRAY);
  else r(61, 33, 6, 12, GRAY);
  r(46, 4, 36, 30, GRAY);
  screen(48, 6, 32, 26);
  r(53, 44, 22, 4, PALE);
};
var SPARK = [
  "..#...#..",
  "...#.#...",
  "#..#.#.#.",
  ".######..",
  "...######",
  "######...",
  "..#.#.#..",
  ".#..#..#.",
  "....#...."
];
var computer = (about, draw) => ({ ...about, draw: (pose) => draw(pose, about.desk) });
var COMPUTER_LIST = [
  // Right up against it, one stub on the keys.
  computer(
    {
      id: "laptop",
      name: "Laptop",
      head: 27,
      front: 16,
      place: { glass: [48, 14, 32, 25], middle: 24, eyes: 31, stub: [8, 35], side: [37, 25], pass: [31, 35], hands: [void 0, [39, 35]] },
      desk: {
        behind: (screen) => {
          r(46, 12, 36, 30, GRAY);
          screen(48, 14, 32, 25);
        },
        keys: () => {
          r(40, 41, 44, 4, PALE);
          r(40, 45, 44, 3, GRAY);
          keys(43, 42, 10, 4);
        }
      },
      bed: () => ON_LAPTOP
    },
    (pose, desk) => {
      const down = tapOf(pose) === 1 ? 1 : 0;
      const { lift: lift2 = 0, low } = pose;
      desk.behind(pose.screen);
      desk.keys();
      legs(12, 44);
      stub(8, 35 + down - lift2);
      stub(35, 35 + down, true);
      body(12, 27 + down, 17 - down);
      hand(39, (down ? 38 : 35) + (low?.[1] ?? 0));
      watch(19, 31 + down, pose);
    }
  ),
  // Too small to reach, so he hops from key to key.
  computer(
    {
      id: "giant",
      name: "Giant keyboard",
      head: 20,
      front: 16,
      place: { glass: [46, 8, 34, 28], middle: 18, eyes: 24, stub: [2, 28], side: [33, 21], pass: [29, 29], hands: [void 0, void 0] },
      desk: {
        // The screen stands on a foot of its own, clear of the keyboard.
        behind: (screen) => {
          if (paint.isCoarse) r(44, 4, 38, 36, GRAY);
          else r(44, 6, 38, 34, GRAY);
          screen(46, 8, 34, 28);
          if (paint.isCoarse) {
            r(60, 40, 8, 4, GRAY);
            r(52, 44, 24, 4, PALE);
          } else {
            r(60, 40, 6, 5, GRAY);
            r(53, 45, 20, 3, PALE);
          }
        },
        keys: () => {
          r(2, 40, 39, 4, PALE);
          r(2, 44, 39, 4, GRAY);
          keys(5, 41, 9, 4);
        }
      },
      bed: onGiant
    },
    (pose, desk) => {
      const [lasts, again] = pose.hands === "still" ? [0, Infinity] : HOPS3[pose.hands];
      const beat = pose.beat % again;
      const isHopping = beat < lasts;
      const u = isHopping ? beat % 8 / 8 : 0;
      const isLeft = isFromRight(beat) && (isHopping || pose.hands === "still");
      const height = u < 0.75 ? Math.round(Math.sin(u / 0.75 * Math.PI) * 5) : 0;
      const across = 8 * Math.min(1, u / 0.75);
      const x = isLeft ? 14 - across : 6 + across;
      const lift2 = height > 0 ? 2 : 0;
      desk.behind(pose.screen);
      desk.keys();
      if (u >= 0.75) r((isLeft ? 6 : 14) + 2, 40, 20, 2, GOLD);
      legs(x, 36 - height);
      stub(x - 4, 28 - height - lift2 - (pose.lift ?? 0));
      stub(x + 23, 28 - height - lift2, true);
      body(x, 20 - height);
      watch(x + 7, 24 - height, pose);
    }
  ),
  // Behind it, both stubs going, glancing across at the monitor.
  computer(
    {
      id: "big",
      name: "Big keyboard",
      head: 23,
      front: 16,
      place: { glass: [48, 6, 32, 26], middle: 24, eyes: 27, stub: [8, 32], side: [37, 20], pass: [35, 22], hands: [[8, 36], [36, 36]] },
      desk: {
        behind: monitor2,
        keys: () => {
          if (paint.isCoarse) return times(10, (i) => r(4 + i * 4, 44, 4, 4, i % 2 === 0 ? PALE : GRAY));
          r(4, 42, 40, 4, PALE);
          r(4, 46, 40, 2, GRAY);
          keys(7, 43, 9, 4);
        }
      },
      bed: onBig
    },
    (pose, desk) => {
      const tap = tapOf(pose);
      const down = tap === 1 ? 1 : 0;
      const { lift: lift2 = 0, low } = pose;
      desk.behind(pose.screen);
      stub(8, 32 + down - lift2);
      stub(35, 32 + down, true);
      body(12, 23 + down, 20);
      watch(19, 27 + down, pose);
      desk.keys();
      if (!hasNote()) hand(8 - lift2 / 3, (tap === 0 ? 39 : 36) - lift2 * 2 + (low?.[0] ?? 0));
      hand(36, (tap === 1 ? 39 : 36) + (low?.[1] ?? 0));
    }
  ),
  // Sitting on the floor with just his toes out, the keyboard pulled in close.
  computer(
    {
      id: "small",
      name: "Small keyboard",
      head: 28,
      front: 16,
      place: { glass: [48, 6, 32, 26], middle: 22, eyes: 32, stub: [6, 36], side: [36, 21], pass: [34, 22], hands: [void 0, [36, 37]] },
      desk: {
        behind: monitor2,
        keys: () => {
          r(34, 44, 16, 4, PALE);
          keys(36, 45, 5, 3);
        }
      },
      bed: () => ON_SMALL
    },
    (pose, desk) => {
      const down = tapOf(pose) === 1 ? 1 : 0;
      desk.behind(pose.screen);
      stub(6, 36 + down - (pose.lift ?? 0));
      stub(33, 36 + down, true);
      body(10, 28 + down, 18 - down);
      r(12, 46, 5, 2, HAND);
      r(27, 46, 5, 2, HAND);
      watch(17, 32 + down, pose);
      desk.keys();
      hand(36, (down ? 40 : 37) + (pose.low?.[1] ?? 0));
    }
  ),
  // Facing out behind it, his work in a window beside him.
  computer(
    {
      id: "behind",
      name: "Behind the laptop",
      head: 20,
      front: 12,
      place: { glass: [44, 6, 36, 24], middle: 22, eyes: 24, stub: [3, 28], side: [35, 18], pass: [31, 20], hands: [[2, 41], [38, 41]] },
      desk: {
        behind: (screen) => {
          r(42, 2, 40, 30, GRAY);
          r(42, 2, 40, 4, PALE);
          r(44, 3, 2, 2, RED);
          r(47, 3, 2, 2, GOLD);
          r(50, 3, 2, 2, GREEN);
          screen(44, 6, 36, 24);
        },
        keys: () => {
          r(6, 32, 32, 14, PALE);
          if (paint.isCoarse) r(20, 36, 4, 4, CLAY);
          else {
            put(20, 36, 4.5, 5.5, CLAY);
            put(19.5, 36.5, 5.5, 4.5, CLAY);
            stamp(20, 36.5, SPARK, { "#": PAPER });
          }
          r(2, 45, 40, 3, GRAY);
        }
      },
      bed: () => OVER_LID
    },
    (pose, desk) => {
      const tap = tapOf(pose);
      const down = tap === 1 ? 1 : 0;
      const { lift: lift2 = 0, low } = pose;
      const look = pose.hands === "still" || pose.hands === "try" ? 0 : pick([0, 1, 1, 0], Math.floor(pose.t / 9));
      desk.behind(pose.screen);
      Object.assign(paint, { lid: 32, isAside: true });
      body(10, 20 + down, 14);
      Object.assign(paint, { lid: void 0, isAside: false });
      watch(15 + look, 24 + down, pose);
      desk.keys();
      const [x, y] = [2 + lift2 * 0.8, (tap === 0 && dressed.hold === void 0 ? 38 : 41) - lift2 * 2.6 + (low?.[0] ?? 0)];
      dressed.hold?.(x, y);
      if (!hasNote()) hand(x, y);
      hand(38, (tap === 1 ? 38 : 41) + (low?.[1] ?? 0));
    }
  )
];
var COMPUTER = { id: "computer", title: "At the computer", when: "One for each answer, until it is done", turns: COMPUTER_LIST };
var COMPUTERS = COMPUTER_LIST.length;
var computerAt = (place) => pick(COMPUTER_LIST, place);
var HOPPER = COMPUTER_LIST.findIndex(({ id }) => id === "giant");
var SLEEPS_AT = COMPUTER_LIST.findIndex(({ id }) => id === "big");
var JUMP = 13;
var SPARKS = [3, 11];
var jumpAt = (t, high) => {
  const arc5 = (from, to) => t <= from || t >= to ? 0 : (t - from) / (to - from);
  const hop2 = (p) => 4 * p * (1 - p);
  const give = (p) => Math.sin(p * Math.PI);
  return {
    up: high * (hop2(arc5(1.5, 7)) + 0.5 * hop2(arc5(8, 11.7))),
    squash: high * (0.22 * give(arc5(0, 1.5)) + 0.22 * give(arc5(7, 8)) + 0.15 * give(arc5(11.7, JUMP)))
  };
};
var stand = (look, glance = 0, arms = 0, squash2 = 0) => {
  legs(12, 44);
  stub(8, 36 - arms + squash2);
  stub(35, 36 - arms + squash2, true);
  body(12, 28 + squash2, 16 - squash2);
  eyes(16 + glance, 32 + squash2, look, 14);
};
var STANDS_UP = 10;
var movedAt = ({ computer: computer2, mouse: mouse2, beat }) => mouse2 !== void 0 ? movedTo(mouse2, computer2, computerAt(computer2).place.glass) : computer2 === HOPPER && isFromRight(beat) ? 8 : 0;
var wholeRows = (down) => paint.isCoarse ? 8 * Math.round(down / 8) : down;
var shifted = (x, y, draw) => {
  const { origin, drop } = paint;
  Object.assign(paint, { origin: origin + x, drop: drop + y });
  draw();
  Object.assign(paint, { origin, drop });
};
var standsUp = ({ down, desk: left }, t, screen, instead, he = (togo) => stand("open", 3 * togo)) => {
  const togo = 1 - ease(t, 0, STANDS_UP);
  const under = down * (1 - t / STANDS_UP) ** 2;
  if (left === void 0) return shifted(0, under, instead ?? (() => stand("open")));
  const { head, place, desk } = computerAt(instead === void 0 ? left.computer : 0);
  const sinks = (HEIGHT - down) * (t / STANDS_UP) ** 2;
  const isBehind = instead === void 0 && left.computer > HOPPER;
  shifted(0, wholeRows(down + sinks), () => {
    desk.behind(screen(left.shown));
    if (!isBehind) desk.keys();
  });
  if (instead !== void 0) return shifted(0, under, instead);
  shifted((place.middle - 24 + movedAt(left)) * togo, Math.min(0, head - 28 + sinks) + under, () => he(togo));
  if (isBehind) shifted(0, wholeRows(down + sinks), desk.keys);
};
var smiles = (t, arms = 0, squash2 = 0) => stand(t < 23 ? "happy" : "open", 0, arms, squash2);
var hopsTwice = (t) => {
  const { up, squash: squash2 } = jumpAt(t, 7);
  if (t >= SPARKS[0] && t < SPARKS[1]) {
    const u = (t - SPARKS[0]) / (SPARKS[1] - SPARKS[0]);
    const spread = 1 - (1 - u) ** 2;
    const sparks = [[-20, -8, GOLD], [-11, -15, GREEN], [0, -18, PALE], [11, -15, RED], [20, -8, GOLD]];
    sparks.forEach(([dx, dy, color]) => r(23 + dx * spread, 28 + dy * spread, u > 0.7 ? 1 : 2, u > 0.7 ? 1 : 2, color));
  }
  paint.drop -= up;
  smiles(t, Math.min(4, up), Math.round(squash2));
};
var CHEER = {
  id: "done",
  title: "Finished",
  when: "Once an answer is done",
  mayBeNone: true,
  without: "He only smiles.",
  turns: [{ id: "hops", name: "Hops twice", lasts: JUMP, still: 6, draw: hopsTwice }]
};
var letterZ = (x, y, isBig, first, last2) => {
  if (paint.isCoarse) return first <= Math.min(last2, isBig ? 3 : 2) ? put(x, y, 4, 8, signed(LINE, isBig ? "Z" : "z")) : void 0;
  const rows = isBig ? ["####", "..#.", ".#..", "####"] : ["###", ".#.", "###"];
  rows.forEach((row, j) => {
    if (j < first || j > last2) return;
    const from = row.indexOf("#");
    r(x + from * 2, y + j * 2, (row.lastIndexOf("#") - from + 1) * 2, 2, LINE);
  });
};
var littleScreen = (x, y, kind, t) => {
  const back = kind === 0 ? BLACK2 : kind === 1 ? PAPER : "#26343c";
  const last2 = Math.floor(t / 14);
  const lines = (many, line) => times(many, (j) => {
    const i = last2 + j;
    const indent = kind === 0 && i % 3 === 0 ? 2 : kind === 2 ? pick([0, 2, 2, 4, 2], i) : 0;
    const whole3 = Math.min(12 - indent, pick([9, 6, 11, 4, 8, 10, 5], i));
    line(i, j, indent, j === many - 1 ? Math.min(whole3, t % 14 * 1.1) : whole3);
  });
  r(x, y, 14, 11, back);
  lines(4, (i, j, indent, long) => {
    const color = kind === 0 ? TERM_GREEN2 : kind === 1 ? i % 4 === 0 ? CLAY : LINE : pick([BLUE, PALE, GOLD, MINT, PALE], i);
    if (kind === 0 && i % 3 === 0) r(x + 1, y + 1 + j * 2.5, 1, 1, GOLD);
    r(x + 1 + indent, y + 1 + j * 2.5, long, 1, color);
  });
};
var coarseHelper = (helper, { color, worn: on }) => {
  const { id, age, cut, drop: down = 0, stride = 0, isBlinking = false, reads: reads2 } = helper;
  const toStep4 = (n) => STEP * Math.round(n / STEP);
  const under = toStep4(Math.max(0, down));
  paint.drop = under;
  const frame2 = on === void 0 ? GRAY : color;
  if (isCut(helper)) return coarselyGaveOut(helper.leaving ?? 0, cut === "failed", color, frame2, isBlinking, on);
  const leaving = cut === void 0 && reads2 === void 0 ? helper.leaving : void 0;
  const { ey, isNodding: isNodding2 } = reads2 === void 0 ? { ey: 0, isNodding: false } : attends(reads2);
  const isDone = leaving !== void 0;
  const t = age + id * 13;
  const isUp2 = reads2 === void 0 && (t % 26 >= 19 || Math.floor(t / 2) % 2 === 0);
  const holds2 = reads2 !== void 0 && isHolding(reads2);
  coarseLaptop(frame2, holds2 ? "#3a4742" : PAPER, reads2?.how === "face" ? (x, y, w, h) => coarseFace(x, y, w, h, reads2) : void 0);
  if (isDone && leaving >= SPARKS[0] && leaving < SPARKS[1] - 1) {
    const u = (leaving - SPARKS[0]) / (SPARKS[1] - 1 - SPARKS[0]);
    const spread = 1 - (1 - u) ** 2;
    [[-1, -4, 20, 12], [7, 7, 6, 1], [13, 17, 20, 12]].forEach(([x, x2, y, y2]) => r(1 + 2 * Math.round((x + (x2 - x) * spread - 1) / 2), toStep4(y + (y2 - y) * spread), 2, STEP, GOLD));
  }
  paint.drop = under - toStep4(jumpAt(leaving ?? 0, 2 * STEP).up);
  const top = MINI_TOP + (isNodding2 ? STEP : 0);
  coarseMini(top, color, on, isDone, stride);
  const { length } = paint.parts;
  if (!isDone) coarseHand(isUp2 ? 1 : 0);
  Object.assign(clicked, { arm: isDone ? [] : [length], sew: void 0, face: void 0 });
  if (holds2) coarsePage(reads2);
  if (clicked.mini?.(id) === true) return;
  coarseEyes(top, isDone ? "happy" : isBlinking && !isNodding2 ? "shut" : "open", ey < 0 && under === 0 ? 1 : 0);
};
var helperAt = (left, his2, helper, known2, tiny) => {
  paint.origin = paint.isCoarse ? his2 + 4 * Math.round((left + INSET - his2) / 4) - 1 : left + INSET;
  if (paint.isCoarse) return coarseHelper(helper, known2);
  const { color, worn: on } = known2;
  const { id, age, cut, drop: down = 0, stride = 0, isBlinking, reads: reads2 } = helper;
  const leaving = cut === void 0 && reads2 === void 0 ? helper.leaving : void 0;
  const { ey, isNodding: isNodding2 } = reads2 === void 0 ? { ey: 0, isNodding: false } : attends(reads2);
  const holds2 = reads2 !== void 0 && isHolding(reads2);
  paint.drop = down;
  const sitting = () => tiny.forEach((one2) => tinyAt(one2, hatOf3(one2.id)));
  const character = () => {
    paint.drop = 0;
    within(-INSET, 0, HELPER_WIDTH - INSET, HEIGHT, () => on?.character?.(0, HEIGHT, helper.acts));
  };
  if (isCut(helper)) {
    gaveOut(helper.leaving ?? 0, cut === "failed", color, isBlinking === true, on);
    character();
    return sitting();
  }
  if (on?.character !== void 0) {
    r(17, 32, 16, 13, color);
    littleScreen(18, 33, id % 3, age + id * 13);
    sitting();
    if (reads2?.how === "face") hisFace(18, 33, reads2);
    r(14, 45, 20, 2, PALE);
    r(14, 47, 20, 1, GRAY);
    return character();
  }
  const t = age + id * 13;
  const isDone = leaving !== void 0;
  const isDown = !isDone && reads2 === void 0 && t % 26 < 19 && Math.floor(t / 2) % 2 === 1;
  const { up, squash: squash2 } = jumpAt(leaving ?? 0, 4);
  const give = Math.round(squash2);
  const top = 37 + (isDown || isNodding2 ? 1 : 0) + give;
  r(17, 32, 16, 13, on === void 0 ? GRAY : color);
  littleScreen(18, 33, id % 3, t);
  sitting();
  if (reads2?.how === "face") hisFace(18, 33, reads2);
  if (holds2) heldPage(reads2);
  r(14, 45, 20, 2, PALE);
  r(14, 47, 20, 1, GRAY);
  if (isDone && leaving >= SPARKS[0] && leaving < SPARKS[1] - 1) {
    const u = (leaving - SPARKS[0]) / (SPARKS[1] - 1 - SPARKS[0]);
    const spread = 1 - (1 - u) ** 2;
    const size = u > 0.6 ? 0.5 : 1;
    [[-6, -4], [0, -7], [6, -4]].forEach(([dx, dy]) => put(7 + Math.round(dx * spread * 2) / 2, 30 + Math.round(dy * spread * 2) / 2, size, size, GOLD));
  }
  paint.drop = down - up;
  miniLegs(0, stride);
  const pieces = (draw) => {
    const { length } = paint.parts;
    draw();
    return paint.parts.slice(length).map((_, i) => length + i);
  };
  const [leftAt, rightAt] = [top + (isDone ? 2 : 4), top + (isDone || holds2 ? 2 : 4)];
  r(0, leftAt, 2, 2, CLAY);
  on?.arm(0, leftAt, false);
  const arm = pieces(() => {
    r(12, rightAt, 2, 2, CLAY);
    on?.arm(13, rightAt, true);
  });
  on?.side(0, leftAt + 2, top + 5, false);
  on?.side(13, rightAt + 2, top + 5, true);
  r(1, top, 12, 46 - top, CLAY);
  if (on === void 0) ownHat(1, top, color);
  else on.body(1, top, 46);
  const grip = Math.round(isDown ? 43 : holds2 ? holdsAt(reads2) : 41);
  const hold = pieces(() => {
    if (isDone) return;
    r(13, grip, 2, 2, HAND);
    on?.arm(13, grip, true);
  });
  Object.assign(clicked, { arm: [...arm, ...hold], sew: (by) => on?.side(13, rightAt + 2 - by, top + 5, true), face: on?.face });
  if (clicked.mini?.(id) === true) return;
  on?.face(4, top + 2 + (isDone || isNodding2 ? 0 : ey));
  miniEyes().forEach((q) => {
    if (isDone) {
      r(q - 1, top + 3, 1, 1, INK);
      r(q, top + 2, 1, 1, INK);
      r(q + 1, top + 3, 1, 1, INK);
    } else if (isBlinking === true || isNodding2) r(q - 1, top + 3, 2, 1, INK);
    else r(q, top + 2 + ey, 1, 2, INK);
  });
};
var isSitting = (scene) => scene === "think" || scene === "pause" || scene === "lost" || scene === "shielded";
var isAtComputer = (scene) => isSitting(scene) || scene === "nap" || isScreenAct(scene);
var isScreenAct = (scene) => Object.hasOwn(SCREENS, scene);
var everyAgent = ({ helpers, tiny = [] }) => {
  const others = tiny.filter((one2) => !helpers.some(({ id }) => id === one2.id));
  return [...helpers.flatMap((helper) => [helper, ...others.filter(({ of: of2 }) => of2 === helper.id)]), ...others.filter(({ of: of2 }) => !helpers.some(({ id }) => id === of2))];
};
var ALONE = { helpers: [], room: 0 };
var INSTEAD_AT = 12;
var WAKES_AT = 9;
var NODS_OFF = 2;
var letGoAsleep = (t, aloft) => Math.max(0, Math.min(1, (t - NODS_OFF) / FALLS, aloft));
var foldedAway = (scene, t, { arriving, phone: rings2, press: press2, planes = [], leaving = 0, cap: cap2 = 0 }, isOnRight) => {
  if (planes.length > 0 && !isOnRight) return Math.max(...planes.map((one2) => during(one2.t, 0, 9, 1.2)));
  if (arriving !== void 0 && arriving.up === void 0) return 1;
  if (rings2 !== void 0) return during(rings2.t, 0, PHONE_LASTS, 2) * (1 - rings2.gone);
  if (scene === "compact") return ease(press2?.up ?? 1, 0, 0.3);
  return scene === "nap" || scene === "flop" || scene === "spent" || scene === "sleep" && cap2 > 0 ? ease(t, 2, 5) * (1 - leaving) : 0;
};
var frame = (scene, t, seat, shown, crew = ALONE, down = 0, idle, isBlinking = false, between2 = {}) => {
  paint.isBlinking = isBlinking;
  paint.parts = [];
  const { helpers, room, isOnRight = false } = crew;
  const instead = paint.isCoarse ? void 0 : hisCharacterOf(between2.outfit);
  const computer2 = instead === void 0 ? seat : 0;
  const { cover, aloft = 1, isResting = false, leaving = 0, off = 0, cap: cap2 = 1, cocoa = 1, show: show2, planes = [], rung, guests = [{}, {}] } = between2;
  const his2 = isOnRight ? 0 : room * HELPER_WIDTH;
  paint.toMinis = isOnRight ? 3 : -3;
  const isBeside = ({ place: place2, isHidden }) => place2 <= room - 1 && isHidden !== true;
  helpers.filter(isBeside).forEach((helper) => helperAt(isOnRight ? WIDTH + helper.place * HELPER_WIDTH : his2 - (helper.place + 1) * HELPER_WIDTH, his2, helper, knownBy(crew, helper.id), (crew.tiny ?? []).filter(({ of: of2 }) => of2 === helper.id)));
  paint.origin = his2 + LEFT;
  if (between2.trying !== void 0) beside2(between2.trying);
  paint.drop = wholeRows(down);
  dress(between2.outfit, between2.cap);
  const note2 = paint.isCoarse && between2.note !== void 0 ? { ...between2.note, on: between2.note.on * (1 - foldedAway(scene, t, between2, isOnRight)) } : between2.note;
  const [notes, noteAt] = [attendsTo(note2, !isAtComputer(scene) ? 4 : computerAt(computer2).front < 16 ? 5 : 7), isAtComputer(scene) ? 10 : 8];
  if (note2 !== void 0 && instead === void 0) stick(note2, noteAt);
  const resting2 = (x, y, w, h, what) => what === void 0 ? blank(x, y, w, h, t) : what.act === "shield" ? shield(x, y, w, h, scene === "shielded" ? t : SHIELD_IS_UP, leaving, () => resting2(x, y, w, h, what.before)) : what.act === "zeds" ? zeds(x, y, w, h, what.t) : what.act === "plan" ? blueprint(x, y, w, h, what.t) : what.act === "lock" ? padlock(x, y, w, h, what.t) : SCREENS[what.act](x, y, w, h, restOf2(what), crew, t, what.way, what.red);
  const leftOnScreen = (left) => (x, y, w, h) => left === void 0 || left.act === "zeds" || left.act === "plan" || left.act === "lock" || left.act === "shield" ? resting2(x, y, w, h, left) : SCREENS[left.act](x, y, w, h, left.t, crew, void 0, left.way, left.red);
  const covering = (now) => (x, y, w, h) => {
    if (cover === void 0) now(x, y, w, h);
    else {
      const edge2 = paint.isCoarse ? rowEdge(y, h, cover.by) : y + Math.round(h * cover.by);
      within(x, edge2, x + w, y + h, () => resting2(x, y, w, h, cover.from));
      within(x, y, x + w, edge2, () => now(x, y, w, h));
    }
    if (show2 !== void 0 && staged?.screen !== void 0) {
      const by = show2.isOver === true ? 1 - show2.over : show2.over;
      const edge2 = paint.isCoarse ? rowEdge(y, h, by) : y + Math.round(h * by);
      within(x, show2.isOver === true ? edge2 : y, x + w, show2.isOver === true ? y + h : edge2, staged.screen);
    }
    if (off > 0) goesOff(x, y, w, h, off);
  };
  const hisBeat = show2?.keys ?? between2.beat;
  const staged = show2 && stage(show2, computerAt(computer2).place, computer2 === HOPPER && isFromRight(hisBeat ?? 0), (id) => knownBy(crew, id));
  const attending = ({ ex, ey, isAside: aside, look, lift: lift2, low }) => ({ ex, ey, aside, look, lift: lift2, low, hands: show2?.keys === void 0 ? "still" : "type" });
  const isCalled = helpers.some((helper) => isCut(helper) && isBeside(helper) && isIn(helper.leaving ?? 0, ...NOTICED));
  const { place, desk } = computerAt(computer2);
  const sits = (pose) => {
    if (between2.mouse === void 0) return computerAt(computer2).draw(pose);
    const { screen, low = [0, 0] } = pose;
    atMouse(between2.mouse, { computer: computer2, glass: place.glass, behind: () => desk.behind(screen), desk, low, watch: (left, y) => watch(left, y, pose) }, shown === void 0 ? 0 : isScreenAct(scene) ? shown.t : restOf2(shown));
  };
  const moved = (beat) => movedAt({ computer: computer2, mouse: between2.mouse, beat });
  const hangs2 = (beat) => moved(beat) - besideHat(moved(beat), moved(beat) + place.middle - 12, computerAt(computer2).head);
  const thoughtAt = (beat, at2, size) => thought(hangs2(beat), computerAt(computer2).head, at2, size);
  const silly = between2.silly && sillyAt(between2.silly.which, paint.isCoarse);
  const { t: into2 = 0, into: still = 1, up = 1 } = between2.silly ?? {};
  const plays = () => {
    Object.assign(paint, { into: still, around: still * up ** 2 });
    silly?.plays?.(into2);
    Object.assign(paint, { into: 1, around: void 0 });
  };
  const free = (silly?.takesBoth?.(into2) ?? 0) * still;
  const letsGo2 = Math.max(free, staged?.both ?? 0);
  const { lid: hisLid, drops, clock: clockAt } = computerAt(computer2).bed(isFromRight(hisBeat ?? 0));
  const sitsWithout = (draw) => lettingGo(letsGo2, clockAt < 0 ? BESIDE_HIM : drops, draw, hisLid === void 0 ? void 0 : [4, 41]);
  const daft2 = (ex, ey) => {
    const { dip = 0, lean = 0, turned = 0, arms = [0, 0], feet = [0, 0], offKeys = 0, ex: x = ex, ey: y = ey, look = "open" } = silly?.pose(into2) ?? {};
    const back = (from, to) => from + (to - from) * still;
    return { dip: dip * still, lean: lean * still, turned: turned * still, arms: [arms[0] * still, arms[1] * still], feet, offKeys: offKeys * still, ex: back(ex, x), ey: back(ey, y), look: still < 0.5 ? "open" : look };
  };
  paint.lean = 0;
  const isNews = between2.leftOn?.news !== void 0;
  const locked = shown?.act === "lock" ? shown.t : void 0;
  const minds2 = notes !== void 0 ? void 0 : locked !== void 0 && (scene === "lost" || scene === "think") ? atLock(locked) : between2.trying?.minds;
  const minding = minds2 && { aside: false, ex: minds2.ex, ey: minds2.ey, look: minds2.look };
  const heeds = (draw) => {
    if (minds2 === void 0) return draw();
    const { dip, raised } = paint;
    Object.assign(paint, { dip: dip + minds2.dip, raised: [raised[0] + minds2.arms, raised[1] + minds2.arms] });
    draw();
    Object.assign(paint, { dip, raised });
  };
  if (instead !== void 0) {
    const draws = () => within(-LEFT, 0, WIDTH - LEFT, HEIGHT, () => instead.draw(INSTEAD_AT, HEIGHT, between2.acts));
    const up2 = between2.arriving?.up;
    if (up2 !== void 0) standsUp(up2, between2.arriving?.t ?? 0, leftOnScreen, draws);
    else {
      if (isAtComputer(scene) && between2.arriving === void 0) {
        const { desk: desk2 } = computerAt(computer2);
        desk2.behind(
          covering(
            (x, y, w, h) => scene === "nap" ? zeds(x, y, w, h, shown?.act === "zeds" ? shown.t : STILL_PAGE) : !isScreenAct(scene) ? resting2(x, y, w, h, shown) : shown?.act === "plan" ? blueprint(x, y, w, h, shown.t) : SCREENS[scene](x, y, w, h, shown?.t ?? t, crew, void 0, shown?.way, shown?.red)
          )
        );
        desk2.keys();
      }
      draws();
    }
    if (scene === "nap" && between2.clock !== void 0) clock(between2.clock, -12);
    if (scene === "think" || scene === "ponder") thought(0, Math.min(28, HEIGHT - instead.tall), t, aloft);
  } else if (notes !== void 0 && !isAtComputer(scene)) standsWith(notes);
  else if (silly?.plays !== void 0 && scene === "think") {
    standsUp({ down: 0, desk: { computer: computer2, mouse: between2.mouse, beat: hisBeat ?? 0, shown } }, up * STANDS_UP, (left) => covering((x, y, w, h) => resting2(x, y, w, h, left)), void 0, (togo) => {
      if (into2 > 0) plays();
      else stand("open", 3 * togo);
      if (up < 0.5) thought(-besideHat(0, 12, 28), 28, t, aloft * (1 - 2 * up));
    });
  } else if (isSitting(scene)) {
    const beat = hisBeat ?? 0;
    const stares = scene === "shielded" ? facing(t, leaving) : void 0;
    const { dip, lean, turned, arms, offKeys, ex, ey, look } = daft2(0, 0);
    if (silly !== void 0) Object.assign(paint, { dip, lean, turned: Math.round(turned), raised: arms });
    if (stares !== void 0) Object.assign(paint, { lean: stares.lean, shrug: stares.shrug });
    const isPressing = locked !== void 0 && scene === "lost" && isTryingKey(locked);
    sitsWithout(() => heeds(() => sits({
      t,
      beat,
      hands: "still",
      // He sits turned a little toward his screen, so any further and an eye would be off his face.
      ...silly !== void 0 && { ex: Math.min(2, ex), ey, look, low: [14 * offKeys, 14 * offKeys] },
      aside: isCalled,
      isPressing: isPressing || off > 0 && off < 0.4,
      isThinking: scene === "think",
      screen: covering((x, y, w, h) => resting2(x, y, w, h, shown)),
      ...stares && { ex: stares.ex, ey: stares.ey, look: stares.look },
      ...notes && { ex: notes.isSquinting ? 1 : notes.ex, ey: notes.isSquinting ? -2 : notes.ey, look: notes.look, low: [14 * notes.hands, 14 * notes.hands], lift: notes.lift ?? 0 },
      ...minding,
      ...staged && attending(staged)
    })));
    Object.assign(paint, { dip: 0, turned: 0, raised: [0, 0], shrug: 0 });
    if (silly !== void 0) silly.draw(into2, { x: hangs2(beat), y: computerAt(computer2).head, size: aloft, front: computerAt(computer2).front, into: still, plain: t, until: place.glass[0] - 2 });
    else if (scene === "think") thoughtAt(beat, t, aloft);
  } else if (isScreenAct(scene)) {
    const tries = scene === "stuck" ? trying(t, shown?.t ?? t, leaving) : void 0;
    paint.lean += tries?.lean ?? 0;
    paint.shrug = tries?.shrug ?? 0;
    const isTyping = scene === "mouse" && computer2 !== HOPPER && isTypingAt(shown?.way ?? 0, shown?.t ?? 0);
    sitsWithout(() => heeds(() => sits({
      t,
      beat: isTyping ? shown?.t ?? 0 : hisBeat ?? t,
      hands: isResting ? "still" : isTyping ? "type" : handsFor(scene),
      isPressing: off > 0 && off < 0.4,
      ex: tries?.ex,
      look: tries?.look,
      aside: isCalled || scene === "team" && helpers.some(isBeside) && t % 70 > 44,
      screen: covering((x, y, w, h) => shown?.act === "plan" ? blueprint(x, y, w, h, shown.t) : SCREENS[scene](x, y, w, h, shown?.t ?? t, crew, void 0, shown?.way, shown?.red)),
      ...minding,
      ...staged && attending(staged)
    })));
    paint.shrug = 0;
  } else if (scene === "ponder") {
    const looks = t % 60 < 34 ? 2 : -1;
    if (silly?.plays !== void 0) {
      plays();
      const away = Math.min(1, into2 / 3, Math.max(0, silly.lasts - into2) / 3) * still;
      if (away < 1) thought(-besideHat(0, 12, 28), 28, t, aloft * (1 - away));
    } else if (silly === void 0) {
      him(between2.phone !== void 0 ? looksAt(between2.phone.t) : minds2 === void 0 ? { ex: looks, ey: -1 } : { ex: minds2.ex, ey: minds2.ey, look: minds2.look, squash: minds2.dip, left: minds2.arms, right: minds2.arms });
      thought(-besideHat(0, 12, 28), 28, t, aloft);
    } else {
      const { dip, lean, turned, arms, feet, ex, ey, look } = daft2(looks, -1);
      const pose = { squash: dip, lean, left: arms[0], right: arms[1], ex, ey, look, feet: [feet[0], feet[1], feet[0], feet[1]] };
      lettingGo(free, BESIDE_HIM, () => Math.round(turned) === 0 ? him(pose) : turning(turned, pose));
      silly.draw(into2, { x: -besideHat(0, 12, 28), y: 28, size: aloft, front: 16, into: still, plain: t });
    }
  } else if (scene === "done") {
    ;
    (CHEER.turns[between2.cheer ?? 0]?.draw ?? smiles)(t);
  } else if (scene === "sleep") {
    const breath = t % 30 < 15 ? 0 : 1;
    lettingGo(letGoAsleep(t, aloft), BESIDE_HIM, () => {
      legs(12, 44);
      stub(8, 36);
      stub(35, 36, true);
      body(12, 28 + breath, 16 - breath);
      eyes(isNews ? 19 : 16, 32 + breath, isNews || (rung ?? 0) > WAKES_AT ? "open" : "shut", 14);
      nightcap(28 + breath, between2.cap ?? 0);
    });
    [0, 20, 40].forEach((offset) => {
      const u = (t + offset) % 60;
      const rows = u < 18 ? 3 : 4;
      if (u < 46 && u <= t) letterZ(42 + u * 0.46, 20 - u * 0.42, u >= 18, rows - Math.min(46 - u, Math.ceil(rows * aloft)), u);
    });
  } else if (scene === "spent") goodnight(t, cap2, cocoa, leaving, (rung ?? 0) > WAKES_AT);
  else if (scene === "nap") {
    const page3 = shown?.act === "zeds" ? shown.t : STILL_PAGE;
    const { bed, desk: desk2, place: place2 } = computerAt(computer2);
    napping(bed(isFromRight(hisBeat ?? 0)), desk2, place2.glass[0], covering((x, y, w, h) => zeds(x, y, w, h, page3)), { t, rung, leaving }, between2.clock);
  } else if (scene === "flop") flopped({ t, rung, leaving });
  else if (scene === "bar") atTheBar({ t, rung, leaving }, guests, between2.clock);
  else if (between2.arriving?.up !== void 0) {
    standsUp(between2.arriving.up, between2.arriving.t, leftOnScreen);
  } else if (between2.arriving !== void 0) arrive(between2.arriving.which, between2.arriving.t);
  else if (scene === "compact") compacting(between2.press ?? { n: Math.floor(t / ROUND2), p: t % ROUND2, up: 1, sat: 1 }, batchLine, isCalled);
  else {
    const passing = idle === void 0 ? void 0 : IDLES[idle.which];
    const { over, how } = between2.leftOn ?? {};
    const isGlad = over !== void 0 && over > 5 && how === "completed";
    if (passing === void 0 || idle === void 0) stand(isGlad ? "happy" : "open", isCalled ? paint.toMinis : isGlad ? 1 : over !== void 0 || isNews ? 3 : 0);
    else {
      paint.into = idle.into ?? 1;
      passing.draw(idle.t, Math.min(idle.free ?? 0, his2));
      paint.into = 1;
    }
  }
  paint.lean = 0;
  if (staged?.thought !== void 0 && instead === void 0) thoughtAt(hisBeat ?? 0, staged.thought.t, staged.thought.size);
  sew();
  if (note2 !== void 0 && instead === void 0) holdNote(note2, noteAt);
  if (between2.leftOn !== void 0) leftOn(between2.leftOn);
  if (between2.phone !== void 0) phone(between2.phone.t, between2.phone.gone);
  if (between2.clock !== void 0 && (scene === "flop" || scene === "spent" || scene === "sleep" || scene === "bar" && instead !== void 0)) clock(between2.clock);
  if (instead === void 0) staged?.front?.();
  if (planes.length > 0) {
    paint.origin = paint.drop = 0;
    within(0, 0, room * HELPER_WIDTH + WIDTH, HEIGHT, () => planes.forEach((plane2) => flying(plane2, plane2.place ?? helpers.find(({ id }) => id === plane2.to)?.place ?? 0, room, isOnRight)));
  }
  if (paint.isCoarse && between2.arriving === void 0) paint.parts = makingWay(paint.parts);
  return paint.parts;
};

// ../busy-clawd/hooks/trying.ts
var FRAME2 = 1 / 3;
var isOn = (live, id) => isTrying(id, live.chosen, live.isInTerminal);
var [RISES, SINKS2, FALLS3, RESTS3] = [13, 10, 14, 9];
var [LANDS5, GIVES4, FLAT] = [[7.5, 10.5], [9, 14], 2.5];
var pressed = (high) => Math.min(high, Math.max(FLAT, high * 0.55));
var wants = (live) => isOn(live, "pile") ? (live.doing.pile ?? 0) * PAGE : 0;
var THROUGH_IT = ["stroll", "moonwalk", "trip"];
var isInWay = (live, { id }) => THROUGH_IT.includes(id) && (live.trials.pile.high > 0 || wants(live) > 0);
var isSitting2 = ({ scene, swap, press: press2 }) => scene === "compact" && swap === void 0 && press2 !== void 0 && press2.up === 1 && press2.isLeaving !== true;
var isPlaceTaken = ({ scene, computer: computer2, mouse: mouse2, phone: phone2 }) => scene === "bar" || scene === "nap" && computerAt(computer2).bed(false).clock < 0 || phone2 !== void 0 && phone2.t > 0 || mouse2 !== void 0 && seatOf(scene, 0) !== -1 && isOnLeft(mouse2, computer2);
var movePile = (live, isStill, walksThrough) => {
  const { pile } = live.trials;
  const high = wants(live);
  if (pile.high === 0 && high === 0) return;
  if (high < pile.told) pile.isLess = true;
  pile.told = high;
  const isAway2 = isPlaceTaken(live);
  if (isStill) return void Object.assign(pile, { high, risen: isAway2 ? 0 : RISES, ducked: 0, isLess: false, falls: void 0, rests: 0, from: void 0, give: 0 });
  pile.give = 0;
  if (live.trials.minds?.what === "page") return;
  if (isSitting2(live) && pile.risen === RISES) {
    const p = live.press?.p ?? 0;
    if (p < LANDS5[0]) pile.from = pile.high;
    else if (pile.from !== void 0) pile.high = pile.from + (pressed(pile.from) - pile.from) * ease(p, ...LANDS5);
    if (p > GIVES4[0] && p < GIVES4[1]) pile.give = Math.sin((p - GIVES4[0]) / (GIVES4[1] - GIVES4[0]) * Math.PI);
    return;
  }
  delete pile.from;
  if (pile.isLess || isAway2) {
    if (pile.risen > 0) pile.ducked += 1;
    if (pile.ducked < SINKS2 && pile.risen > 0) return;
    Object.assign(pile, { high, risen: 0, ducked: 0, isLess: false });
    delete pile.falls;
  } else if (pile.risen < RISES) pile.risen += 1;
  else if (pile.falls !== void 0) {
    pile.falls += 1 / FALLS3;
    if (pile.falls < 1) return;
    pile.high = Math.min(high, pile.high + PAGE);
    pile.rests = RESTS3;
    delete pile.falls;
  } else if (pile.rests > 0) pile.rests -= 1;
  else if (pile.high < high && !walksThrough && live.arriving === void 0 && live.scene !== "compact") pile.falls = 0;
};
var pileOf = ({ trials: { pile } }) => {
  const { high, risen, ducked, give, falls } = pile;
  if (high === 0 && falls === void 0 || risen === 0) return void 0;
  const [up, down] = [risen / RISES - 1, ducked / SINKS2];
  return { high: high - give, drop: (high + 2) * (ducked > 0 ? down * down : -(2.4 * up ** 3 + 1.4 * up ** 2)), give: give / 2, falls };
};
var [LATE, STILL] = [90, 60];
var STANDS2 = 6;
var LASTS2 = { mishap: WINCES, page: SLIPS2 };
var MINUTE = 1800;
var countsOf = ({ written = 0, mishaps = 0 }) => ({ mishap: mishaps, page: written });
var hearTrials = (live) => {
  const { trials, doing } = live;
  const counts2 = countsOf(doing);
  for (const what of Object.keys(counts2)) {
    if (counts2[what] <= trials.seen[what] || !isOn(live, what)) continue;
    if (what === "mishap") trials.failed = 0;
    if (what !== "mishap" || trials.calm >= MINUTE) trials.due[what] ??= 0;
  }
  trials.seen = counts2;
  if (doing.isPlanning !== true) trials.plan = 0;
};
var REDDENS = 6;
var STILL_RED = { rounds: [0], by: 1 };
var redden = (live, isStill) => {
  const { trials, shown, scene } = live;
  const red = shown?.red;
  if (red !== void 0 && red.by < 1 && shown !== void 0 && shown.t >= printedAt(red.rounds.at(-1) ?? 0)) red.by = Math.min(1, red.by + 1 / REDDENS);
  if (isStill && scene === "command") delete shown?.red;
  if (trials.failed === void 0) return;
  trials.failed += 1;
  if (trials.failed > LATE) return void delete trials.failed;
  if (shown?.act !== "command" || isStill && scene === "command") return;
  const round = roundAt(shown.t, scene !== "command" || live.finishing !== void 0 || live.isResting === true);
  shown.red = { rounds: [...(red?.rounds ?? []).filter((one2) => one2 !== round).slice(-1), round], by: 0 };
  delete trials.failed;
};
var hasSeen = ({ trials, shown }) => shown?.act === "plan" || trials.failed === void 0 && (shown?.red === void 0 || shown.red.by > 0);
var isFree2 = (live) => {
  const { scene, swap, arriving, show: show2, stop, isLookingUp: isLookingUp2, isChanging, phone: phone2 } = live;
  return (scene === "ponder" || scene === "think" || isScreenAct(scene)) && swap === void 0 && arriving === void 0 && show2 === void 0 && stop === void 0 && isLookingUp2 !== true && isChanging !== true && phone2 === void 0 && !isAtNote(live);
};
var notice = (live, isStill) => {
  const { trials } = live;
  const { due, minds: minds2, pile } = trials;
  if (minds2 !== void 0) {
    minds2.t += FRAME2;
    if (minds2.t < (isStill ? STILL * FRAME2 : LASTS2[minds2.what])) return;
    if (minds2.onto !== void 0 && !isFull(minds2.onto)) pile.high += PAGE;
    return void delete trials.minds;
  }
  for (const what2 of isAtNote(live) ? [] : Object.keys(due)) {
    due[what2] = (due[what2] ?? 0) + 1;
    if ((due[what2] ?? 0) > LATE || !isOn(live, what2) || isStill && what2 === "mishap") delete due[what2];
  }
  const what = due.mishap !== void 0 ? "mishap" : due.page !== void 0 ? "page" : void 0;
  if (what === void 0 || !isFree2(live) || what === "mishap" && !hasSeen(live)) return;
  if (what === "page" && pile.high > 0 && pile.risen < RISES && !isPlaceTaken(live)) return;
  if (live.silly !== void 0) return void (live.silly.away ??= 0);
  const isOnto = what === "page" && pile.high > 0 && pile.risen === RISES;
  trials.minds = { what, t: 0, ...isOnto && { onto: pile.high } };
  if (what === "mishap") trials.calm = 0;
  delete due[what];
};
var isNoticing = ({ trials }) => trials.minds !== void 0;
var isTaken2 = (live) => isNoticing(live) || isAtLock(live) && isLockMoving(live.shown?.t ?? 0);
var stillPage = (act) => act === "lock" ? STILL_LOCK : act === "plan" ? STILL_PLAN : 18;
var locks = (live, show2) => {
  if (live.shown?.act !== "lock" || live.shown.t >= OPENS3) show2(live, { act: "lock", t: 0 });
  else live.shown.t = Math.min(live.shown.t, AGAIN3);
};
var AGAIN3 = 8;
var isAtLock = ({ scene, shown }) => shown?.act === "lock" && (scene === "lost" || scene === "think" || scene === "pause");
var keepsLock = (live) => isAtLock(live) && (live.doing.isLocked === true || (live.shown?.t ?? 0) < OPENS3 + STAYS_OPEN);
var isOpening = (live) => isAtLock(live) && live.shown !== void 0 && live.shown.t >= OPENS3 && isLockMoving(live.shown.t);
var PLANS = ["read", "code", "think", "pause"];
var isPlanning = (live) => live.doing.isPlanning === true && isOn(live, "plan") && PLANS.includes(live.scene) && live.mouse === void 0;
var pageFor = (live) => isPlanning(live) ? { act: "plan", t: live.trials.plan } : isScreenAct(live.scene) ? { act: live.scene, t: 0 } : void 0;
var movePlan = ({ doing, trials, shown, scene, swap, finishing, stop }) => {
  if (shown?.act !== "plan" || doing.isPlanning !== true) return;
  if (scene === "think" && swap === void 0 && finishing === void 0 && stop === void 0) shown.t += FRAME2;
  trials.plan = shown.t;
};
var moveLock = (live, isStill) => {
  const { doing, shown, swap } = live;
  if (shown?.act !== "lock" || swap !== void 0) return;
  if (!isAtLock(live)) return void delete live.shown;
  if (doing.isLocked !== true && shown.t < OPENS3) shown.t = isStill ? OPENS3 + STAYS_OPEN : OPENS3;
  else if (isLockMoving(shown.t)) shown.t += FRAME2;
};
var untried = () => ({ pile: { high: 0, told: 0, risen: RISES, ducked: 0, isLess: false, rests: 0, give: 0 }, seen: { mishap: 0, page: 0 }, due: {}, calm: MINUTE, plan: 0 });
var beginTrials = (live) => {
  const { trials, doing, arriving } = live;
  const high = arriving === void 0 ? wants(live) : 0;
  Object.assign(trials.pile, { high, told: high, risen: isPlaceTaken(live) ? 0 : RISES });
  trials.seen = countsOf(doing);
};
var tryOn = (live, isStill, walksThrough) => {
  live.trials.calm += 1;
  redden(live, isStill);
  moveLock(live, isStill);
  movePlan(live);
  notice(live, isStill);
  movePile(live, isStill, walksThrough);
};
var isTryingOn = ({ trials: { pile, minds: minds2 }, shown }) => minds2 !== void 0 || shown?.act === "lock" && isLockMoving(shown.t) || shown?.red !== void 0 && shown.red.by > 0 && shown.red.by < 1 || pile.falls !== void 0 || pile.ducked > 0 || pile.risen > 0 && pile.risen < RISES || pile.from !== void 0;
var tryingOf = (live, isStill = false) => {
  const pile = pileOf(live);
  const { minds: minds2 } = live.trials;
  if (minds2 === void 0 || isStill && minds2.what === "mishap") return pile && { pile };
  if (minds2.what === "mishap") return { pile, minds: winces(minds2.t) };
  const page3 = { t: isStill ? STANDS2 : minds2.t, onto: minds2.onto };
  return { pile, page: page3, minds: isStill ? void 0 : nods(minds2.t) };
};

// ../busy-clawd/hooks/motion.ts
var FRAME_MS = 33;
var FRAMES_PER_TICK = 3;
var LEAST_THINKING = 8;
var LEAST_WORKING = tenthsOf("screen", {});
var LEAST_DONE = 12;
var DONE_FOR = 28;
var LINGER = 10;
var FIRST_SILLY = 40;
var SILLY_GAP = 200;
var GETS_UP_FOR = Math.ceil(STANDS_UP / FRAMES_PER_TICK);
var REMEMBERS = 12;
var RISE = 13;
var DUCK = 8;
var WALK = 21;
var FINISH = 15;
var PUT_AWAY = 12;
var ALOFT = 6;
var COVER = 6;
var HELPER_HEIGHT = 16;
var DRESSED_HEIGHT = 28;
var APART2 = 4;
var TINY_RISE = 10;
var SLOWLY = 0.55;
var STAGGER = 2;
var GETS_THROUGH = 24;
var GOES_OFF = 15;
var DON = 18;
var DOFF = 14;
var CLOCK_UP = 15;
var CLOCK_GOES = 1.5;
var LEFT_ON_HEIGHT = { command: 26, watch: 32 };
var LEAVES_ON = 7;
var IS_NEWS = 100;
var COMES_UP = 26;
var SINKS3 = 30;
var SINKS_FAST = 16;
var SITS_DOWN = 9;
var FROM_DESK = 39;
var HURRIES = 1.5;
var WINDING_DOWN = LINGER + Math.round((DUCK + RISE) / FRAMES_PER_TICK) + DONE_FOR;
var BLINK = 2;
var BLINK_GAP = [30, 70];
var DOUBLE_GAP = 2;
var DOUBLES = 0.2;
var gap = () => BLINK_GAP[0] + Math.floor(Math.random() * (BLINK_GAP[1] - BLINK_GAP[0] + 1));
var lids = () => ({ shut: 0, next: gap(), isSecond: false });
var blink = (eyes2) => {
  if (eyes2.shut > 0) {
    eyes2.shut -= 1;
    return;
  }
  eyes2.next -= 1;
  if (eyes2.next > 0) return;
  const isDouble = !eyes2.isSecond && Math.random() < DOUBLES;
  Object.assign(eyes2, { shut: BLINK, next: isDouble ? DOUBLE_GAP : gap(), isSecond: isDouble });
};
var LOOKS3 = 5;
var nextLook = (stays, leaves = [], had) => {
  const many = Array.from({ length: LOOKS3 }, (_, look) => [...stays, ...stays, ...leaves].filter((one2) => one2 === look).length);
  const fewest = Math.min(...many);
  return had !== void 0 && many[had] === fewest ? had : many.indexOf(fewest);
};
var framesOf = (character, is, least) => Math.max(least, Math.ceil((character?.lasts(is) ?? 0) * FRAMES_PER_TICK));
var comesIn = (wears) => framesOf(characterOf(wears), "arrives", RISE);
var goesIn = (wears) => framesOf(characterOf(wears), "leaves", DUCK);
var isUp = ({ risen, wears }) => risen >= comesIn(wears);
var newMini = ({ doing, helpers, tiny, wants: wants2 }, id) => {
  const place = helpers.length;
  const look = doing.looks?.find((one2) => one2.id === id)?.look ?? nextLook(helpers.filter(({ leaving }) => leaving === void 0).map(({ look: look2 }) => look2), helpers.filter(({ leaving }) => leaving !== void 0).map(({ look: look2 }) => look2));
  return { id, age: tiny.find((one2) => one2.id === id)?.age ?? 0, place, from: place, to: place, risen: 0, walked: WALK, ducked: 0, isHidden: true, lids: lids(), look, wears: wants2.minis[look] ?? NOTHING };
};
var newSmall = ({ id, of: of2 }) => ({ id, of: of2, age: 0, risen: 0, ducked: 0, drop: TINY_HEIGHT, lids: lids() });
var insteadOf = ({ outfit, isInTerminal }) => isInTerminal === true ? void 0 : hisCharacterOf(outfit);
var popUp4 = (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
var duck = (p) => p * p;
var downAt2 = (frames) => frames < DUCK ? duck(frames / DUCK) : 1 - popUp4((frames - DUCK) / RISE);
var stroll = (p) => (1 - Math.cos(p * Math.PI)) / 2;
var cheersFor = (live) => insteadOf(live)?.lasts("finish") ?? CHEER.turns[live.cheer ?? -1]?.lasts ?? 0;
var leastFor = (scene) => {
  if (scene === "think" || scene === "ponder") return LEAST_THINKING;
  if (scene === "done") return LEAST_DONE;
  return isScreenAct(scene) ? LEAST_WORKING : 0;
};
var hasThought = (scene) => scene === "think" || scene === "ponder";
var hasAloft = (scene) => hasThought(scene) || scene === "sleep";
var fullAloft = (scene) => hasAloft(scene) ? ALOFT : 0;
var seatOf = (scene, computer2) => isAtComputer(scene) ? computer2 : -1;
var sceneOf = ({ act, spent }) => {
  if (act !== "spent" || spent === void 0) return act;
  if (spent.how === "slump") return spent.isAtDesk ? "nap" : "flop";
  return spent.how === "bar" ? "bar" : "spent";
};
var isSpent = (scene) => scene === "spent" || scene === "nap" || scene === "flop" || scene === "bar";
var isOutOfUsage = ({ scene, cap: cap2 }) => isSpent(scene) || scene === "sleep" && cap2 > 0;
var isNapping = ({ scene }) => scene === "nap" || scene === "flop";
var isAtPost = (live) => (live.post.waiting.length > 0 || live.show !== void 0 || live.planes.length > 0) && !isAtNote(live);
var nextMouse = (live) => {
  const { wanted, doing, computer: computer2, mouse: mouse2 } = live;
  if (isAtPost(live)) return void 0;
  if (wanted === "mouse") return seatFor(doing.mouse);
  return isSitting(wanted) && doing.task === "mouse" && doing.computer === computer2 ? mouse2 : void 0;
};
var isSameSeat = (live) => seatOf(live.scene, live.computer) === seatOf(live.wanted, live.doing.computer) && live.mouse === nextMouse(live);
var STRETCHES = IDLES.findIndex(({ name }) => name === "Stretches");
var isDressing = (live) => live.isChanging === true && live.wanted === live.scene && isSameSeat(live);
var isAway = ({ idle }) => idle !== void 0 && idle.away === void 0 && (IDLES[idle.which]?.at?.(idle.t, idle.free ?? 0) ?? 0) < -OWN;
var needsTheirPlace = ({ idle }) => {
  const { at: at2, lasts } = IDLES[idle?.which ?? -1] ?? { lasts: 0 };
  if (idle === void 0 || idle.away !== void 0 || at2 === void 0) return false;
  return Array.from({ length: Math.max(0, lasts - idle.t) }, (_, i) => at2(idle.t + i, idle.free ?? 0)).some((dx) => dx < -OWN);
};
var isOnFeet = (live) => seatOf(live.scene, 0) === -1 && (live.swap === void 0 || live.swap >= DUCK || isDressing(live) || isSameSeat(live) && isAway(live));
var isShowing = ({ leftOn: leftOn2, scene, wanted }) => leftOn2 !== void 0 && (leftOn2.news !== void 0 || leftOn2.over !== void 0 && leftOn2.over < showsEnd(leftOn2.how)) && seatOf(scene, 0) === -1 && seatOf(wanted, 0) !== -1;
var isFreeForNote = (live) => {
  const { scene, wanted, idle, silly, show: show2, stop, swap, off, cap: cap2, arriving } = live;
  if (isScreenAct(wanted) || wanted === "compact" || isSpent(wanted)) return false;
  const isCalm = scene === "idle" || scene === "ponder" || scene === "sleep" && cap2 === 0 || scene === "think" || scene === "pause" || scene === "lost" || scene === "done" && !isJumping(live);
  return isCalm && idle === void 0 && silly === void 0 && show2 === void 0 && stop === void 0 && swap === void 0 && off === void 0 && arriving?.up === void 0 && !isTaken2(live);
};
var isAtNote = (live) => live.note?.t !== void 0 && (live.note.t >= TAKES_IT || isFreeForNote(live));
var isReadingNote = (live) => isAtNote(live) && seatOf(live.scene, 0) === -1 && !isAway(live) && (live.wanted === "think" || live.wanted === "pause" || live.wanted === "lost");
var isUpAtOnce = ({ doing, wanted, scene }) => doing.isToldNo === true && wanted === "idle" && !isSpent(scene);
var isAtWork = (scene) => scene === "think" || isScreenAct(scene);
var steadyFor = ({ dials, steady }) => dials.screen === void 0 ? 0 : tenthsOf("screen", dials) - steady;
var leftHere = (live) => {
  const { mouse: mouse2, scene, wanted, since, mailed } = live;
  if (mouse2 !== void 0 && isAtPost(live) || scene === "mouse" && wanted === "mouse" || isUpAtOnce(live)) return 0;
  return Math.max(leastFor(scene) - since - mailed, isAtWork(scene) && isAtWork(wanted) ? steadyFor(live) : 0);
};
var isHeld = (live) => leftHere(live) > 0 || live.isMinding === true || isAtEnd(live) || live.lingered > 0 && live.lingered < LINGER || isShowing(live) || isReadingNote(live) || live.off !== void 0 && !isSpent(live.wanted) || isNoticing(live) && !isSameSeat(live) || isOpening(live);
var isAtTeam = ({ scene, swap, show: show2, arriving }) => scene === "team" && swap === void 0 && show2 === void 0 && arriving === void 0;
var isAtEnd = (live) => isAtTeam(live) && isEnding(live.swarm, live.doing.swarm);
var isThrough = ({ scene, wanted }) => scene === "stuck" && wanted !== "stuck" && (wanted === "think" || isScreenAct(wanted));
var isUnhurried = ({ wanted }) => wanted === "idle" || isSpent(wanted) || wanted === "pause" || wanted === "lost";
var isOffLaptop = (live) => {
  const { press: press2, wanted } = live;
  if (press2 === void 0 || press2.up < 1) return press2 === void 0 || seatOf(wanted, 0) !== -1 || press2.up === 0 && press2.sat === 0;
  return seatOf(wanted, 0) !== -1 && (isUnhurried(live) ? press2.isLast === true && press2.p >= LAST_PRESS : canGetOff(press2.p));
};
var isSeated = ({ scene, swap, finishing, press: press2 }) => scene === "compact" && swap === void 0 && finishing === void 0 && press2 !== void 0 && press2.up === 1 && press2.sat === 1;
var hasMoment = (live) => isSeated(live) && canLookUp(live.press?.p ?? 0);
var isFinished = (live) => {
  if (live.cover !== void 0 || live.idle !== void 0 || live.silly !== void 0 || live.cocoa > 0 || (live.cap > 0 || live.clock > 0) && live.wanted !== "sleep") return false;
  if (live.scene === "nap" || live.scene === "flop" || live.scene === "bar") return live.rung !== void 0 && live.rung >= wakesIn(live) ? true : (live.finishing ?? 0) >= PUT_AWAY;
  if ((live.note?.t ?? 0) >= TAKES_IT && seatOf(live.scene, 0) !== -1) return false;
  if (hasAloft(live.scene)) return live.aloft === 0;
  if (live.scene === "done") return live.since >= cheersFor(live);
  if (live.scene === "shielded") return (live.finishing ?? 0) >= PUT_AWAY;
  return !isScreenAct(live.scene) || live.isResting === true && (live.shown === void 0 || restOf2(live.shown) === live.shown.t || isUpAtOnce(live));
};
var show = (live, shown) => {
  live.cover = { from: live.shown, for: 0 };
  live.steady = 0;
  if (shown === void 0) delete live.shown;
  else live.shown = shown;
};
var wayOf2 = ({ doing }, act) => act === "mouse" ? { way: doing.mouse ?? 0 } : {};
var isOtherWay = (live, act) => act === "mouse" && live.shown?.way !== (live.doing.mouse ?? 0);
var turnTo = (live) => {
  const page3 = pageFor(live);
  if (page3 !== void 0 && (live.shown?.act !== page3.act || isOtherWay(live, page3.act))) show(live, { ...page3, ...wayOf2(live, page3.act) });
};
var recall = (live) => {
  if (keepsLock(live)) return;
  if (isPlanning(live)) return turnTo(live);
  const { task } = live.doing;
  if (live.shown?.act !== (task ?? void 0) || isOtherWay(live, task)) show(live, task === null ? void 0 : { act: task, t: 100, ...wayOf2(live, task) });
  if (live.shown !== void 0) live.shown.t = restOf2(live.shown);
};
var waitForIdle = (live, isFirst, waited = 0) => {
  Object.assign(live, { isFirst, waited, untilIdle: Math.max(0, idlesIn(isFirst, live.dials) - waited) });
};
var isSleepy = ({ since, upSince, dials }) => since - upSince >= tenthsOf("sleep", dials);
var setDials = (live, dials) => {
  const { dials: before, isFirst, waited, since } = live;
  live.dials = dials;
  if (idlesIn(isFirst, dials) !== idlesIn(isFirst, before)) waitForIdle(live, isFirst, waited);
  if (tenthsOf("sleep", dials) !== tenthsOf("sleep", before) && isSleepy(live)) live.upSince = since;
};
var guestsOf = ({ minis: [first, second] }) => [first, second];
var change = (live) => {
  live.guests = guestsOf(live.wants);
  const wasOut = isOutOfUsage(live);
  const isWoken = live.rung !== void 0 && live.wanted === "idle" && live.scene !== "bar";
  const took = live.scene === "compact" ? 0 : Math.round((live.finishing ?? 0) / FRAMES_PER_TICK);
  waitForIdle(live, true, live.scene === "done" ? WINDING_DOWN : took);
  const mouse2 = nextMouse(live);
  live.beat = live.computer === live.doing.computer && live.mouse === mouse2 ? handsRest(live.scene, live.computer, live.beat) ?? 0 : 0;
  live.mouse = mouse2;
  if (live.shown?.act === "shield") live.shown = live.shown.before;
  live.scene = live.wanted;
  live.computer = live.doing.computer;
  live.since = live.scene === "pause" || live.scene === "lost" || live.scene === "idle" ? took : 0;
  live.aloft = live.mailed = live.steady = live.upSince = 0;
  live.untilSilly = Math.max(0, FIRST_SILLY - took);
  delete live.idle;
  delete live.silly;
  delete live.finishing;
  delete live.isResting;
  delete live.cover;
  delete live.off;
  delete live.rung;
  delete live.isAgain;
  if (!wasOut || !isOutOfUsage(live)) live.clock = 0;
  if (isWoken && insteadOf(live) === void 0) live.idle = { which: STRETCHES, t: 0, free: 0 };
  if (live.scene === "nap") show(live, { act: "zeds", t: BEFORE_KEY });
  if (live.scene === "done") live.cheer = live.doing.isQuick === true ? void 0 : pickPlace(CHEER, live.chosen, CHEER.turns[live.cheer ?? -1]?.id);
  if (isScreenAct(live.scene)) turnTo(live);
  if (live.scene === "lost" && live.doing.isLocked === true) locks(live, show);
  else if (live.scene === "lost" && live.shown?.act !== "stuck") show(live, { act: "stuck", t: 0 });
  if (live.scene === "compact") live.press = { n: (live.press?.n ?? -1) + 1, ...live.swap === void 0 ? { p: 0, up: 0, sat: 0 } : { p: FROM_DESK, up: 1, sat: 1 } };
  if (live.scene === "stuck" && live.shown !== void 0) live.shown.t = live.beat;
  if (live.scene === "think" || live.scene === "pause") recall(live);
  if (live.scene === "shielded") {
    if (live.swap !== void 0 || live.shown === void 0) recall(live);
    live.shown = { act: "shield", t: 0, before: live.shown };
    delete live.cover;
  }
  if (live.swap !== void 0 || seatOf(live.scene, 0) === -1) delete live.cover;
};
var getUp = (live) => {
  const { scene, computer: computer2, mouse: mouse2, beat, shown } = live;
  const up = { down: dropOf(live), ...seatOf(scene, 0) !== -1 && { desk: { computer: computer2, mouse: mouse2, beat, shown } } };
  delete live.swap;
  change(live);
  live.arriving = { which: -1, t: 0, held: 0, up };
};
var freeSeat = ({ tiny }, of2) => Array.from({ length: SEATS }, (_, seat) => seat).find((seat) => !tiny.some((one2) => one2.of === of2 && one2.seat === seat));
var lastOf = ({ turns }, many) => turns[(many + turns.length - 1) % turns.length]?.id ?? "";
var begin = (doing, everyone = NOBODY, arrives, most = MOST_HELPERS, chosen = {}, now = doing.spent?.from ?? 0, dials = {}) => {
  const wanted = doing.act === "done" ? "idle" : sceneOf(doing);
  const isArriving = arrives !== void 0 && ARRIVALS[arrives] !== void 0;
  const scene = isArriving ? "idle" : wanted;
  const seen = doing.mail?.at(-1)?.id ?? 0;
  const post = { waiting: [], seen, last: { message: lastOf(MESSAGE, seen), letter: lastOf(LETTER, seen) } };
  const live = { doing, wanted: scene, scene, since: 0, part: 0, beat: 0, aloft: 0, cap: 0, cocoa: 0, now, isTwelve: isTwelve(), clock: 0, lingered: 0, computer: doing.computer, helpers: [], tiny: [], most, chosen, dials, steady: 0, lids: lids(), outfit: everyone.him, guests: guestsOf(everyone), wants: everyone, post, news: doing.news ?? 0, calls: doing.calls ?? 0, pings: doing.pings ?? 0, ...doing.note === true && { note: { on: STICKS, flaps: 0, away: 0 } }, mailed: 0, planes: [], untilSilly: FIRST_SILLY, untilIdle: 0, isFirst: true, waited: 0, upSince: 0, lately: [], trials: untried() };
  change(live);
  live.wanted = wanted;
  if (isArriving) live.arriving = { which: arrives, t: 0, held: 0 };
  delete live.cover;
  beginTrials(live);
  if (live.shown?.act === "lock") live.shown.t = stillPage("lock");
  live.aloft = fullAloft(scene);
  if (doing.spent !== void 0) live.alarm = doing.spent;
  if (scene === "spent") live.cap = live.cocoa = 1;
  if (isSpent(scene)) settle(live);
  if (scene === "shielded") live.since = SHIELD_IS_UP;
  if (live.press !== void 0) live.press.up = live.press.sat = 1;
  const what = leftRunning(doing);
  if (what !== void 0 && isOnFeet(live) && scene !== "bar") live.leftOn = { what, risen: RISE, ducked: 0, age: 0, how: "running" };
  doing.helpers.forEach((id, i) => {
    const mini = newMini(live, id);
    live.helpers.push({ ...mini, ...i < most && { risen: comesIn(mini.wears), isHidden: false } });
  });
  doing.tiny?.forEach((one2) => {
    const seat = freeSeat(live, one2.of);
    const isShown = live.helpers.some(({ id, isHidden }) => id === one2.of && isHidden === false);
    live.tiny.push({ ...newSmall(one2), ...isShown && seat !== void 0 && { seat, risen: TINY_RISE, drop: 0 } });
  });
  return live;
};
var settle = (live) => {
  if (isNapping(live)) live.since = STILL_ASLEEP;
  if (live.scene === "bar") live.since = STILL_BAR;
  if (live.scene === "nap") live.shown = { act: "zeds", t: STILL_PAGE };
  live.clock = hasAlarm(live) ? CLOCK_UP : 0;
};
var hasAlarm = ({ alarm }) => alarm?.until !== void 0;
var setClock = (live, spent) => {
  const { alarm, clock: clock2, now } = live;
  if (live.isAgain === true || JSON.stringify(spent) === JSON.stringify(alarm)) return;
  if (clock2 >= CLOCK_UP && isOutOfUsage(live) && alarm?.until !== void 0 && now >= alarm.until && spent.until !== alarm.until) Object.assign(live, { rung: 0, isAgain: true });
  else live.alarm = spent;
};
var LEFT_ON = ["watch", "command"];
var goingOf = (doing, what) => what === "watch" ? doing.watch : doing.shell;
var leftRunning = (doing) => LEFT_ON.find((what) => goingOf(doing, what) === "running");
var hearLeftOn = (live, was, doing, what) => {
  const { leftOn: leftOn2 } = live;
  const how = goingOf(doing, what);
  if (leftOn2?.what === what && leftOn2.ducked === 0) {
    leftOn2.how = how ?? "stopped";
    if (leftOn2.how === "running") delete leftOn2.over;
    else leftOn2.over ??= 0;
  } else if (goingOf(was, what) === "running" && (how === "completed" || how === "failed") && doing.watch !== "running") live.ended = { what, how, age: 0 };
  if (how === "running" && (what === "watch" || live.ended?.what === what)) delete live.ended;
};
var hear = (live, doing) => {
  const next = sceneOf(doing);
  if (sceneOf(live.doing) !== next) live.wanted = next;
  if (doing.spent !== void 0) setClock(live, doing.spent);
  const was = live.doing;
  live.doing = doing;
  let behind2 = 0;
  live.helpers.forEach((helper) => {
    if (doing.helpers.includes(helper.id)) {
      if (helper.ducked > 0) return;
      delete helper.leaving;
      delete helper.cut;
    } else if (helper.leaving === void 0) {
      const how = doing.cut?.find(({ id }) => id === helper.id)?.how;
      helper.leaving = how === void 0 ? 0 : -STAGGER * behind2++;
      if (how !== void 0) helper.cut = how;
    }
  });
  hearLeftOn(live, was, doing, "command");
  hearLeftOn(live, was, doing, "watch");
  if ((doing.news ?? 0) > live.news && live.leftOn?.what === "watch" && live.leftOn.risen >= RISE && live.leftOn.over === void 0) live.leftOn.news ??= 0;
  live.news = doing.news ?? 0;
  if ((doing.calls ?? 0) > live.calls && live.note !== void 0) Object.assign(live.note, { t: 0, flaps: 0, away: 0 });
  live.calls = doing.calls ?? 0;
  if ((doing.pings ?? 0) > live.pings) live.phone = { t: 0, waits: 0, ducked: 0 };
  live.pings = doing.pings ?? 0;
  hearTrials(live);
  doing.helpers.forEach((id) => {
    if (!live.helpers.some((helper) => helper.id === id)) live.helpers.push(newMini(live, id));
  });
  if (isUpAtOnce(live) && live.swap !== void 0 && live.isChanging !== true) getUp(live);
};
var wake = (live) => {
  live.wanted = live.cap > 0 ? "spent" : "idle";
  change(live);
  waitForIdle(live, false);
};
var passTime = (live, isWatched, room) => {
  if (insteadOf(live) !== void 0) return;
  if (live.idle !== void 0) {
    if (live.idle.away !== void 0) return;
    live.idle.t += 1;
    if (live.idle.t < (IDLES[live.idle.which]?.lasts ?? 0)) return;
    delete live.idle;
    waitForIdle(live, false);
  } else if (live.untilIdle > 0) {
    live.untilIdle -= 1;
    live.waited += 1;
  } else if (isWatched) {
    const { lately: lately2, chosen } = live;
    const can = (one2) => !isInWay(live, one2) && fits(live.isInTerminal)(one2);
    const which = pickPlace(IDLE, chosen, void 0, (one2) => !lately2.includes(IDLES.indexOf(one2)) && can(one2)) ?? pickPlace(IDLE, chosen, IDLES[lately2[0] ?? -1]?.id, can);
    if (which === void 0) return;
    live.idle = { which, t: 0, free: live.helpers.length === 0 ? room * HELPER_WIDTH : 0 };
    live.lately = [which, ...lately2].slice(0, Math.min(REMEMBERS, Math.floor(tickedOf(IDLE, chosen).length / 2)));
  }
};
var isUpFor = ({ scene, isInTerminal }, which) => scene === "think" && sillyAt(which, isInTerminal)?.plays !== void 0;
var beSilly = (live, isWatched) => {
  const { silly, doing, scene, wanted, untilSilly } = live;
  if (silly !== void 0) {
    if (silly.away !== void 0) return;
    silly.t += 1;
    if (silly.t === 1) live.did = silly.which;
    if (silly.t < (sillyAt(silly.which, live.isInTerminal)?.lasts ?? 0)) return;
    if (isUpFor(live, silly.which)) return void (silly.away = 0);
    delete live.silly;
    live.untilSilly = SILLY_GAP;
    return;
  }
  const which = doing.silly ?? -1;
  const one2 = sillyAt(which, live.isInTerminal);
  if (one2 === void 0 || insteadOf(live) !== void 0 || !fits(live.isInTerminal)(one2) || live.dials.silly === "never" || !isSillyTicked(which, live.chosen) || !hasThought(scene) || wanted !== scene || !isSameSeat(live) || one2.isAtDesk === true && scene === "ponder") return;
  if (live.finishing !== void 0 || live.stop !== void 0 || live.show !== void 0 || live.isChanging === true || isNoticing(live)) return;
  if (untilSilly > 0) live.untilSilly -= 1;
  else if (isWatched) live.silly = { which, t: isUpFor(live, which) ? -GETS_UP_FOR : 0 };
};
var isHoldingStill = ({ isLookingUp: isLookingUp2, isChanging }) => isLookingUp2 === true || isChanging === true;
var moveHands = (live, isWorking) => {
  if (isWorking && live.isResting !== true) live.beat += 1;
  const rest = live.finishing === void 0 && live.stop === void 0 && !isHoldingStill(live) ? void 0 : handsRest(live.scene, live.computer, live.beat);
  if (rest === void 0 || live.isResting === true) return;
  live.beat = rest;
  live.isResting = true;
};
var wakesIn = ({ scene }) => scene === "nap" ? WAKES : scene === "flop" ? WAKES_ON_BOX : scene === "bar" ? LEAVES_IN : QUIET + 2;
var looksFor = (live) => isNapping(live) ? LOOKS_AGAIN : live.scene === "bar" ? TOASTED : QUIET + 2;
var isWaking = (live) => {
  if (!isOutOfUsage(live) || live.swap !== void 0 || live.finishing !== void 0) return false;
  if (live.rung !== void 0 && live.wanted === live.scene) live.isAgain = true;
  if (live.isAgain === true) return live.wanted === live.scene || live.wanted === "sleep";
  if (live.wanted !== "idle") return false;
  if (live.rung === void 0) {
    const isDeep = isNapping(live) ? live.since >= LIES : live.scene === "bar" ? live.since >= CLOCK_COMES : true;
    if (live.clock >= CLOCK_UP) live.rung = 0;
    else if (isDeep && live.scene !== "spent" && live.scene !== "sleep") live.rung = live.scene === "bar" ? 0 : QUIET;
  }
  return live.rung !== void 0 && live.rung < wakesIn(live);
};
var moveOn = (live) => {
  if (live.stop !== void 0) return;
  if (isWaking(live)) return;
  if (live.wanted === live.scene && isSameSeat(live)) {
    delete live.finishing;
    if (!isHoldingStill(live)) delete live.isResting;
    if (live.scene === "stuck" && live.shown !== void 0 && live.shown.t >= THROUGH) live.shown.t = live.beat;
    if (live.cover !== void 0 || steadyFor(live) > 0) return;
    if (live.scene === "think") recall(live);
    else if (isScreenAct(live.scene)) turnTo(live);
    return;
  }
  if (isAway(live)) {
    if (!isHeld(live)) live.swap = 0;
    else passTime(live, false, 0);
    return;
  }
  const early = isScreenAct(live.scene) ? FINISH : hasAloft(live.scene) ? ALOFT : 0;
  if (live.finishing === void 0) {
    if (leftHere(live) > early / FRAMES_PER_TICK) return;
    live.finishing = 0;
    if (isThrough(live) && live.shown !== void 0) live.shown.t = THROUGH;
    if (live.idle !== void 0 && live.idle.away === void 0) Object.assign(live.idle, { t: live.idle.t + 1, away: 0 });
    moveHands(live, false);
  }
  if (isHeld(live) || (live.scene === "compact" ? !isOffLaptop(live) : isThrough(live) ? live.finishing < GETS_THROUGH : live.finishing < FINISH && !isFinished(live))) return;
  if (isSameSeat(live)) change(live);
  else if (isUpAtOnce(live)) getUp(live);
  else if (isSpent(live.wanted) && seatOf(live.scene, 0) !== -1 && live.scene !== "nap" && (live.off ?? 0) < GOES_OFF) live.off ??= 0;
  else live.swap = 0;
};
var isExpecting = ({ post, planes, show: show2 }, id) => post.waiting.some(({ mail }) => mail.to === id) || planes.some(({ to, fallen: fallen2 }) => to === id && fallen2 === void 0) || show2?.to === id && show2.isSent !== true && show2.away === void 0;
var isWithMessage = ({ awaits, reads: reads2 }) => awaits === true || reads2 !== void 0;
var tick2 = (live, isWatched = true, room = 0) => {
  live.helpers.forEach((helper) => {
    if ((helper.cut === void 0 || (helper.leaving ?? 0) < 0) && !isWithMessage(helper)) helper.age += 1;
    blink(helper.lids);
    helper.isBlinking = helper.lids.shut > 0;
  });
  live.tiny.forEach((one2) => {
    if (one2.leaving === void 0) one2.age += 1;
    blink(one2.lids);
    one2.isBlinking = one2.lids.shut > 0;
  });
  blink(live.lids);
  if (live.leftOn !== void 0) live.leftOn.age += 1;
  else if (live.ended !== void 0 && ++live.ended.age > IS_NEWS) delete live.ended;
  if (live.swap !== void 0 || live.arriving !== void 0) return;
  if (live.show === void 0) live.since += 1;
  else live.mailed += 1;
  live.steady += 1;
  live.part = 0;
  live.isTicked = true;
  const isWorking = isScreenAct(live.scene);
  if (live.mouse !== void 0) live.beat = -1;
  if (isWorking && live.finishing === void 0 && live.stop === void 0 && live.shown !== void 0) live.shown.t += 1;
  moveHands(live, isWorking && live.show === void 0);
  beSilly(live, isWatched);
  if (live.scene === "done" && live.wanted === "done" && live.since >= Math.max(DONE_FOR, cheersFor(live))) live.wanted = "idle";
  if ((live.scene === "pause" || live.scene === "lost") && live.wanted === live.scene && live.since >= tenthsOf("pause", live.dials)) live.wanted = "idle";
  if (live.scene === "spent" && live.wanted === "spent" && isSleepy(live)) live.wanted = "sleep";
  if (live.scene === "idle" && live.wanted === "idle") {
    passTime(live, isWatched, room);
    if (isSleepy(live) && live.idle === void 0) live.wanted = "sleep";
  }
  const isLingering = live.wanted === "done" && seatOf(live.scene, live.computer) !== -1;
  live.lingered = isLingering ? live.lingered + 1 : 0;
  moveOn(live);
};
var finish = (live) => {
  if (live.idle?.away !== void 0) {
    live.idle.away += 1;
    if (live.idle.away >= PUT_AWAY) {
      delete live.idle;
      waitForIdle(live, false);
    }
  }
  const so = live.finishing ?? live.stop;
  if (live.silly !== void 0 && (so !== void 0 || live.isChanging === true)) live.silly.away ??= 0;
  if (live.silly?.away !== void 0 && ++live.silly.away >= PUT_AWAY) {
    delete live.silly;
    live.untilSilly = SILLY_GAP;
  }
  if (so === void 0) return;
  const left = FINISH - so;
  if (live.finishing === void 0) live.stop = so + 1;
  else live.finishing += 1;
  if (left <= 0 || !isScreenAct(live.scene) || live.shown === void 0) return;
  const togo = restOf2(live.shown) - live.shown.t;
  if (togo > 0) live.shown.t += Math.ceil(togo / left);
};
var passOver = (live) => {
  const isThere2 = hasAloft(live.scene) && !isAtNote(live) && (live.phone === void 0 || live.phone.t >= LANDS4) && live.finishing === void 0 && live.stop === void 0 && (live.swap === void 0 || live.swap > DUCK + RISE - ALOFT);
  live.aloft = Math.max(0, Math.min(ALOFT, live.aloft + (isThere2 ? 1 : -1)));
  if (live.cover !== void 0 && ++live.cover.for >= COVER) delete live.cover;
};
var knockOff = (live, isStill) => {
  if (live.off !== void 0 && isSpent(live.wanted)) live.off = Math.min(GOES_OFF, live.off + 1);
  else if (live.off !== void 0 && --live.off <= 0) delete live.off;
  const isKept = (scene) => live.scene === scene && (live.wanted === scene || live.wanted === "sleep" || live.rung !== void 0 && live.finishing === void 0);
  const towards2 = (at2, isWanted) => isStill ? Number(isWanted) : Math.max(0, Math.min(1, at2 + (isWanted ? 1 / DON : -1 / DOFF)));
  const hasCap = (live.swap === void 0 || isDressing(live)) && (isKept("spent") || live.cap > 0 && isKept("sleep"));
  live.cap = towards2(live.cap, hasCap);
  live.cocoa = towards2(live.cocoa, hasCap && live.cap === 1 && live.isLookingUp !== true && live.scene === "spent" && live.wanted === "spent");
};
var clockComes = ({ scene, cocoa }) => scene === "spent" && cocoa < 1 ? Infinity : scene === "bar" ? CLOCK_COMES - 8 : isSpent(scene) ? CLOCK_COMES : 0;
var keepTime = (live, isStill) => {
  const isOn2 = isOutOfUsage(live) && (live.wanted === live.scene || live.wanted === "sleep" || live.wanted === "idle" && live.finishing === void 0);
  if (isStill) {
    if (live.rung !== void 0 && live.wanted === "idle") live.finishing ??= 0;
    delete live.rung;
    delete live.isAgain;
    if (live.doing.spent !== void 0) live.alarm = live.doing.spent;
    live.clock = isOn2 && hasAlarm(live) ? CLOCK_UP : 0;
    return;
  }
  const isInHisWay = live.scene === "nap" && computerAt(live.computer).bed(false).clock < 0 && (live.rung ?? 0) >= QUIET;
  const isUp2 = isOn2 && !isInHisWay && hasAlarm(live) && (live.clock > 0 || live.since >= clockComes(live));
  if (live.swap === void 0 || isDressing(live)) live.clock = Math.max(0, Math.min(CLOCK_UP, live.clock + (isUp2 ? 1 : -CLOCK_GOES)));
  const isAtKey = live.rung === void 0 || live.rung < CLEARS && live.shown?.act === "zeds" && !isWritten(live.shown.t, computerAt(live.computer).place.glass, live.isInTerminal);
  if (live.scene === "nap" && live.swap === void 0 && live.finishing === void 0 && isAtKey && live.shown?.act === "zeds" && (live.shown.t < 0 || live.since >= -BEFORE_KEY)) {
    live.shown.t = Math.round(live.shown.t * FRAMES_PER_TICK + 1) / FRAMES_PER_TICK;
  }
  if (live.rung === void 0 || live.finishing !== void 0 || live.swap !== void 0) return;
  const was = live.rung;
  live.rung += 1 / FRAMES_PER_TICK;
  if (live.isAgain !== true) {
    if (live.scene === "nap" && was < CLEARS && live.rung >= CLEARS) show(live, { act: "zeds", t: BEFORE_KEY });
  } else if (live.rung >= looksFor(live)) {
    if (isNapping(live)) live.since = 0;
    if (live.doing.spent !== void 0) live.alarm = live.doing.spent;
    delete live.rung;
    delete live.isAgain;
  }
};
var near = (at2, to, frames) => at2 < to ? Math.min(to, at2 + 1 / frames) : Math.max(to, at2 - 1 / frames);
var pressOn = (live, isStill) => {
  const { press: press2, scene, swap, wanted, doing } = live;
  if (press2 === void 0 || scene !== "compact" || swap !== void 0) return;
  if (isStill) return void Object.assign(press2, { p: 0, up: 1, sat: 1 });
  const isGoing = wanted !== "compact";
  const isHurried = isGoing && !isUnhurried(live);
  press2.isGlad = doing.isCompacted === true;
  if (!isGoing) press2.isLast = false;
  else if (!isHurried && press2.isLast !== true && press2.up === 1) {
    if (sitsStill(press2.p)) Object.assign(press2, { n: press2.n + 1, p: 0 });
    press2.isLast = press2.p < LAST_PRESS;
  }
  const isPressed = press2.isLast === true && press2.p >= LAST_PRESS;
  press2.isLeaving = isGoing && seatOf(wanted, 0) === -1 && (press2.up < 1 || press2.sat < 1 || (isHurried ? canGetOff(press2.p) : isPressed));
  if (press2.isLeaving) {
    press2.up = near(press2.up, 0, isHurried ? SINKS_FAST : SINKS3);
    if (press2.up < 0.4) press2.sat = near(press2.sat, 0, SITS_DOWN);
    if (press2.isLast !== true && press2.p > LAST_PRESS) press2.p = Math.min(ROUND2 - 1, press2.p + 1 / FRAMES_PER_TICK);
  } else {
    press2.up = near(press2.up, 1, COMES_UP);
    if (press2.up > 0.9) press2.sat = near(press2.sat, 1, SITS_DOWN);
    if (press2.up < 1 || press2.sat < 1 || isPressed) return;
    press2.p += (isHurried ? HURRIES : 1) / FRAMES_PER_TICK;
  }
  if (press2.p >= ROUND2) Object.assign(press2, { n: press2.n + 1, p: press2.p - ROUND2 });
};
var leaveOn = (live, isStill) => {
  const { leftOn: leftOn2, ended, doing, scene, since, swap } = live;
  const what = ended?.what ?? leftRunning(doing);
  if (leftOn2 === void 0) {
    if (what !== void 0 && isOnFeet(live) && swap === void 0 && scene !== "ponder" && scene !== "compact" && scene !== "bar" && since >= LEAVES_ON) live.leftOn = { what, risen: isStill ? RISE : 0, ducked: 0, age: 0, how: "running" };
    return;
  }
  if (leftOn2.risen < RISE) leftOn2.risen += 1;
  else if (ended !== void 0 && ended.what === leftOn2.what && leftOn2.ducked === 0) {
    Object.assign(leftOn2, { how: ended.how, over: leftOn2.over ?? 0 });
    delete live.ended;
  }
  if (leftOn2.over !== void 0) leftOn2.over += 1 / FRAMES_PER_TICK;
  if (leftOn2.news !== void 0) leftOn2.news += 1 / FRAMES_PER_TICK;
  if (isStill || leftOn2.over !== void 0 || (leftOn2.news ?? 0) >= HOPS2) delete leftOn2.news;
  const isTaken3 = leftOn2.over === void 0 && what !== void 0 && what !== leftOn2.what;
  if (leftOn2.ducked > 0 || !isOnFeet(live) || scene === "bar" || isTaken3 || (leftOn2.over ?? 0) >= showsEnd(leftOn2.how)) leftOn2.ducked += 1;
  if (leftOn2.ducked >= DUCK || isStill && leftOn2.ducked > 0) delete live.leftOn;
};
var picksUp = ({ scene, since, aloft, arriving, swap = 0 }, note2, isStill) => {
  note2.lies = scene === "sleep" ? letGoAsleep(since, aloft / ALOFT) : isStill || swap >= DUCK ? 0 : Math.max(0, (note2.lies ?? 0) - 1 / (FALLS * FRAMES_PER_TICK));
  if (arriving !== void 0 && arriving.up === void 0) note2.on = 0;
};
var STICKS = 8;
var FLAPS_FOR = 25;
var minds = (live, isStill) => {
  const isOn2 = live.doing.note === true;
  if (live.note === void 0) {
    if (isOn2) live.note = { on: isStill ? STICKS : 0, flaps: 0, away: 0 };
    return;
  }
  const { note: note2 } = live;
  if (live.isInTerminal === true) picksUp(live, note2, isStill);
  if (note2.t === void 0) {
    note2.on = isStill ? isOn2 ? STICKS : 0 : Math.max(0, Math.min(STICKS, note2.on + (isOn2 ? 1 : -1)));
    if (!isOn2 && note2.on === 0) delete live.note;
    return;
  }
  note2.on = STICKS;
  const [isFree3, isHeld2] = [isFreeForNote(live), note2.t >= TAKES_IT];
  const ends = () => {
    if (isHeld2 && !isOn2) delete live.note;
    else delete note2.t;
  };
  note2.flaps += 1 / FRAMES_PER_TICK;
  if (live.silly !== void 0) live.silly.away ??= 0;
  if (isStill || isHeld2 && live.swap === DUCK) return ends();
  if (isHeld2 && live.swap === void 0 && (!isFree3 || live.finishing !== void 0 && !isReadingNote(live))) {
    note2.away += 1;
    return note2.away >= ALOFT ? ends() : void 0;
  }
  if (isFree3 || live.swap === void 0 && note2.t < TAKES_IT - 1) {
    note2.t += 1 / FRAMES_PER_TICK;
    live.untilIdle = Math.max(live.untilIdle, LEAST_WORKING);
    live.untilSilly = Math.max(live.untilSilly, LEAST_WORKING);
    if (live.scene === "sleep" && note2.t >= WAKES_HIM) {
      Object.assign(live, { scene: "idle", since: 0, upSince: 0, aloft: 0 });
      if (live.wanted === "sleep") live.wanted = "idle";
    }
  } else if (note2.flaps > FLAPS_FOR) return ends();
  if (note2.t >= NOTE_LASTS) ends();
};
var GETS_UP_IN = 45;
var rings = (live, isStill) => {
  const { phone: phone2, wanted, scene, swap } = live;
  if (phone2 === void 0) return;
  const isPondering = wanted === "ponder" || wanted === "idle" || wanted === "sleep";
  if (phone2.t === 0 && isPondering && (!isOnFeet(live) || isAway(live) || scene === "compact" || isSpent(scene)) && phone2.waits < GETS_UP_IN) return void (phone2.waits += 1);
  if (isStill || phone2.t === 0 && (!isPondering || phone2.waits >= GETS_UP_IN) || phone2.t >= PHONE_LASTS || phone2.ducked >= DUCK) return void delete live.phone;
  if (!isPondering || swap !== void 0 && swap < DUCK) phone2.ducked += 1;
  else {
    const was = phone2.t;
    phone2.t += 1 / FRAMES_PER_TICK;
    if (was < LANDS4 && phone2.t >= LANDS4 && scene === "ponder") live.aloft = ALOFT;
  }
};
var noteOf = (live) => live.note && { on: live.note.on / STICKS, t: live.note.t, flaps: live.note.flaps, isFree: isAtNote(live), into: 1 - stroll(live.note.away / ALOFT), stays: live.doing.note === true, ...live.note.lies !== void 0 && { lies: live.note.lies } };
var isDressed = ({ outfit, wants: wants2, scene, guests: [first, second] }) => isSameLook(outfit, wants2.him) && (scene !== "bar" || isSameLook(first, wants2.minis[0]) && isSameLook(second, wants2.minis[1]));
var getDressed = (live) => {
  if (isDressed(live)) return void delete live.isChanging;
  live.isChanging = true;
  const { scene, finishing, stop, show: show2, isResting } = live;
  const isWithLetter = show2 !== void 0 && isReading(show2);
  if (finishing !== void 0 || !isWithLetter && (show2 !== void 0 || stop !== void 0) || isJumping(live) || isNoticing(live) || live.silly !== void 0) return;
  if (isWithLetter || (scene === "compact" ? hasMoment(live) : !isScreenAct(scene) || isResting === true)) live.swap = 0;
};
var goOn = (live) => {
  delete live.finishing;
  delete live.isResting;
  if (live.idle !== void 0) {
    delete live.idle;
    waitForIdle(live, false);
  }
  if (live.scene === "stuck" && live.shown !== void 0) {
    live.shown.t = live.beat;
    live.since = Math.ceil(live.since / TRY) * TRY + live.beat % TRY;
  }
};
var leavesIn = ({ cut, wears }) => cut === void 0 ? characterOf(wears)?.lasts("done") ?? JUMP : GIVES_OUT;
var dressMini = (live, helper, isStill) => {
  const wants2 = live.wants.minis[helper.look] ?? NOTHING;
  if (isStill || helper.risen === 0) {
    helper.wears = wants2;
    delete helper.changing;
    delete helper.changed;
    return;
  }
  if (helper.changing === void 0 && isSameLook(helper.wears, wants2)) return;
  const isBusy = isWithMessage(helper) || isExpecting(live, helper.id);
  if (helper.changing === void 0) {
    if (!isUp(helper) || helper.ducked > 0 || helper.leaving !== void 0 || isBusy) return;
    helper.changing = 0;
  }
  helper.changing += 1;
  if (helper.changed === void 0 && helper.changing >= goesIn(helper.wears)) {
    helper.wears = wants2;
    helper.changed = helper.changing;
    helper.risen = comesIn(wants2);
    if (helper.leaving !== void 0 && !isBusy) Object.assign(helper, { leaving: leavesIn(helper), ducked: goesIn(wants2) });
  }
  if (helper.changed !== void 0 && helper.changing >= helper.changed + comesIn(helper.wears)) {
    delete helper.changing;
    delete helper.changed;
  }
};
var momentOf = (helper, character) => {
  const { risen, ducked, changing, changed, leaving, cut, reads: reads2, walked, acts: acts2 } = helper;
  if (ducked > 0 || changing !== void 0 && changed === void 0) return "leaves";
  if (changing !== void 0 || risen < comesIn(helper.wears)) return "arrives";
  if (reads2 !== void 0) return character.has("message") ? "message" : "working";
  if (leaving !== void 0 && leaving >= 0) return cut === void 0 ? "done" : "failed";
  if (helper.isPoked === true && character.has("clicked") && !(acts2?.is === "clicked" && acts2.t >= character.lasts("clicked"))) return "clicked";
  delete helper.isPoked;
  return walked < WALK && character.has("walks") ? "walks" : "working";
};
var actOut = (helper, isStill) => {
  const character = characterOf(helper.wears);
  if (character === void 0) {
    delete helper.acts;
    delete helper.isPoked;
    return;
  }
  const is = isStill && helper.leaving === void 0 ? "working" : momentOf(helper, character);
  const { acts: acts2 } = helper;
  if (acts2?.is !== is) helper.acts = { is, t: isStill && is !== "working" ? character.lasts(is) : 0, from: acts2 === void 0 || is === "arrives" ? [0, 0] : character.at(acts2) };
  else if (!isStill) helper.acts = { ...acts2, t: acts2.t + 1 / FRAMES_PER_TICK };
};
var poke = (helper) => {
  if (characterOf(helper.wears) === void 0) return false;
  if (helper.acts?.is === "working") helper.isPoked = true;
  return true;
};
var hisMomentOf = (live, his2) => {
  const { scene, arriving, show: show2, acts: acts2 } = live;
  const first = (...of2) => of2.find((is) => his2.has(is)) ?? "idle";
  if (arriving !== void 0 && arriving.up === void 0) return "arrives";
  if (scene === "done") return "finish";
  if (live.isPoked === true && his2.has("clicked") && !(acts2?.is === "clicked" && acts2.t >= his2.lasts("clicked"))) return "clicked";
  delete live.isPoked;
  if (show2 !== void 0 && his2.has("message")) return "message";
  if (scene === "sleep" || isSpent(scene)) return first("sleeps", "idle");
  if (scene === "compact") return first("compacting", "thinking", "idle");
  if (scene === "think" || scene === "ponder") return first("thinking", "idle");
  if (scene === "lost") return first("stuck", "idle");
  if (scene === "stuck") return first("stuck", "working");
  return isScreenAct(scene) ? "working" : "idle";
};
var actForHim = (live, isStill) => {
  const his2 = insteadOf(live);
  if (his2 === void 0) {
    delete live.acts;
    delete live.isPoked;
    return;
  }
  const [is, { acts: acts2 }] = [hisMomentOf(live, his2), live];
  if (acts2?.is !== is) live.acts = { is, t: isStill && !his2.goesOn(is) ? his2.lasts(is) : 0, from: acts2 === void 0 || is === "arrives" ? [0, 0] : his2.at(acts2) };
  else if (!isStill) live.acts = { ...acts2, t: acts2.t + 1 / FRAMES_PER_TICK };
};
var pokeHim = (live) => {
  if (insteadOf(live) === void 0) return false;
  if (live.acts !== void 0 && live.acts.is !== "arrives" && live.acts.is !== "finish") live.isPoked = true;
  return true;
};
var besideHim = ({ most }, room) => Math.min(room, most);
var isSentOff = ({ most }, inLine, i) => {
  const [helper, next] = [inLine[i], inLine[i + 1]];
  if (helper === void 0 || helper.leaving !== void 0 || isWithMessage(helper)) return false;
  if (helper.ducked > 0) return true;
  const isNextFirst = next !== void 0 && next.risen > 0 && next.ducked < APART2 && next.leaving === void 0 && !isWithMessage(next);
  return i >= most && isUp(helper) && helper.changing === void 0 && !isNextFirst;
};
var moveTiny = (live, isStill) => {
  const { doing, helpers } = live;
  const miniOf = (of2) => helpers.find(({ id }) => id === of2);
  live.tiny = live.tiny.filter((one2) => {
    const mini = miniOf(one2.of);
    const isDown = mini === void 0 || mini.risen === 0;
    if (isDown) Object.assign(one2, { seat: void 0, risen: 0 });
    const isAtWork2 = doing.tiny?.some(({ id, of: of2 }) => id === one2.id && of2 === one2.of) === true;
    if (one2.leaving === void 0 && (!isAtWork2 || mini?.leaving !== void 0)) {
      const how = doing.cut?.find(({ id }) => id === one2.id)?.how;
      Object.assign(one2, { leaving: 0, ...how !== void 0 && { cut: how } });
    } else if (one2.leaving !== void 0) one2.leaving += 1 / FRAMES_PER_TICK;
    one2.isSwept = one2.leaving !== void 0 && (mini?.leaving !== void 0 || doing.helpers.includes(one2.id) || one2.isSwept === true);
    if (one2.leaving === void 0) return true;
    const isOff = one2.isSwept || one2.leaving >= (one2.cut === void 0 ? TINY_HOPS : TINY_SHRUGS);
    if (one2.seat === void 0 || isStill) return !isOff;
    if (isOff) one2.ducked += 1;
    return one2.ducked < DUCK;
  });
  doing.tiny?.forEach((one2) => {
    if (miniOf(one2.of)?.leaving === void 0 && !live.tiny.some(({ id }) => id === one2.id)) live.tiny.push(newSmall(one2));
  });
  for (const one2 of live.tiny) {
    const mini = miniOf(one2.of);
    const isCalm = mini !== void 0 && isUp(mini) && mini.ducked === 0 && mini.changing === void 0 && mini.isHidden === false;
    const isNext = !live.tiny.some(({ of: of2, risen }) => of2 === one2.of && risen > 0 && risen < APART2);
    if (one2.seat === void 0 && isCalm && (isNext || isStill) && one2.leaving === void 0) one2.seat = freeSeat(live, one2.of);
    if (one2.seat === void 0) continue;
    one2.risen = isStill ? TINY_RISE : Math.min(TINY_RISE, one2.risen + 1);
    one2.drop = Math.max(TINY_HEIGHT * (1 - popUp4(one2.risen / TINY_RISE)), 0) + TINY_HEIGHT * duck(one2.ducked / DUCK);
  }
};
var isPassedOver = (helper) => helper.risen === 0 && helper.leaving !== void 0 && !isWithMessage(helper);
var arrivesIn = (live, which) => {
  const lasts = insteadOf(live)?.lasts("arrives");
  return lasts === void 0 ? ARRIVALS[which]?.lasts ?? 0 : lasts * FRAMES_PER_TICK;
};
var move = (live, room, isStill) => {
  if (live.swap === void 0 && live.arriving === void 0) live.part += live.isTicked === true ? 0 : 1 / FRAMES_PER_TICK;
  live.isTicked = false;
  live.helpers.forEach((helper) => {
    if (helper.leaving !== void 0 && !isWithMessage(helper)) helper.leaving += 1 / FRAMES_PER_TICK;
  });
  if (isStill) {
    if (live.swap !== void 0 && !isDressing(live) || live.finishing !== void 0 && !isHeld(live)) change(live);
    delete live.swap;
    delete live.arriving;
    delete live.cover;
    delete live.isChanging;
    delete live.silly;
    live.outfit = live.wants.him;
    live.guests = guestsOf(live.wants);
    live.aloft = fullAloft(live.scene);
  } else {
    if (live.arriving !== void 0) {
      live.arriving.t += 1;
      if (live.arriving.t >= (live.arriving.up === void 0 ? arrivesIn(live, live.arriving.which) : STANDS_UP)) delete live.arriving;
    } else if (live.swap !== void 0) {
      live.swap += 1;
      if (live.swap === DUCK) {
        if (isDressing(live)) goOn(live);
        else {
          change(live);
          delete live.isChanging;
        }
        live.outfit = live.wants.him;
        live.guests = guestsOf(live.wants);
      }
      if (live.swap >= DUCK + RISE) {
        delete live.swap;
        delete live.isChanging;
      }
    } else {
      finish(live);
      if (live.swap === void 0) getDressed(live);
    }
    passOver(live);
  }
  live.swarm = swarmOn(live.swarm, live.doing.swarm, isAtTeam(live), isStill);
  knockOff(live, isStill);
  keepTime(live, isStill);
  leaveOn(live, isStill);
  pressOn(live, isStill);
  minds(live, isStill);
  rings(live, isStill);
  tryOn(live, isStill, live.idle !== void 0 && THROUGH_IT.includes(IDLES[live.idle.which]?.id ?? ""));
  live.helpers = live.helpers.filter((helper) => (helper.leaving ?? 0) < leavesIn(helper) || helper.risen > 0 && helper.ducked < goesIn(helper.wears) && !isStill);
  const inLine = live.helpers.filter((helper) => !isPassedOver(helper));
  live.helpers.forEach((helper) => {
    const i = inLine.indexOf(helper);
    if (i === -1) return;
    const before = inLine[i - 1];
    if (helper.place > room - 1) helper.risen = 0;
    dressMini(live, helper, isStill);
    const isWelcome = i < besideHim(live, room);
    if (isStill) Object.assign(helper, { place: i, from: i, to: i, walked: WALK, risen: isWelcome ? comesIn(helper.wears) : 0, ...helper.leaving === void 0 && { ducked: 0 } });
    else if (helper.risen === 0) {
      Object.assign(helper, { place: i, from: i, to: i });
      if (isWelcome && !needsTheirPlace(live) && (helper.leaving === void 0 || helper.reads !== void 0) && helper.awaits !== true && (before === void 0 || before.place <= i - 1 && before.risen >= APART2)) helper.risen = 1;
    } else {
      if (!isUp(helper)) helper.risen += 1;
      if (helper.to !== i) Object.assign(helper, { from: helper.place, to: i, walked: 0 });
      if (helper.walked < WALK) {
        helper.walked += 1;
        helper.place = helper.walked === WALK ? i : helper.from + (i - helper.from) * stroll(helper.walked / WALK);
      }
      if ((helper.leaving ?? 0) >= leavesIn(helper)) helper.ducked += helper.cut === void 0 ? 1 : SLOWLY;
      else if (isSentOff(live, inLine, i)) helper.ducked += 1;
      if (helper.ducked >= goesIn(helper.wears) && helper.leaving === void 0) Object.assign(helper, { risen: 0, ducked: 0 });
    }
    helper.isHidden = helper.risen === 0;
    if ((helper.drop ?? 0) === 0 || helper.risen <= 1 || helper.changing !== void 0 && helper.changing === helper.changed) helper.isTall = live.isInTerminal === true || !isSameLook(helper.wears, NOTHING) || live.tiny.some(({ of: of2, seat }) => of2 === helper.id && seat !== void 0);
    const height = helper.isTall === true ? DRESSED_HEIGHT : HELPER_HEIGHT;
    helper.drop = height * (helper.ducked > 0 ? duck(Math.min(1, helper.ducked / DUCK)) : helper.changing !== void 0 ? downAt2(helper.changed === void 0 ? Math.min(DUCK - 0.01, helper.changing) : Math.min(DUCK + RISE, DUCK + helper.changing - helper.changed)) : 1 - popUp4(Math.min(1, helper.risen / RISE)));
    helper.stride = helper.walked < WALK ? 1 + Math.floor(helper.walked / 3) % 2 : 0;
    actOut(helper, isStill);
  });
  moveTiny(live, isStill);
  actForHim(live, isStill);
};
var isJumping = (live) => live.scene === "done" && (live.cheer !== void 0 || insteadOf(live) !== void 0) && live.since <= cheersFor(live);
var isStirring2 = (live) => {
  const { scene, since, clock: clock2, rung } = live;
  if (!isOutOfUsage(live)) return false;
  if (rung !== void 0 || clock2 > 0 && clock2 < CLOCK_UP) return true;
  if (scene === "bar") return isAtDrinks(since);
  return scene === "nap" || isNapping(live) && since < CLOCK_COMES;
};
var isTypingAway = ({ scene, since, clock: clock2, rung }) => scene === "nap" && since >= CLOCK_COMES && rung === void 0 && (clock2 <= 0 || clock2 >= CLOCK_UP);
var isMoving = (live) => live.swap !== void 0 || live.arriving !== void 0 || live.finishing !== void 0 || live.cover !== void 0 || live.aloft !== fullAloft(live.scene) || isJumping(live) || live.off !== void 0 || live.scene === "spent" && live.cocoa < 1 || isStirring2(live) && !isTypingAway(live) || live.scene === "compact" || live.stop !== void 0 || live.planes.length > 0 || isGesturing(live.scene, live.since) || live.phone !== void 0 || live.note !== void 0 && (live.note.t !== void 0 || live.note.on < STICKS || live.scene !== "sleep" && (live.note.lies ?? 0) > 0) || live.leftOn !== void 0 && (live.leftOn.risen < RISE || live.leftOn.ducked > 0 || live.leftOn.over !== void 0 || live.leftOn.news !== void 0) || live.idle !== void 0 || live.silly !== void 0 || live.acts !== void 0 && (insteadOf(live)?.goesOn(live.acts.is) !== true || insteadOf(live)?.isSmooth(live.acts.is) === true) || isTryingOn(live) || live.tiny.some(({ seat, risen, leaving }) => seat !== void 0 && (risen < TINY_RISE || leaving !== void 0)) || live.helpers.some(({ risen, walked, ducked, leaving, reads: reads2, changing, wears, acts: acts2 }) => risen > 0 && risen < comesIn(wears) || acts2 !== void 0 && (acts2.is !== "working" || characterOf(wears)?.isSmooth("working") === true) || ducked > 0 || walked < WALK || leaving !== void 0 || reads2 !== void 0 || changing !== void 0);
var idleOf = ({ idle, part }) => idle && (idle.away === void 0 ? { which: idle.which, t: idle.t + part, free: idle.free ?? 0 } : { which: idle.which, t: idle.t, free: idle.free ?? 0, into: 1 - stroll(idle.away / PUT_AWAY) });
var sillyOf = ({ silly, part }) => {
  if (silly === void 0) return void 0;
  const { which, away = 0 } = silly;
  const t = silly.t + (silly.away === void 0 ? part : 0);
  const rises = Math.max(0, Math.min(1, (t + GETS_UP_FOR) * FRAMES_PER_TICK / STANDS_UP));
  const stays = Math.max(0, Math.min(1, (PUT_AWAY - away) / STANDS_UP));
  return { which, t: Math.max(0, t), into: 1 - stroll(away / PUT_AWAY), up: rises * stays };
};
var timeOf = (live) => live.since + (isJumping(live) || isGesturing(live.scene, live.since) || isSpent(live.scene) && isStirring2(live) ? live.part : 0);
var stillTimeOf = ({ scene }) => scene === "nap" || scene === "flop" ? STILL_ASLEEP : scene === "bar" ? STILL_BAR : 18;
var leftOnOf = ({ leftOn: leftOn2 }) => leftOn2 && { what: leftOn2.what, t: leftOn2.age, over: leftOn2.over, how: leftOn2.how, news: leftOn2.news, drop: LEFT_ON_HEIGHT[leftOn2.what] * (leftOn2.ducked > 0 ? duck(leftOn2.ducked / DUCK) : 1 - popUp4(leftOn2.risen / RISE)) };
var clockOf = ({ alarm, clock: clock2, now, isTwelve: isTwelve3, rung, finishing }) => {
  if (alarm?.until === void 0 || clock2 <= 0) return void 0;
  const { from, until } = alarm;
  return { text: untilText(until, now, isTwelve3 && alarm.isTwelve === true), gone: Math.max(0, Math.min(1, (now - from) / Math.max(1, until - from))), up: popUp4(clock2 / CLOCK_UP), rung: finishing === void 0 ? rung : void 0 };
};
var betweenOf = (live) => {
  const { beat, isResting, cover, aloft, finishing, stop = 0, show: show2, planes, off = 0, cap: cap2, cocoa } = live;
  return {
    beat,
    isResting: isResting === true,
    cover: cover && { from: cover.from, by: cover.for / COVER },
    aloft: aloft / ALOFT,
    leaving: show2 === void 0 ? Math.min(1, (finishing ?? stop) / PUT_AWAY) : holdsWork(show2),
    off: off / GOES_OFF,
    cap: cap2,
    cocoa,
    leftOn: leftOnOf(live),
    press: live.press,
    show: show2,
    planes,
    silly: sillyOf(live),
    outfit: live.outfit,
    acts: live.acts,
    arriving: live.arriving,
    cheer: live.cheer ?? -1,
    clock: clockOf(live),
    rung: live.rung,
    guests: live.guests,
    note: noteOf(live),
    mouse: live.mouse,
    phone: live.phone && live.phone.t > 0 ? { t: live.phone.t, gone: duck(live.phone.ducked / DUCK) } : void 0,
    trying: tryingOf(live)
  };
};
var stillOf = (live) => {
  const { cap: cap2, cocoa, leftOn: leftOn2, show: show2, outfit, clock: clock2, guests, note: note2, mouse: mouse2 } = betweenOf(live);
  return { beat: 0, isResting: true, show: show2, cap: cap2, cocoa, outfit, acts: live.acts, clock: clock2, guests, note: note2, mouse: mouse2, trying: tryingOf(live, true), cheer: -1, press: { ...live.isInTerminal === true ? STILL_SHOVE : { n: 0, p: 0 }, up: 1, sat: 1 }, leftOn: leftOn2 && { ...leftOn2, t: 18, ...leftOn2.over !== void 0 && { over: 5 } } };
};
var dropOf = ({ swap, isInTerminal }) => {
  const down = swap === void 0 ? 0 : HEIGHT * downAt2(swap);
  return isInTerminal === true ? Math.max(0, down) : down;
};

// ../busy-clawd/hooks/clicks.ts
var LONGEST_WAIT = 15;
var TURN = 3;
var SMILE2 = 30;
var PEEK = 36;
var LID3 = 3;
var WAVE = 48;
var RAISE = 9;
var SWING = 15;
var WAKING = 12;
var LET_GO = 3;
var all = /* @__PURE__ */ new WeakMap();
var of = (live) => {
  const clicks = all.get(live) ?? { him: { rested: 0 }, minis: /* @__PURE__ */ new Map() };
  all.set(live, clicks);
  return clicks;
};
var poseAt = (idle) => {
  const pose = { pieces: [] };
  clicked.him = (left, y) => {
    if (y + 4 + paint.drop <= HEIGHT) pose.eyes = `${left} ${y}`;
    return false;
  };
  pose.pieces = frame("idle", 0, 0, void 0, { helpers: [], room: MOST_HELPERS }, 0, idle).filter(([, , , , color]) => color === CLAY || color === HAND);
  delete clicked.him;
  return pose;
};
var soon = (now, isIt) => Array.from({ length: LONGEST_WAIT + 1 }, (_, i) => now + i / FRAMES_PER_TICK).find(isIt);
var restInIdle = ({ which, free = 0 }, now) => {
  const pose = (t) => poseAt({ which, t, free });
  let from = now;
  while (pose(from).eyes === void 0 || pose(from + LONGEST_WAIT / FRAMES_PER_TICK).eyes === void 0) {
    from += 1;
    if (from >= (IDLES[which]?.lasts ?? 0)) return Number.POSITIVE_INFINITY;
  }
  const standing2 = JSON.stringify(poseAt());
  return soon(from, (t) => JSON.stringify(pose(t)) === standing2) ?? from;
};
var restOfMini = (id, now) => {
  const top = (age) => frame("idle", 0, 0, void 0, { helpers: [{ id, age, place: 0 }], room: 1 }).find(isMiniBody)?.[1] ?? 0;
  const highest = Math.min(...Array.from({ length: LONGEST_WAIT }, (_, i) => top(now + i / FRAMES_PER_TICK)));
  return soon(now, (age) => top(age) === highest) ?? now;
};
var greetHim = (live, parts, his2) => {
  if (pokeHim(live)) {
    if (live.scene === "sleep" && live.wanted === "sleep") wake(live);
    return;
  }
  const { him: him3 } = of(live);
  if (him3.hello !== void 0 || live.arriving !== void 0 || live.swap !== void 0 || live.finishing !== void 0 || live.rung !== void 0 || live.scene === "done" || isAtNote(live) || isNoticing(live)) return;
  const isAsleep = live.scene === "sleep";
  if (isAsleep && live.wanted !== "sleep") return;
  if (isAsleep) wake(live);
  const { scene, computer: computer2, idle } = live;
  const now = timeOf(live);
  if (isNapping(live)) {
    if (live.since >= LIES) him3.hello = { age: 0, frames: 0, lasts: PEEK, isWaving: false, isPeeking: true, at: now, scene, computer: computer2 };
    return;
  }
  const isStanding = (scene === "idle" || scene === "ponder" || isAsleep) && idle === void 0;
  if (isScreenAct(scene) || isAsleep) live.isLookingUp = true;
  if (live.silly !== void 0) live.silly.away ??= 0;
  live.untilSilly = Math.max(live.untilSilly, WAVE);
  const at2 = idle === void 0 ? now : restInIdle(idle, idle.t + live.part);
  him3.hello = { age: 0, lasts: isStanding ? WAVE : SMILE2, isWaving: isStanding, at: at2, scene, computer: computer2, idle };
  if (isAsleep) him3.hello.zs = parts.filter(([x, , , , color]) => x >= his2 + LEFT + 42 && x < his2 + WIDTH && color === LINE).sort(([, a], [, b]) => a - b);
};
var greetMini = (live, helper) => {
  if (poke(helper)) return;
  const { minis } = of(live);
  const mini = minis.get(helper.id) ?? { rested: 0 };
  if (mini.hello !== void 0 || helper.leaving !== void 0 || helper.reads !== void 0 || (helper.drop ?? 0) !== 0) return;
  const at2 = restOfMini(helper.id, helper.age - mini.rested);
  minis.set(helper.id, { ...mini, hello: { age: 0, lasts: WAVE, isWaving: true, at: at2, isStopping: true } });
};
var press = (live, room, event, draw, open = () => void 0, isOnRight = false) => {
  if (event.type !== "down" || event.button !== "left" && event.button !== "right") return;
  const parts = draw();
  const x = (event.fine?.x ?? event.x + 0.5) * PER_COLUMN;
  const y = (event.fine?.y ?? event.y + 0.5) * PER_ROW;
  if (!parts.some(([left, top, w, h]) => x >= left && x < left + w && y >= top && y < top + h)) return;
  const his2 = isOnRight || isAway(live) ? 0 : room * HELPER_WIDTH;
  const isHis = x >= his2 && x < his2 + (isOnRight ? WIDTH : Number.POSITIVE_INFINITY);
  if (event.button === "right") return isHis ? open() : void 0;
  if (isHis) return greetHim(live, parts, his2);
  const helper = live.helpers.find(({ place, isHidden }) => isHidden !== true && (isOnRight ? x < WIDTH + (place + 1) * HELPER_WIDTH : x >= his2 - (place + 1) * HELPER_WIDTH));
  if (helper !== void 0) greetMini(live, helper);
};
var ease2 = (p) => (1 - Math.cos(Math.max(0, Math.min(1, p)) * Math.PI)) / 2;
var fading = (since) => Math.max(0, 1 - since / LET_GO);
var armOf = ({ frames = -1, lasts, isWaving, letGo }) => {
  if (letGo !== void 0) return letGo.arm * fading(letGo.since);
  if (!isWaving || frames < 0) return 0;
  const swing = frames < RAISE ? 0 : Math.sin((frames - RAISE) / SWING * Math.PI * 2);
  return ease2(frames / RAISE) * ease2((lasts - frames) / RAISE) * (7 + 2 * swing);
};
var turnOf = ({ frames = -1, lasts, letGo }) => {
  if (letGo?.isAll === true) return letGo.turn * fading(letGo.since);
  return Math.max(0, Math.min(1, frames / TURN, (lasts - 1 - frames) / TURN));
};
var isPaused = ({ isStopping, frames, letGo }) => isStopping === true && frames !== void 0 && letGo?.isAll !== true;
var advance = (one2, now, isReady, mustGo2, isStill) => {
  const { hello } = one2;
  if (hello === void 0) return;
  hello.age += 1;
  if (hello.letGo !== void 0) hello.letGo.since += 1;
  const isOver = hello.letGo?.isAll === true ? hello.letGo.since >= LET_GO : (hello.frames ?? 0) + 1 >= (isStill ? SMILE2 : hello.lasts);
  if (isOver || mustGo2 && hello.letGo?.isAll !== true) {
    if (isPaused(hello)) one2.rested = now - hello.at;
    if (isOver || hello.frames === void 0) delete one2.hello;
    else hello.letGo = { arm: armOf(hello), turn: turnOf(hello), since: 1, isAll: true };
  } else if (hello.frames !== void 0) hello.frames += 1;
  else if (isReady || isStill) hello.frames = hello.zs === void 0 ? 0 : -WAKING;
};
var step = (live, isStill) => {
  const { him: him3, minis } = of(live);
  const { hello } = him3;
  if (hello !== void 0) {
    const { scene, computer: computer2, idle, at: at2, age } = hello;
    if (live.idle !== void 0 && live.idle !== idle) {
      const { frames = 0 } = hello;
      Object.assign(hello, { idle: live.idle, at: 0, isWaving: false, lasts: Math.max(SMILE2, frames + TURN), letGo: { arm: armOf(hello), turn: 1, since: 0, isAll: false } });
    }
    const own = idle === void 0 ? timeOf(live) : live.idle === void 0 ? Number.POSITIVE_INFINITY : live.idle.t + live.part;
    const isReady = own >= at2 && live.silly === void 0 && live.stop === void 0 && (!isScreenAct(scene ?? "idle") || live.isResting === true) && (scene !== "compact" || hasMoment(live)) && (live.lids.shut === 0 || age >= LONGEST_WAIT);
    const isOff = live.finishing !== void 0 || live.swap !== void 0 || hello.isPeeking === true && live.rung !== void 0 || live.scene !== scene || live.computer !== computer2;
    advance(him3, timeOf(live), isReady, isOff, isStill);
    if (him3.hello === void 0 || isOff) delete live.isLookingUp;
  }
  minis.forEach((mini, id) => {
    const helper = live.helpers.find((one2) => one2.id === id);
    if (helper === void 0) return void minis.delete(id);
    const isCalm = helper.isBlinking !== true && (helper.stride ?? 0) === 0;
    const isReady = helper.age - mini.rested >= (mini.hello?.at ?? 0) && (isCalm || (mini.hello?.age ?? 0) >= LONGEST_WAIT);
    advance(mini, helper.age, isReady, helper.leaving !== void 0 || helper.reads !== void 0 || helper.changing !== void 0 || helper.ducked > 0, isStill);
  });
};
var isLookingUp = (live) => of(live).him.hello?.frames !== void 0;
var isGreeting = (live) => {
  const { him: him3, minis } = of(live);
  return him3.hello !== void 0 || [...minis.values()].some(({ hello }) => hello !== void 0);
};
var typing = (live) => live.helpers.map((helper) => {
  const { hello, rested } = of(live).minis.get(helper.id) ?? { rested: 0 };
  return { ...helper, age: hello !== void 0 && isPaused(hello) ? hello.at : helper.age - rested };
});
var half3 = (n) => Math.round(n * 2) / 2;
var isMiniBody = ([, , w, , color]) => w === 12 && color === CLAY;
var lift = (w, h, color, by) => {
  const at2 = paint.parts.findLastIndex((part) => part[2] === w && part[3] === h && part[4] === color);
  if (at2 === -1) return;
  const has = 1 + (w === 5 ? dressed.sleeve ?? 0 : 0);
  paint.parts.slice(at2, at2 + has).forEach(([x, y, ...rest], i) => paint.parts[at2 + i] = [x, y - by, ...rest]);
};
var drawHim = (hello, isStill, left, y, gap2) => {
  const { frames = -1, letGo, zs = [], age } = hello;
  if (hello.isPeeking === true) {
    if (letGo !== void 0) return false;
    eyes(left, y, isStill || paint.isCoarse || frames >= LID3 && frames < PEEK - LID3 ? "peek" : "stir", gap2);
    return true;
  }
  if (isStill) {
    if (frames >= 0) eyes(left, y, "happy", gap2);
    return frames >= 0;
  }
  lift(5, 4, CLAY, Math.round(armOf(hello)));
  paint.parts.push(...zs.slice(age));
  const body2 = paint.parts.findLast(([, , w, , color]) => w === 24 && color === CLAY);
  const turn = turnOf(hello);
  if (body2 === void 0 || turn === 0) return false;
  const to = { left: body2[0] - paint.origin + 4, y: Math.round(body2[1] - paint.drop) + 4, gap: 14 };
  const isThere2 = turn === 1 || left === to.left && y === to.y;
  const mix8 = (from, end) => from + (end - from) * turn;
  eyes(mix8(left, to.left), mix8(y, to.y), isThere2 && letGo?.isAll !== true ? "happy" : "open", mix8(gap2, to.gap));
  return true;
};
var drawMini = (hello, isStill) => {
  const { frames = -1, letGo } = hello;
  const top = (paint.parts.findLast(isMiniBody)?.[1] ?? 0) - paint.drop;
  const turn = isStill ? 0 : turnOf(hello);
  const smile = (by2) => miniEyes().forEach((eye) => {
    const q = eye - by2;
    put(q - 1, top + 3, 1, 1, INK);
    put(q, top + 2, 1, 1, INK);
    put(q + 1, top + 3, 1, 1, INK);
  });
  if (isStill && frames >= 0 && paint.isCoarse) coarseEyes(MINI_TOP, "happy");
  else if (isStill && frames >= 0) {
    clicked.face?.(4, top + 2);
    smile(0);
  }
  if (isStill) return frames >= 0;
  const by = paint.isCoarse ? STEP * Math.round(armOf(hello) / 4.5) : half3(armOf(hello) / 2);
  clicked.arm?.forEach((at2) => {
    const piece = paint.parts[at2];
    if (piece !== void 0) paint.parts[at2] = [piece[0], paint.isCoarse ? Math.min(piece[1], HEIGHT - 2 * STEP - by) : piece[1] - by, piece[2], piece[3], piece[4]];
  });
  clicked.sew?.(by);
  if (turn === 0 || letGo?.isAll === true) return false;
  if (paint.isCoarse) {
    coarseEyes(MINI_TOP, turn === 1 ? "happy" : "open");
    return true;
  }
  clicked.face?.(half3(4 - turn), top + 2);
  if (turn === 1) smile(1);
  else miniEyes().forEach((q) => put(half3(q - turn), top + 2, 1, 2, INK));
  return true;
};
var greet = (live, isStill) => {
  const { him: him3, minis } = of(live);
  delete clicked.him;
  delete clicked.mini;
  if (!isGreeting(live)) return;
  const { hello } = him3;
  const his2 = (left, y, gap2) => {
    if (hello === void 0) return false;
    delete clicked.him;
    const isDrawn = drawHim(hello, isStill, left, y, gap2);
    clicked.him = his2;
    return isDrawn;
  };
  clicked.him = his2;
  clicked.mini = (id) => {
    const mini = minis.get(id)?.hello;
    return mini !== void 0 && drawMini(mini, isStill);
  };
};

// ../busy-clawd/hooks/post.ts
var FRAME3 = 1 / FRAMES_PER_TICK;
var STALE = 60;
var LATE2 = 8;
var AWAY = 14;
var FALL = 9;
var GLIDE = 0.12;
var STILL2 = 20;
var setMoment = (show2, isStill) => {
  show2.t = isStill ? stillAt(show2) : show2.age;
  if (show2.read !== void 0) show2.line = isStill ? 0 : show2.read;
};
var mustGo = (live) => seatOf(live.wanted, 0) === -1 || live.wanted === "nap" || !isSameSeat(live) || isSitting(live.wanted) && live.wanted !== "think";
var isForSession = (mail) => mail.to === void 0;
var helperOf = (live, id) => live.helpers.find((helper) => helper.id === id);
var canSee = (live, room, id) => {
  const at2 = live.helpers.findIndex((helper) => helper.id === id);
  return at2 >= 0 && at2 < besideHim(live, room);
};
var arrive2 = (live, room, id, how, t = 0) => {
  const helper = helperOf(live, id);
  if (helper === void 0 || !canSee(live, room, id)) return;
  helper.reads ??= { how, age: 0, t };
  if (helper.leaving !== void 0 && helper.ducked === 0) helper.leaving = 0;
  delete helper.awaits;
};
var takeIn = (live) => {
  const { post, doing, show: show2 } = live;
  for (const mail of doing.mail ?? []) {
    if (mail.id <= post.seen) continue;
    post.seen = mail.id;
    const isPlaying = mail.to === void 0 ? post.waiting.some((one2) => isForSession(one2.mail)) || show2 !== void 0 && isLetter(show2) : isExpecting(live, mail.to) || helperOf(live, mail.to)?.reads !== void 0;
    if (isPlaying) continue;
    post.waiting.push({ mail, age: 0 });
    if (isForSession(mail)) post.letter = { act: live.wanted, isBehind: false };
  }
};
var follow = ({ post: { letter: letter2 }, wanted }) => {
  if (letter2 === void 0 || letter2.act === wanted) return;
  letter2.act = wanted;
  letter2.isBehind ||= wanted !== "think";
};
var isAtLetter = ({ post, wanted }, { isGetting }) => post.letter?.isBehind !== true && post.waiting.length === 0 && (wanted === "think" || !isGetting && wanted === "reply");
var gather = (live) => {
  const { post, planes, show: show2, helpers, doing } = live;
  for (const id of [...post.waiting.map(({ mail }) => mail.to), ...planes.map(({ to }) => to), show2?.to]) {
    if (id === void 0 || !isExpecting(live, id)) continue;
    const helper = helperOf(live, id);
    if (helper === void 0) helpers.push({ ...newMini(live, id), awaits: true, ...!doing.helpers.includes(id) && { leaving: 0 } });
    else if (helper.risen === 0 && helper.reads === void 0) helper.awaits = true;
  }
  live.helpers = helpers.filter((helper) => {
    if (helper.awaits !== true || isExpecting(live, helper.id)) return true;
    delete helper.awaits;
    return helper.leaving === void 0;
  });
};
var readOn = ({ helpers }, isStill) => helpers.forEach((helper) => {
  const { reads: reads2 } = helper;
  if (reads2 === void 0) return;
  reads2.age += FRAME3;
  reads2.t = isStill ? READING_STILL : reads2.age;
  if (reads2.age >= (isStill ? STILL2 : READS[reads2.how])) delete helper.reads;
});
var flyOn = (live, room) => {
  live.planes = live.planes.filter((plane2) => {
    plane2.t += FRAME3;
    const at2 = helperOf(live, plane2.to)?.place ?? plane2.place ?? 0;
    plane2.place = plane2.place === void 0 ? at2 : plane2.place + Math.max(-GLIDE, Math.min(GLIDE, at2 - plane2.place));
    if (plane2.fallen === void 0 && !canSee(live, room, plane2.to)) plane2.fallen = 0;
    if (plane2.fallen !== void 0) return (plane2.fallen += 1 / FALL) < 1;
    if (!plane2.isDiving && plane2.t >= landsAt(plane2) - 1.5) {
      arrive2(live, room, plane2.to, "page");
      const reads2 = helperOf(live, plane2.to)?.reads;
      if (reads2?.how === "page" && reads2.age === 0) reads2.age = reads2.t = plane2.t - opensAt(plane2);
    }
    if (plane2.t < opensAt(plane2)) return true;
    arrive2(live, room, plane2.to, "page");
    return false;
  });
};
var throwOne = (live, show2, to) => {
  const { computer: computer2, beat } = live;
  const helper = helperOf(live, to);
  live.post.waiting.shift();
  show2.age = 0;
  live.planes.push({ to, t: 0, flies: fliesFor(helper?.place ?? 0), from: thrownFrom(computerAt(computer2).place, computer2 === HOPPER && isFromRight(beat)), isDiving: helper?.awaits === true || (helper?.ducked ?? 0) > 0 });
};
var callOne = (live, room, show2, to) => {
  live.post.waiting.shift();
  Object.assign(show2, { age: 0, t: 0, to, isSeen: canSee(live, room, to), isSent: false, keys: live.beat });
};
var beginShow = (live, room, isStill, isComingUp) => {
  const { waiting: waiting2, last: last2 } = live.post;
  const mail = waiting2[0]?.mail;
  if (mail === void 0) return;
  const isGetting = mail.way === "in";
  const age = isGetting ? COMES3 - (isComingUp ? 0 : 0.4) : isForSession(mail) ? -1.5 : 0;
  const show2 = { way: "", isGetting, age, t: age, over: isStill || isComingUp ? 1 : 0 };
  live.show = show2;
  live.stop = FINISH;
  if (mail.to === void 0) {
    last2.letter = show2.way = pick2(LETTER, live.chosen, last2.letter)?.id ?? "";
    setMoment(show2, isStill);
    waiting2.shift();
    return;
  }
  last2.message = show2.way = pick2(MESSAGE, live.chosen, last2.message, (one2) => one2.flies !== true || canSee(live, room, mail.to))?.id ?? "";
  const isPlane = isThrown(show2);
  setMoment(show2, isStill);
  if (isStill) {
    waiting2.shift();
    Object.assign(show2, { to: mail.to, isSeen: canSee(live, room, mail.to), isSent: true });
    arrive2(live, room, mail.to, isPlane ? "page" : "face", READING_STILL);
  } else if (isPlane) throwOne(live, show2, mail.to);
  else callOne(live, room, show2, mail.to);
};
var endShow = (live) => {
  delete live.show;
  delete live.stop;
};
var type = (live, show2, by) => {
  if (show2.keys === void 0) return;
  show2.keys += by;
  if (show2.keys < live.beat + 8) return;
  delete show2.keys;
  if (live.computer === HOPPER) live.beat = handsRest("reply", HOPPER, live.beat + 8) ?? live.beat;
};
var bringBack = (live) => {
  if (live.wanted === live.scene || !isSameSeat(live) || isThrough(live)) return;
  change(live);
  delete live.cover;
};
var goOn2 = (live, show2) => {
  const { age, read = 0 } = show2;
  if (!isLetter(show2) || age > opens(show2)) show2.age += FRAME3;
  else if (age < opens(show2)) show2.age = Math.min(opens(show2), age + FRAME3);
  else if (read < LEAST_READ || isAtLetter(live, show2)) show2.read = read + FRAME3;
  else show2.age += FRAME3;
};
var playOn = (live, room, show2, isStill) => {
  if (!isStill && isLetter(show2) && live.post.letter?.isBehind === true && show2.age < changesHands(show2)) show2.away ??= 0;
  if (show2.away === void 0) goOn2(live, show2);
  setMoment(show2, isStill);
  if (isStill) {
    const lasted = show2.age + (show2.read ?? 0) - (show2.isGetting ? COMES3 : 0);
    if (isLetter(show2)) show2.over = 1;
    if (show2.away !== void 0 || (isLetter(show2) ? lasted >= LEAST_READ && !isAtLetter(live, show2) : lasted >= STILL2)) endShow(live);
    return;
  }
  if (show2.away !== void 0) {
    show2.away += 1 / AWAY;
    type(live, show2, 2 * FRAME3);
    const isBack2 = show2.away > 0.5;
    if (isBack2 && show2.isOver !== true && !mustGo(live)) bringBack(live);
    show2.isOver = isBack2;
    show2.over = show2.isOver ? 2 - 2 * show2.away : Math.min(1, show2.over + 1 / COVER);
    return show2.away >= 1 ? endShow(live) : void 0;
  }
  const next = live.post.waiting[0]?.mail.to;
  const isSoon2 = show2.age >= (messageOf(show2)?.next ?? 0);
  if (isThrown(show2)) {
    if (isSoon2 && next !== void 0 && canSee(live, room, next)) throwOne(live, show2, next);
    else if (show2.age >= lastsFor(show2)) endShow(live);
    return;
  }
  if (show2.isOver === true) {
    show2.over -= 1 / COVER;
    return show2.over <= 0.01 ? endShow(live) : void 0;
  }
  show2.over = Math.min(1, show2.over + 1 / COVER);
  if (!isLetter(show2)) {
    type(live, show2, FRAME3);
    if (show2.isSent !== true && show2.age >= ARRIVES) {
      show2.isSent = true;
      arrive2(live, room, show2.to, "face");
    }
    if (isSoon2 && next !== void 0) {
      Object.assign(show2, { was: show2.to });
      return callOne(live, room, show2, next);
    }
  }
  if (show2.age < lastsFor(show2)) return;
  show2.isOver = true;
  bringBack(live);
};
var cutShort = (live) => {
  const { post, show: show2, planes, wanted, lingered } = live;
  const isDone = wanted === "done";
  const spare = LATE2 + (isDone ? Math.max(0, LINGER - lingered) : 0);
  if (show2 !== void 0 && show2.isOver !== true) {
    const lasts = isDone && !isLetter(show2) && !isThrown(show2) && show2.isSeen === true && show2.isSent !== true ? ARRIVES + READS.face : lastsFor(show2) + (isThrown(show2) ? 0 : COVER * FRAME3);
    const isOpen = isLetter(show2) && show2.age >= opens(show2);
    const toRead = isLetter(show2) && show2.age <= opens(show2) ? Math.max(0, LEAST_READ - (show2.read ?? 0)) : 0;
    if (lasts - show2.age + toRead > spare && !(isDone && isOpen)) show2.away ??= 0;
  }
  planes.forEach((plane2) => {
    if (!isDone || opensAt(plane2) + READS.page - plane2.t > spare) plane2.fallen ??= 0;
  });
  post.goingTo = wanted;
};
var deliver = (live, room, isStill) => {
  const { post } = live;
  takeIn(live);
  follow(live);
  gather(live);
  const isGoing = mustGo(live);
  if (!isGoing) delete post.goingTo;
  else if (post.goingTo !== live.wanted) cutShort(live);
  const willSit = live.wanted === "think" || isScreenAct(live.wanted);
  post.waiting = post.waiting.filter((one2) => {
    one2.age += FRAME3;
    if (isForSession(one2.mail) && post.letter?.isBehind === true) return false;
    if (one2.age <= STALE && (willSit || one2.mail.way === "in")) return true;
    arrive2(live, room, one2.mail.to, "nod");
    return false;
  });
  if (isStill && isGoing && live.show !== void 0) endShow(live);
  if (isStill) live.planes = [];
  readOn(live, isStill);
  flyOn(live, room);
  if (live.show !== void 0) playOn(live, room, live.show, isStill);
  else if (post.waiting.length === 0) delete live.stop;
  else if (live.swap === DUCK && seatOf(live.scene, 0) !== -1 && live.scene !== "nap" && post.waiting[0]?.mail.way === "in") beginShow(live, room, isStill, true);
  else if (live.swap !== void 0 || live.finishing !== void 0 || isGoing || seatOf(live.scene, 0) === -1 || live.scene === "nap" || live.off !== void 0 || isLookingUp(live) || isAtNote(live) || isNoticing(live)) delete live.stop;
  else {
    if (live.stop === void 0) {
      live.stop = 0;
      moveHands(live, false);
    }
    if (isStill || live.stop >= FINISH || isFinished(live)) beginShow(live, room, isStill, false);
  }
  live.isMinding = live.wanted === "done" && (live.planes.length > 0 || live.helpers.some(({ reads: reads2 }) => reads2 !== void 0));
};

// ../busy-clawd/hooks/puppet.ts
var PARTS = { eyes: ["ex", "ey"], arms: ["left", "right"], feet: ["foot0", "foot1", "foot2", "foot3"] };
var NAMES = [...Object.values(PARTS).flat(), ...Object.keys(POSE)];
var AT_FIRST = { look: void 0, pose: Object.fromEntries(NAMES.map((name) => [name, 0])), things: {} };
var after = (was, step2, move2) => {
  const pose = { ...was.pose };
  for (const [part, names] of Object.entries(PARTS)) names.forEach((name, i) => pose[name] = step2[part]?.[i] ?? pose[name] ?? 0);
  for (const name of Object.keys(POSE)) pose[name] = step2[name] ?? pose[name] ?? 0;
  const put2 = (name, spot) => {
    const last2 = was.things[name];
    return spot === "away" ? { x: last2?.x ?? 0, y: last2?.y ?? 0, here: 0 } : { x: spot[0], y: spot[1], here: 1 };
  };
  return { look: step2.look ?? was.look, pose, things: { ...was.things, ...Object.fromEntries(Object.entries(move2).map(([name, spot]) => [name, put2(name, spot)])) } };
};
var RESTS4 = { waiting: "open", finished: "happy" };
var legsOf2 = ({ steps: steps2, things, when }) => {
  const legs2 = [];
  let [from, was] = [0, AT_FIRST];
  const go = (is, takes2, { pace, jump, move: move2 }) => {
    const before = Object.fromEntries(Object.entries(is.things).map(([name, to]) => [name, (was.things[name]?.here ?? 0) > 0 ? was.things[name] : { ...to, here: 0 }]));
    legs2.push({ from, takes: takes2, pace, jump, was: { ...was, things: before }, is, flies: Object.fromEntries(Object.entries(move2).map(([name, spot]) => [name, before[name]?.here === 0 || spot === "away" ? 0 : spot[2]])) });
    from += takes2;
    was = is;
  };
  steps2.forEach((step2) => go(after(was, step2, step2.move), step2.takes, step2));
  const away = Object.fromEntries(Object.keys(things).map((name) => [name, "away"]));
  const isHome = (was.look ?? RESTS4[when]) === RESTS4[when] && Object.values(was.pose).every((one2) => one2 === 0) && Object.values(was.things).every(({ here }) => here === 0);
  if (!isHome) go(after({ ...was, look: void 0, pose: AT_FIRST.pose }, {}, away), HOME[when], { pace: "smooth", jump: 0, move: away });
  return legs2;
};
var PACED = { smooth: (p) => ease(p, 0, 1), even: (p) => p, faster: (p) => p * p, slower: (p) => 1 - (1 - p) ** 2 };
var hop = (p, high) => {
  const air = Math.max(0, Math.min(1, (p - 0.14) / 0.72));
  const crouch = p < 0.14 ? p / 0.14 : p > 0.86 ? (p - 0.86) / 0.14 : 0;
  return { up: high * 4 * air * (1 - air), give: Math.min(3, 0.3 * high) * Math.sin(crouch * Math.PI) };
};
var player = (act) => {
  const rests = RESTS4[act.when];
  const legs2 = legsOf2(act);
  const lasts = legs2.reduce((sum, { takes: takes2 }) => sum + takes2, 0);
  const things = Object.entries(act.things).map(([name, thing2]) => {
    const [wide, high] = [thing2.picture[0]?.length ?? 0, thing2.picture.length];
    return { ...thing2, name, wide, high, draw: pictureIn(thing2.picture, (letter2) => inkOf(letter2, act.colors) ?? INK) };
  });
  const draw = (t) => {
    const leg = legs2.find(({ from, takes: takes2 }) => t < from + takes2) ?? legs2.at(-1);
    if (leg === void 0) return him({ look: rests });
    const p = Math.max(0, Math.min(1, (t - leg.from) / leg.takes));
    const paced = PACED[leg.pace](p);
    const { into: into2, around: around2 = into2 } = paint;
    const to = (from, end, by = paced) => from + (end - from) * by;
    const its = (name) => to(leg.was.pose[name] ?? 0, leg.is.pose[name] ?? 0);
    const { up, give } = hop(p, leg.jump);
    const [squash2, high] = [its("dip") + give, up * into2];
    const mouth = Math.round(its("mouth") * into2);
    const [head, aside] = [28 + Math.round(squash2 * into2) - high, (its("walk") + its("lean")) * into2];
    const put2 = (one2) => {
      const [was, is] = [leg.was.things[one2.name], leg.is.things[one2.name]];
      if (was === void 0 || is === void 0) return;
      const flies = leg.flies[one2.name] ?? 0;
      const [x, y] = [to(was.x, is.x, flies > 0 ? p : paced), to(was.y, is.y) + flies * 4 * p * (1 - p)];
      const here = to(was.here, is.here) * around2;
      if (here <= 0) return;
      const tall = one2.isOnHead ? dressed.hat?.over(x, x + one2.wide) ?? 0 : 0;
      const bottom = one2.isOnHead ? head - tall - y : HEIGHT - y;
      const top = bottom - one2.high;
      const left = 12 + x + (one2.isOnHead ? aside : 0);
      if (one2.comes === "grows") within(left - 1, -HEIGHT, left + one2.wide + 1, Math.round(bottom), () => one2.draw(left, top + one2.high * (1 - here)));
      else one2.draw(left, one2.comes === "above" ? top - Math.max(0, bottom) * (1 - here) : top + (HEIGHT - top) * (1 - here));
    };
    const isAfter = ({ name, isBehind, isOnHead, comes: comes2 }) => isBehind || isOnHead && comes2 === "below" && to(leg.was.things[name]?.here ?? 0, leg.is.things[name]?.here ?? 0) * around2 < 1;
    things.filter(isAfter).forEach(put2);
    paint.drop -= high;
    him({
      // Each step begins with him as the one before left him, and so the first with him just standing there.
      look: (p > 0 ? leg.is.look : leg.was.look) ?? rests,
      ex: its("ex"),
      ey: its("ey"),
      left: its("left"),
      right: its("right"),
      feet: [its("foot0"), its("foot1"), its("foot2"), its("foot3")],
      lean: its("lean"),
      dx: its("walk"),
      squash: squash2,
      ...mouth > 0 && { mouth: [mouth, 37] }
    });
    paint.drop += high;
    things.filter((one2) => !isAfter(one2)).forEach(put2);
  };
  return { lasts, still: clearest(act, legs2), draw };
};
var clearest = ({ things }, legs2) => {
  const [FROM4, TO, TALL7] = [-7, 37, 32];
  const seen = ({ x, y, here }, thing2) => {
    const [wide, high] = [thing2?.picture[0]?.length ?? 0, thing2?.picture.length ?? 0];
    const low = thing2?.isOnHead === true ? y + 20 : y;
    return here === 0 ? 0 : Math.max(0, Math.min(TO, x + wide) - Math.max(FROM4, x)) * Math.max(0, Math.min(TALL7, low + high) - low);
  };
  const worth = legs2.map(({ is, from, takes: takes2 }) => ({
    at: from + takes2,
    is: Object.entries(is.things).reduce((sum, [name, one2]) => sum + seen(one2, things[name]), 0) + Object.values(is.pose).reduce((sum, one2) => sum + Math.abs(one2), 0)
  }));
  return Math.max(0, worth.reduce((best, one2) => one2.is > best.is ? one2 : best, { at: 1, is: -1 }).at - 0.1);
};
var SMILES = 23;
var KINDS = {
  waiting: {
    kind: IDLE,
    make: (id, act) => {
      const { lasts, still, draw } = player(act);
      return { id, name: act.name, lasts, still, draw };
    }
  },
  finished: {
    kind: CHEER,
    make: (id, act) => {
      const { lasts, still, draw } = player(act);
      return { id, name: act.name, lasts, still, draw: (t) => t < lasts ? draw(t) : him({ look: t < SMILES ? "happy" : "open" }) };
    }
  }
};
playsWith(player);
var teach = (acts2, isKept = false) => {
  const all2 = Object.entries(acts2);
  const { waiting: waiting2, finished } = KINDS;
  addOwn(waiting2.kind, all2.flatMap(([id, act]) => act.when === "waiting" ? [waiting2.make(id, act)] : []), isOwn, isKept);
  addOwn(finished.kind, all2.flatMap(([id, act]) => act.when === "finished" ? [finished.make(id, act)] : []), isOwn, isKept);
};

// ../busy-clawd/hooks/tailor.ts
var drawn = (rows, colors) => pictureIn(rows, (letter2) => inkOf(letter2, colors) ?? INK);
var wideOf2 = (rows) => rows[0]?.length ?? 0;
var nothing = () => void 0;
var mostOf = (rows) => {
  const many = /* @__PURE__ */ new Map();
  for (const letter2 of rows.join("").replaceAll(".", "")) many.set(letter2, (many.get(letter2) ?? 0) + 1);
  return [...many].sort(([, one2], [, other2]) => other2 - one2)[0]?.[0] ?? "k";
};
var EYES = [[4, 5], [18, 19]];
var [REST, TALL4] = [4, 4];
var CHIN = 16;
var span = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
var outOf = (view) => view === void 0 ? Infinity : Math.max(0, (view[3] ?? 0) - REST) + Math.max(0, REST + TALL4 - view[2]);
var isAnyEdge = (view) => view !== void 0 && !(view[0] === 0 && view[1] === WIDE && (view[3] ?? 0) === 0 && view[2] === Infinity);
var holeIn = (rows, left, top) => {
  const isFree3 = (x, y) => (rows[y - top]?.[x - left] ?? ".") === ".";
  const around2 = (isRowFree, [first, last2], isColumnFree) => {
    const middle = [5, 6, 7, 8, 9].find(isRowFree);
    if (middle === void 0) return void 0;
    let [high, low] = [middle, middle + 1];
    while (high > 0 && isRowFree(high - 1)) high -= 1;
    while (low < CHIN && isRowFree(low)) low += 1;
    if (low - high < TALL4) return void 0;
    let [from, to] = [first, last2];
    while (from > 0 && isColumnFree(from - 1, high, low)) from -= 1;
    while (to < WIDE && isColumnFree(to, high, low)) to += 1;
    return [from, to, low === CHIN ? Infinity : low, high];
  };
  const open = around2((y) => span(6, 18).every((x) => isFree3(x, y)), [6, 18], (x, high, low) => span(high, low).every((y) => isFree3(x, y)));
  if (outOf(open) === 0) return isAnyEdge(open) ? open : void 0;
  const parted = around2((y) => EYES.every((eye) => eye.filter((x) => isFree3(x, y)).length >= (y < REST - 1 ? 2 : 1)), [EYES[0][0], EYES[1][1] + 1], (x, high, low) => {
    const at2 = Math.max(high, Math.min(REST, low - TALL4));
    return span(at2, at2 + TALL4).filter((y) => !isFree3(x, y)).length <= 1;
  });
  return outOf(parted) < outOf(open) ? parted : open;
};
var said = ([from, to, top, low]) => [from, to + 1, low + 1 >= CHIN ? Infinity : low + 1, top];
var viewOfHat = ({ picture: picture4, down, eyes: eyes2 }) => eyes2 === void 0 ? holeIn(picture4, Math.floor((WIDE - wideOf2(picture4)) / 2), down - picture4.length) : said(eyes2);
var viewOfClothes = ({ picture: picture4, up, eyes: eyes2 }) => eyes2 !== void 0 ? said(eyes2) : up === 0 ? void 0 : holeIn(picture4, (WIDE - wideOf2(picture4)) / 2, COLLAR2 - up) ?? [0, WIDE, Infinity];
var closed = (rows, down, view) => {
  const [from, to, , high = 0] = view ?? [0, WIDE, 0];
  const top = rows.length - down;
  const isHood = from > 0 && to < WIDE && high > 0;
  const left = Math.floor((WIDE - wideOf2(rows)) / 2);
  const hasStrand = view !== void 0 && high <= REST && span(REST, REST + TALL4).some((y) => span(EYES[0][1] + 1, EYES[1][0]).some((x) => (rows[top + y]?.[x - left] ?? ".") !== "."));
  if (!isHood && !hasStrand) return rows;
  const ink2 = mostOf(rows);
  const [{ index = 0, 0: { length: wide } } = { index: 0, 0: "" }] = [/[^.](.*[^.])?/.exec(rows[top] ?? "") ?? void 0];
  return rows.map((row, i) => i < top || /^\.*$/.test(row) ? row : isHood ? row.replace(/[^.].*[^.]/, (inside) => ink2.repeat(inside.length)) : `${".".repeat(index)}${ink2.repeat(wide)}`.padEnd(row.length, "."));
};
var hatFrom = (name, colors, hat3) => {
  const { picture: picture4, back, down } = hat3;
  const left = Math.floor((WIDE - wideOf2(picture4)) / 2);
  const top = down - picture4.length;
  const view = viewOfHat(hat3);
  const [front, behind2] = [drawn(picture4, colors), drawn(back ?? closed(picture4, down, view), colors)];
  return { name, icon: nothing, draw: (x, y) => (isBack() ? behind2 : front)(x + left, y + top), ...view !== void 0 && { view } };
};
var STRETCHED = 24;
var longer = (rows) => [...rows, ...Array(STRETCHED).fill(rows[rows.length - 1] ?? "")];
var clothesFrom = (name, colors, garment) => {
  const { picture: picture4, back, up, sleeves: sleeves2 } = garment;
  const out = (wideOf2(picture4) - WIDE) / 2;
  const top = COLLAR2 - up;
  const isWhite = (letter3) => letter3 === "w" && inkOf("w", colors) === PAPER;
  const cut = (rows, from, to) => longer(rows).map((row) => row.slice(from, to).replaceAll("w", isWhite("w") ? "W" : "w"));
  const body2 = cut(picture4, out, out + WIDE);
  const front = drawn(body2, colors);
  const [before, after2] = [drawn(cut(picture4, 0, out), colors), drawn(cut(picture4, out + WIDE, out * 2 + WIDE), colors)];
  const side = body2.some((row) => row.includes(".")) ? "." : mostOf(picture4.map((row) => `${row[out] ?? ""}${row[out + WIDE - 1] ?? ""}`));
  const its = back ?? [side.repeat(out * 2 + WIDE)];
  const behind2 = drawn(cut(its, out, out + WIDE), colors);
  const whites = (rows) => [out, out + WIDE - 1].map((at2, side2) => ({ side: side2, pieces: piecesIn(longer(rows).map((row) => isWhite(row[at2]) ? "l" : ".")) }));
  const [edges, edgesBehind] = [whites(picture4), whites(its)];
  const hemOf = (rows) => piecesIn([[...(rows[rows.length - 1] ?? "").slice(out, out + WIDE)].map((letter3) => isWhite(letter3) ? "l" : ".").join("")]);
  const [hem, hemBehind] = [hemOf(picture4), hemOf(its)];
  const [{ [out]: edge2 = "." } = "."] = picture4;
  const letter2 = sleeves2 ?? (edge2 === "." ? "" : edge2);
  const arm = letter2 === "" ? void 0 : sleeve(isWhite(letter2) ? "w" : "W", void 0, inkOf(letter2, colors));
  const view = viewOfClothes(garment);
  return {
    name,
    icon: nothing,
    ...arm !== void 0 && { arm },
    ...view !== void 0 && { view },
    body: (x, y, h) => {
      if (out > 0) {
        within(x - out, y + top, x + WIDE + out, y + h, () => {
          before(x - out, y + top);
          after2(x + WIDE, y + top);
        });
      }
      within(x, y + top, x + WIDE, y + h, () => {
        if (paint.turned !== 0) behind2(x, y + top);
        if (!isBack()) front(x + paint.turned, y + top);
        (paint.turned === 0 ? hem : hemBehind).forEach((one2) => put(x + one2.x, y + h - thin(), one2.w, thin(), LINE));
        if (out > 0) return;
        (paint.turned === 0 ? edges : edgesBehind).forEach(({ side: side2, pieces }) => pieces.forEach((one2) => put(side2 === 0 ? x : x + WIDE - thin(), y + top + one2.y, thin(), one2.h, LINE)));
      });
    }
  };
};
var APART3 = 14;
var accessoryFrom = (name, colors, { on, picture: picture4, down }) => {
  const [wide, high] = [wideOf2(picture4), picture4.length];
  const all2 = drawn(picture4, colors);
  const its = { name, icon: nothing };
  switch (on) {
    case "eyes": {
      const half4 = Math.ceil(wide / 2);
      const [left, right] = [drawn(picture4.map((row) => row.slice(0, half4)), colors), drawn(picture4.map((row) => row.slice(half4)), colors)];
      const top = 2 + down - Math.floor(high / 2);
      return {
        ...its,
        // Lower than that it is where he opens his mouth.
        ...top + high > 7 && { isOnMouth: true },
        face: (x, y, gap2) => {
          const at2 = x + APART3 / 2 + 1 - Math.floor(wide / 2);
          left(at2, y + top);
          right(at2 + half4 + gap2 - APART3, y + top);
        }
      };
    }
    case "nose":
      return { ...its, isOnMouth: true, face: (x, y, gap2) => all2(Math.round(x + gap2 / 2 + 1 - wide / 2), y + 4 + down) };
    case "neck": {
      const left = Math.floor((WIDE - wide) / 2);
      return { ...its, ...NECK, view: [0, WIDE, COLLAR2 - 1 + Math.min(0, down)], body: (x, y) => onFront(x, (at2) => all2(at2 + left, y + COLLAR2 - 1 + down)) };
    }
    case "hand": {
      const left = Math.round(-2 - wide / 2);
      return { ...its, view: [Math.max(0, left + wide), WIDE, Infinity], isHeld: true, over: (x, _, floor) => all2(x + left, floor - high + down) };
    }
    case "back": {
      const mirrored = drawn(picture4.map((row) => [...row].reverse().join("")), colors);
      return {
        ...its,
        body: (x, y) => {
          all2(x - wide, y + 1 + down);
          mirrored(x + WIDE, y + 1 + down);
        }
      };
    }
  }
};
var light = (color) => [1, 3, 5].reduce((sum, i, at2) => sum + parseInt(color.slice(i, i + 2), 16) * ([0.3, 0.59, 0.11][at2] ?? 0), 0);
var seenIn = ({ colors, hat: hat3, clothes: clothes3, accessory }) => {
  const layer = (rows, left, top) => (x, y) => {
    const letter2 = rows?.[y - top]?.[x - left] ?? ".";
    return letter2 === "." ? void 0 : inkOf(letter2, colors);
  };
  const middle = (rows = []) => Math.floor((WIDE - wideOf2(rows)) / 2);
  const { on, picture: worn2 = [], down = 0 } = accessory ?? {};
  const onFace = layer(on === "eyes" || on === "nose" ? worn2 : void 0, middle(worn2), REST + down + (on === "eyes" ? 2 - Math.floor(worn2.length / 2) : 4));
  const onHead = layer(hat3?.picture, middle(hat3?.picture), (hat3?.down ?? 0) - (hat3?.picture.length ?? 0));
  const onBody = layer(clothes3?.picture, middle(clothes3?.picture), COLLAR2 - (clothes3?.up ?? 0));
  return (x, y) => onFace(x, y) ?? onHead(x, y) ?? onBody(x, y) ?? CLAY;
};
var DARK = 85;
var MINI = { wide: 24, high: 22 };
var hintsForCharacter = (colors, { pictures, animations, clawd }) => {
  const shown = new Set([animations ?? {}, clawd ?? {}].flatMap((its2) => Object.values(its2).flatMap((steps2) => steps2?.map(({ show: show2 }) => show2) ?? [])));
  const unused = Object.keys(pictures).slice(1).filter((name) => !shown.has(name));
  const [its = []] = Object.values(pictures);
  const [wide, high] = [wideOf2(its), its.length];
  const all2 = its.join("").replaceAll(".", "");
  const shows = [...all2].filter((letter2) => light(inkOf(letter2, colors) ?? INK) >= 45).length / all2.length;
  return [
    ...high < MINI.high * 0.6 || wide < MINI.wide * 0.6 ? [`It is small next to the others: a mini is about ${MINI.wide} wide and ${MINI.high} high.`] : [],
    ...shows < 0.2 ? ['Nearly all of it is black, which is gone on a dark screen: "k" is dark and still shows.'] : [],
    ...unused.length > 0 ? [`${unused.map((name) => `“${name}”`).join(", ")} ${unused.length === 1 ? "is" : "are"} never shown.`] : [],
    ...animations !== void 0 && (animations.done === void 0 || animations.failed === void 0) ? ["Nothing tells how its work ended: give it “done” and “failed”."] : []
  ];
};
var hintsFor = (costume) => {
  const { colors, hat: hat3, clothes: clothes3, accessory, character } = costume;
  if (character !== void 0) return hintsForCharacter(colors, character);
  const at2 = seenIn(costume);
  const isLost = ([from, to]) => {
    const beside3 = Array.from({ length: TALL4 }, (_, i) => REST + i).flatMap((y) => [at2(from - 1, y), at2(to + 1, y)]);
    return beside3.filter((color) => light(color) < DARK).length > beside3.length / 2;
  };
  const high = Math.max(0, ...[hat3 && viewOfHat(hat3), clothes3 && viewOfClothes(clothes3)].map((view) => view?.[3] ?? 0));
  const all2 = [hat3, clothes3, accessory].flatMap((part) => part?.picture.join("").replaceAll(".", "") ?? "").join("");
  const most = [...new Set(all2)].sort((one2, other2) => all2.split(other2).length - all2.split(one2).length)[0] ?? "k";
  return [
    ...EYES.some(isLost) ? ["His eyes are dark, and so is what is on both sides of them: leave a hole there, or make it light."] : [],
    ...high > REST + 1 ? [`His eyes are pushed down to row ${high}, where the first room for them is. Leave columns 4, 5, 18 and 19 free from row ${REST} on, or say where they may be with "eyes".`] : [],
    ...light(inkOf(most, colors) ?? INK) < 45 ? ['Most of it is nearly black, which is gone on a dark screen: "k" is dark and still shows.'] : [],
    ...hat3 !== void 0 && wideOf2(hat3.picture) < 10 && hat3.picture.length < 4 ? ["The hat is very small: he is drawn about 50 screen pixels wide, so few and large shapes work best."] : []
  ];
};
var RACKS = { hat: [HATS, WARDROBE.hat], clothes: [CLOTHES, WARDROBE.clothes], accessory: [ACCESSORIES, WARDROBE.accessory] };
var hangUp = (costumes) => {
  ;
  [...Object.values(RACKS).flat(), CAPS, CHARACTERS].forEach((rack) => Object.keys(rack).filter(isOwn).forEach((id) => delete rack[id]));
  for (const [id, { name, colors, hat: hat3, clothes: clothes3, accessory, character, cap: cap2 }] of Object.entries(costumes)) {
    const put2 = (racks, thing2) => racks.forEach((rack) => rack[id] = thing2);
    if (hat3 !== void 0) put2(RACKS.hat, hatFrom(name, colors, hat3));
    if (clothes3 !== void 0) put2(RACKS.clothes, clothesFrom(name, colors, clothes3));
    if (accessory !== void 0) put2(RACKS.accessory, accessoryFrom(name, colors, accessory));
    if (character !== void 0) CHARACTERS[id] = characterFrom(name, colors, character);
    if (cap2 !== void 0) CAPS[id] = cap(name, cap2.his, cap2.mini, (letter2) => inCapitals(inkOf(letter2, colors) ?? CLAY));
  }
  refit();
};

// ../busy-clawd/hooks/crews.ts
var CREWS = {
  gentlemen: {
    name: "Gentleclawds",
    also: "gentlemen",
    him: { hat: "top", clothes: "suit", accessory: "monocleGlass" },
    minis: [
      { hat: "bowler", clothes: "suit", accessory: "moustache" },
      { hat: "top", clothes: "waistcoat" },
      { hat: "bowler", clothes: "tuxedo", accessory: "monoclePlain" },
      { hat: "straw", clothes: "waistcoat", accessory: "moustache" },
      { hat: "top", clothes: "tuxedo" }
    ]
  },
  builders: {
    name: "Clawd the Builder",
    also: "building site construction workers",
    him: { hat: "helmet", clothes: "builder", accessory: "hammer" },
    minis: [
      { hat: "helmet", clothes: "toolBelt", accessory: "hammer" },
      { hat: "helmet", clothes: "dungarees", accessory: "wrench" },
      { hat: "foreman", clothes: "foreman", accessory: "clipboard" },
      { hat: "helmet", clothes: "painter", accessory: "roller" },
      { hat: "welder", clothes: "welder", accessory: "torch" }
    ]
  },
  business: {
    name: "Serious Business",
    also: "suits office",
    him: { clothes: "business" },
    minis: [{ clothes: "navySuit" }, { clothes: "greySuit" }, { clothes: "brownSuit" }, { clothes: "greenSuit" }, { clothes: "burgundySuit" }]
  },
  hospital: {
    name: "Dr Clawd",
    also: "doctor nurses hospital",
    him: { hat: "mirror", clothes: "lab", accessory: "stethoscope" },
    minis: [
      { hat: "nurse", clothes: "scrubs" },
      { clothes: "scrubs", accessory: "surgical" },
      { hat: "nurse", clothes: "scrubs", accessory: "glasses" },
      { clothes: "lab", accessory: "badge" },
      { hat: "nurse", clothes: "scrubs", accessory: "surgical" }
    ]
  },
  kitchen: {
    name: "Let Him Cook",
    also: "kitchen chefs",
    him: { hat: "chef", clothes: "chef", accessory: "moustache" },
    minis: [
      { hat: "chef", clothes: "apron" },
      { hat: "egg", clothes: "chef" },
      { hat: "chef", clothes: "chef", accessory: "bandana" },
      { clothes: "tuxedo", accessory: "moustache" },
      { hat: "mushroom", clothes: "apron" }
    ]
  },
  pirates: {
    name: "Shiver Me Tokens",
    also: "pirates",
    him: { hat: "pirate", clothes: "breton", accessory: "patch" },
    minis: [
      { hat: "sailor", clothes: "breton" },
      { hat: "headscarf", clothes: "breton", accessory: "patch" },
      { hat: "sailor", clothes: "breton", accessory: "bandana" },
      { hat: "headscarf", clothes: "dungarees", accessory: "bird" },
      { hat: "sailor", clothes: "breton", accessory: "moustache" }
    ]
  },
  court: {
    name: "God Save the Clawd",
    also: "royal court king queen",
    him: { hat: "crown", clothes: "robe", accessory: "monocleChain" },
    minis: [
      { hat: "jester", accessory: "bell" },
      { hat: "bow", clothes: "robe" },
      { clothes: "tuxedo", accessory: "monoclePlain" },
      { hat: "crown", accessory: "medal" },
      { hat: "beret", clothes: "waistcoat" }
    ]
  },
  site: {
    name: "Builders (old)",
    him: { hat: "hard", clothes: "hivis", accessory: "pencil" },
    minis: [
      { hat: "hard", clothes: "dungarees" },
      { hat: "cone", clothes: "hivis" },
      { hat: "hard", clothes: "hivis", accessory: "shades" },
      { hat: "cap", clothes: "dungarees" },
      { hat: "hard", clothes: "dungarees", accessory: "moustache" }
    ]
  },
  wizards: {
    name: "Wizard school",
    him: { hat: "wizard", clothes: "wizard", accessory: "beard" },
    minis: [
      { hat: "wizard", clothes: "wizard" },
      { hat: "frog" },
      { hat: "wizard", clothes: "hoodie", accessory: "bird" },
      { hat: "cat", accessory: "whiskers" },
      { hat: "books", clothes: "wizard" }
    ]
  },
  workshop: {
    name: "Santa’s workshop",
    him: { hat: "santa", clothes: "santa", accessory: "beard" },
    minis: [
      { hat: "elf", clothes: "christmas" },
      { hat: "antlers", accessory: "redNose" },
      { hat: "elf", clothes: "dungarees" },
      { hat: "bow", clothes: "gift" },
      { hat: "elf", clothes: "christmas", accessory: "glasses" }
    ]
  },
  space: {
    name: "Space mission",
    him: { hat: "space", clothes: "space", accessory: "medal" },
    minis: [
      { hat: "space", clothes: "space" },
      { hat: "antennae", clothes: "scrubs" },
      { hat: "headphones", clothes: "space" },
      { hat: "space", clothes: "space", accessory: "badge" },
      { hat: "headphones", clothes: "waistcoat", accessory: "glasses" }
    ]
  },
  sheriff: {
    name: "Wild West",
    him: { hat: "cowboy", clothes: "sheriff", accessory: "bandana" },
    minis: [
      { hat: "cowboy", clothes: "dungarees" },
      { hat: "cow", clothes: "cow" },
      { hat: "cowboy", clothes: "waistcoat", accessory: "moustache" },
      { hat: "cowboy", accessory: "bandana" },
      { hat: "straw", clothes: "dungarees", accessory: "moustache" }
    ]
  },
  bees: {
    name: "Beehive",
    him: { hat: "crown", clothes: "bee", accessory: "wings" },
    minis: [
      { hat: "antennae", clothes: "bee", accessory: "wings" },
      { hat: "hard", clothes: "bee", accessory: "wings" },
      { hat: "flower" },
      { hat: "antennae", clothes: "bee", accessory: "glasses" },
      { hat: "bow", clothes: "bee", accessory: "wings" }
    ]
  },
  farm: {
    name: "Farm",
    him: { hat: "straw", clothes: "dungarees", accessory: "bandana" },
    minis: [
      { hat: "cow", clothes: "cow" },
      { hat: "pig", accessory: "snout" },
      { hat: "sheep", clothes: "fleece" },
      { hat: "hen", clothes: "fleece", accessory: "beak" },
      { hat: "cat", accessory: "whiskers" }
    ]
  },
  ducks: {
    name: "Mother duck",
    him: { hat: "headscarf", clothes: "duckling", accessory: "beak" },
    minis: [
      { clothes: "duckling", accessory: "beak" },
      { hat: "shell", clothes: "duckling", accessory: "beak" },
      { hat: "bow", clothes: "duckling", accessory: "beak" },
      { hat: "propeller", clothes: "duckling", accessory: "beak" },
      { hat: "flower", clothes: "duckling", accessory: "beak" }
    ]
  },
  halloween: {
    name: "Halloween",
    him: { hat: "pumpkin", clothes: "skeleton", accessory: "bat" },
    minis: [
      { clothes: "ghost" },
      { hat: "wizard", clothes: "gown" },
      { hat: "cat", clothes: "skeleton", accessory: "whiskers" },
      { hat: "pumpkin", accessory: "bat" },
      { hat: "bow", clothes: "ghost" }
    ]
  },
  newYear: {
    name: "New Year",
    him: { hat: "year", clothes: "glitter", accessory: "sparkler" },
    minis: [
      { hat: "party", accessory: "horn" },
      { hat: "clock", clothes: "tuxedo" },
      { hat: "top", clothes: "glitter", accessory: "sparkler" },
      { hat: "year", clothes: "waistcoat", accessory: "bowTie" },
      { hat: "bow", clothes: "glitter", accessory: "hearts" }
    ]
  },
  snow: {
    name: "Snowman and penguins",
    him: { hat: "top", clothes: "snowman", accessory: "scarf" },
    minis: [
      { clothes: "penguin", accessory: "beak" },
      { hat: "beanie", clothes: "penguin", accessory: "beak" },
      { hat: "headphones", clothes: "penguin", accessory: "beak" },
      { clothes: "penguin", accessory: "scarf" },
      { hat: "bow", clothes: "penguin", accessory: "beak" }
    ]
  },
  lab: {
    name: "Laboratory",
    him: { hat: "bulb", clothes: "lab", accessory: "glasses" },
    minis: [
      { clothes: "lab", accessory: "glasses" },
      { hat: "graduate", clothes: "lab" },
      { clothes: "lab", accessory: "snorkel" },
      { hat: "sprout", clothes: "lab" },
      { clothes: "lab", accessory: "moustache" }
    ]
  },
  football: {
    name: "Football team",
    him: { hat: "cap", clothes: "varsity", accessory: "moustache" },
    minis: [
      { hat: "headband", clothes: "football" },
      { hat: "ball", clothes: "football" },
      { clothes: "football" },
      { hat: "cap", clothes: "raincoat" },
      { hat: "beanie", clothes: "football" }
    ]
  },
  garden: {
    name: "Garden",
    him: { hat: "straw", clothes: "apron", accessory: "bird" },
    minis: [
      { hat: "flower", accessory: "cheeks" },
      { hat: "sprout", clothes: "strawberry" },
      { hat: "mushroom" },
      { hat: "antennae", clothes: "bee", accessory: "wings" },
      { hat: "sprout", clothes: "box" }
    ]
  },
  film: {
    name: "Film crew",
    him: { hat: "beret", clothes: "breton", accessory: "shades" },
    minis: [
      { hat: "clapper", clothes: "hoodie" },
      { hat: "headphones", clothes: "hoodie", accessory: "badge" },
      { clothes: "tuxedo", accessory: "shades" },
      { hat: "bow", accessory: "hearts" },
      { hat: "cap", accessory: "cinema" }
    ]
  },
  sleepover: {
    name: "Sleepover",
    him: { hat: "nightcap", clothes: "pyjamas", accessory: "cheeks" },
    minis: [
      { hat: "curlers", clothes: "bathrobe" },
      { clothes: "bear" },
      { hat: "sleepMask", clothes: "pyjamas" },
      { clothes: "dino", accessory: "teddy" },
      { hat: "nightcap", clothes: "night" }
    ]
  }
};

// ../busy-clawd/hooks/teams.ts
var SLOTS3 = ["hat", "clothes", "accessory"];
var [HE, NO_HIM, NO_MINI] = ["he", "is a character for the place of a mini and not for his: that takes “clawd” in its file", "is a character for his place and not for that of a mini: that takes “animations” in its file"];
var fileOf = (name, pack) => {
  const [file = "", other2 = pack] = name.split("/").reverse();
  return ownId(file, other2);
};
var bare = (name) => name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
var thingBy = (slot, name, pack) => {
  const rack = WARDROBE[slot];
  const file = fileOf(name, pack);
  return Object.hasOwn(rack, file) ? file : Object.entries(rack).find(([id, one2]) => !isOwn(id) && (bare(one2.name) === bare(name) || id === name))?.[0];
};
var CALLED = { hat: "no hat", clothes: "no clothes", accessory: "no accessory" };
var lookFor = (member, pack, isHim) => {
  if (typeof member === "string") {
    const id = fileOf(member, pack);
    if (Object.hasOwn(WARDROBE.character, id)) return (isHim ? hisCharacterOf : characterOf)({ character: id }) === void 0 ? { look: {}, missing: [`“${member}” ${isHim ? NO_HIM : NO_MINI}`] } : { look: { character: id }, missing: [] };
    const slots = SLOTS3.filter((slot) => Object.hasOwn(WARDROBE[slot], id));
    return { look: Object.fromEntries(slots.map((slot) => [slot, id])), missing: slots.length > 0 ? [] : [`there is no costume “${member}”`] };
  }
  const found2 = SLOTS3.map((slot) => ({ slot, name: member[slot], id: member[slot] === void 0 ? void 0 : thingBy(slot, member[slot], pack) }));
  return {
    look: Object.fromEntries(found2.flatMap(({ slot, id }) => id === void 0 ? [] : [[slot, id]])),
    missing: found2.flatMap(({ slot, name, id }) => name === void 0 || id !== void 0 ? [] : [`there is ${CALLED[slot]} “${name}”`])
  };
};
var gather2 = (teams) => {
  Object.keys(CREWS).filter(isOwn).forEach((id) => delete CREWS[id]);
  const missing = [];
  const all2 = Object.entries(teams).map(([id, { name, him: him3, minis }]) => {
    const dress2 = (member, who2) => {
      const { look, missing: its } = lookFor(member, packOf(id) ?? "", who2 === HE);
      its.forEach((says2) => missing.push({ id, says: `${says2}, so ${who2} ${Object.keys(look).length === 0 ? "has nothing on" : "goes without"}` }));
      return look;
    };
    const his2 = dress2(him3, HE);
    const looks = minis.map((mini, i) => dress2(mini, `mini ${i + 1}`));
    const at2 = (i) => looks[i % looks.length] ?? {};
    return [id, { name, him: his2, minis: [at2(0), at2(1), at2(2), at2(3), at2(4)] }];
  });
  all2.forEach(([id, crew]) => CREWS[id] = crew);
  return { teams: Object.fromEntries(all2), missing };
};

// characters/cat.json
var cat_default = '{\n"name": "Cat",\n"colors": {\n"g": "#e8a25c",\n"G": "#c67a38",\n"W": "#f7efe2",\n"K": "#3b2a22",\n"P": "#e88f8f"\n},\n"character": {\n"pictures": {\n"sit": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggKWKggggggKWKgggg.......",\n"....ggggKKKggggggKKKgggg.......",\n"....ggggKKKggggggKKKgggg.......",\n"....ggggKKKggggggKKKgggg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWWWWWWgggggg.......",\n".GGG.gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n"GGG.gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWggggWWWWWggg.......",\n"....gggWWWWWggggWWWWWggg......."\n],\n"swish": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggKWKggggggKWKgggg.......",\n"....ggggKKKggggggKKKgggg.......",\n"....ggggKKKggggggKKKgggg.......",\n"....ggggKKKggggggKKKgggg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"GG..ggggggWWWKKWWWgggggg.......",\n"GG..ggggggWWWWWWWWgggggg.......",\n"GGG..gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n".GGGgggggggWWWWWWggggggg.......",\n"..GGgggggggWWWWWWggggggg.......",\n"..GGgggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWggggWWWWWggg.......",\n"....gggWWWWWggggWWWWWggg......."\n],\n"blink": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggKKKKgggggKKKKgggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWWWWWWgggggg.......",\n".GGG.gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n"GGG.gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWggggWWWWWggg.......",\n"....gggWWWWWggggWWWWWggg......."\n],\n"left": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggKWKggggggKWKgggggg.......",\n"....ggKKKggggggKKKgggggg.......",\n"....ggKKKggggggKKKgggggg.......",\n"....ggKKKggggggKKKgggggg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWWWWWWgggggg.......",\n".GGG.gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n"GGG.gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWggggWWWWWggg.......",\n"....gggWWWWWggggWWWWWggg......."\n],\n"right": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggggKWKggggggKWKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"GG..ggggggWWWKKWWWgggggg.......",\n"GG..ggggggWWWWWWWWgggggg.......",\n"GGG..gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n".GGGgggggggWWWWWWggggggg.......",\n"..GGgggggggWWWWWWggggggg.......",\n"..GGgggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWggggWWWWWggg.......",\n"....gggWWWWWggggWWWWWggg......."\n],\n"type a": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggggKWKggggggKWKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWWWWWWgggggg.......",\n".GGG.gggggggggggggggggggggggWWW",\n".GG.gggggggWWWWWWgggggggggggWWW",\n"GGG.gggggggWWWWWWgggggggggggWWW",\n"GG..gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWgggggggggggg.......",\n"....gggWWWWWgggggggggggg......."\n],\n"type b": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggggKWKggggggKWKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWKKWWWgggggg.......",\n"..GGggggggWWWWWWWWgggggg.......",\n".GGG.gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n"GGG.gggggggWWWWWWggggggggggg...",\n"GG..gggggggWWWWWWgggggggggggWWW",\n"GG..gggggggWWWWWWgggggggggggWWW",\n"....gggggggWWWWWWggggggg....WWW",\n"....gggWWWWWgggggggggggg.......",\n"....gggWWWWWgggggggggggg......."\n],\n"type c": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggggKWKggggggKWKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggKKKggggggKKKgg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"GG..ggggggWWWKKWWWgggggg.......",\n"GG..ggggggWWWWWWWWgggggg.......",\n"GGG..gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n".GGGgggggggWWWWWWggggggggggg...",\n"..GGgggggggWWWWWWgggggggggggWWW",\n"..GGgggggggWWWWWWgggggggggggWWW",\n"....gggggggWWWWWWggggggg....WWW",\n"....gggWWWWWgggggggggggg.......",\n"....gggWWWWWgggggggggggg......."\n],\n"wash": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggKKKKgggggKKKKgggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggggWWWPPWWWWWWggg.......",\n"....ggggggWWWKKWWWWWWggg.......",\n"..GGggggggWWWKKWWWWWWggg.......",\n"..GGggggggWWWWWWWWWWWggg.......",\n".GGG.gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n"GGG.gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWgggggggggggg.......",\n"....gggWWWWWgggggggggggg......."\n],\n"wash b": [\n"...............................",\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggKKKKgggggKKKKgggg.......",\n"....gggggggggggggWWWWggg.......",\n"....ggggggWWWPPWWWWWWggg.......",\n"..GGggggggWWWKKWWWWWWggg.......",\n"..GGggggggWWWKKWWWWWWggg.......",\n".GGGggggggWWWWWWWggggggg.......",\n".GG.gggggggggggggggggggg.......",\n"GGG.gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWgggggggggggg.......",\n"....gggWWWWWgggggggggggg......."\n],\n"happy": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggKKgggggggKKggggg.......",\n"....gggKggKgggggKggKgggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"GG..ggggggWWWKKWWWgggggg.......",\n"GG..ggggggWWWWWWWWgggggg.......",\n"GGG..gggggggggggggggggg........",\n".GG.gggggggWWWWWWggggggg.......",\n".GGGgggggggWWWWWWggggggg.......",\n"..GGgggggggWWWWWWggggggg.......",\n"..GGgggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWggggWWWWWggg.......",\n"....gggWWWWWggggWWWWWggg......."\n],\n"paw a": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggWWWW....",\n"....gggggggggggggggggggWWWW....",\n"....gggggggggggggggggggWWWW....",\n"....ggggKKgggggggKKggggWWWW....",\n"....gggKggKgggggKggKgggggg.....",\n"....gggggggggggggggggggggg.....",\n"....ggggggWWWPPWWWgggggggg.....",\n"....ggggggWWWKKWWWgggggggg.....",\n"..GGggggggWWWKKWWWgggggggg.....",\n"..GGggggggWWWWWWWWgggggggg.....",\n".GGG.ggggggggggggggggggggg.....",\n".GG.gggggggWWWWWWggggggggg.....",\n"GGG.gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWgggggggggggg.......",\n"....gggWWWWWgggggggggggg......."\n],\n"paw b": [\n"....G..................G.......",\n"....GG................GG.......",\n"....GPG..............GPG.......",\n"....GPPGgGGggGGggGGgGPPG.......",\n"....gggggGGggGGggGGggggg.......",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.WWWW..",\n"....ggggKKgggggggKKggggg.WWWW..",\n"....gggKggKgggggKggKgggg.WWWW..",\n"....gggggggggggggggggggggWWWW..",\n"....ggggggWWWPPWWWggggggggg....",\n"....ggggggWWWKKWWWggggggggg....",\n"GG..ggggggWWWKKWWWggggggggg....",\n"GG..ggggggWWWWWWWWggggggggg....",\n"GGG..gggggggggggggggggggggg....",\n".GG.gggggggWWWWWWgggggggggg....",\n".GGGgggggggWWWWWWggggggg.......",\n"..GGgggggggWWWWWWggggggg.......",\n"..GGgggggggWWWWWWggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"....gggWWWWWgggggggggggg.......",\n"....gggWWWWWgggggggggggg......."\n],\n"sad": [\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"..GGGggggGGggGGggGGggggGGG.....",\n"...GGGgggGGggGGggGGggggGGG.....",\n"....gggggggggGGggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggKKKggggggKKKgggg.......",\n"....ggggKKKggggggKKKgggg.......",\n"....gggggggggggggggggggg.......",\n"....ggggggWWWPPWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"....ggggggWWWKKWWWgggggg.......",\n"....ggggggWWKKKKWWgggggg.......",\n"....gggggggggggggggggggg.......",\n"....gggggggWWWWWWggggggg.......",\n"GG..gggggggWWWWWWggggggg.......",\n"GGGGgggggggWWWWWWggggggg.......",\n".GGGgggggggWWWWWWggggggg.......",\n"....gggWWWWWggggWWWWWggg.......",\n"....gggWWWWWggggWWWWWggg......."\n],\n"asleep": [\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"....G............G.............",\n"....GG..........GG.............",\n"....GPG........GPG.............",\n"....ggggggggggggggGGGgggg......",\n"...gggggggggggggggGGGgggggg....",\n"...gggggggggggggggggggggggg....",\n"..gggggggggggggggggggggggggg...",\n"..gggggKKKKggKKKKggggggggggg...",\n"..gggggggggggggggggggggggggg...",\n"..gggggggWWPPWWgggGGGGGGGGGG...",\n"..gggggggWWWWWWgggGGGGGGGGWWW..",\n"..gggggggWWWWWWgggGGGGGGGGWWW..",\n"...gggggggggggggggggggggggWWW.."\n],\n"asleep b": [\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"....G............G.............",\n"....GG..........GG.............",\n"....GPG........GPG.............",\n"....ggggggggggggggGGGgggg......",\n"...gggggggggggggggGGGgggggg....",\n"...gggggggggggggggggggggggg....",\n"..gggggggggggggggggggggggggg...",\n"..gggggKKKKggKKKKggggggggggg...",\n"..gggggggggggggggggggggggggg...",\n"..gggggggWWPPWWgggGGGGGGGGGG...",\n"..gggggggWWWWWWgggGGGGGGGGGWWW.",\n"..gggggggWWWWWWgggGGGGGGGGGWWW.",\n"...ggggggggggggggggggggggggWWW."\n]\n},\n"animations": {\n"working": [\n{\n"repeat": 4,\n"steps": [\n{ "show": "type a", "takes": 3 },\n{ "show": "type b", "takes": 2 }\n]\n},\n{\n"repeat": 3,\n"steps": [\n{ "show": "type a", "takes": 3 },\n{ "show": "type c", "takes": 2 }\n]\n},\n{ "show": "right", "takes": 9 },\n{ "show": "blink", "takes": 2 },\n{\n"repeat": 3,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 2 }\n]\n},\n{ "show": "sit", "takes": 8 }\n],\n"message": [\n{ "show": "right", "takes": 7 },\n{ "show": "blink", "takes": 2 },\n{ "show": "right", "takes": 4 }\n],\n"clicked": [\n{\n"repeat": 3,\n"steps": [\n{ "show": "paw a", "takes": 3 },\n{ "show": "paw b", "takes": 3 }\n]\n},\n{ "show": "happy", "takes": 6 }\n],\n"done": [\n{ "show": "happy", "takes": 6, "jump": 7 },\n{ "show": "happy", "takes": 8 }\n],\n"failed": [\n{ "show": "sad", "takes": 20 }\n],\n"walks": [\n{ "show": "left", "takes": 3, "jump": 2 },\n{ "show": "swish", "takes": 3, "jump": 2 }\n]\n},\n"clawd": {\n"idle": [\n{ "show": "sit", "takes": 24 },\n{ "show": "swish", "takes": 6 },\n{ "show": "sit", "takes": 20 },\n{ "show": "blink", "takes": 2 },\n{ "show": "left", "takes": 14 },\n{ "show": "sit", "takes": 20 },\n{\n"repeat": 4,\n"steps": [\n{ "show": "wash", "takes": 3 },\n{ "show": "wash b", "takes": 3 }\n]\n},\n{ "show": "sit", "takes": 20 },\n{ "show": "right", "takes": 14 },\n{ "show": "blink", "takes": 2 },\n{ "show": "swish", "takes": 8 }\n],\n"working": [\n{\n"repeat": 4,\n"steps": [\n{ "show": "type a", "takes": 3 },\n{ "show": "type b", "takes": 2 }\n]\n},\n{\n"repeat": 3,\n"steps": [\n{ "show": "type a", "takes": 3 },\n{ "show": "type c", "takes": 2 }\n]\n},\n{ "show": "right", "takes": 9 },\n{ "show": "blink", "takes": 2 },\n{\n"repeat": 3,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 2 }\n]\n},\n{ "show": "sit", "takes": 8 }\n],\n"finish": [\n{ "show": "happy", "takes": 6, "jump": 8 },\n{ "show": "happy", "takes": 5, "jump": 5 },\n{ "show": "happy", "takes": 13 }\n],\n"thinking": [\n{ "show": "left", "takes": 14 },\n{ "show": "right", "takes": 14 },\n{ "show": "blink", "takes": 2 },\n{ "show": "swish", "takes": 6 },\n{ "show": "sit", "takes": 8 },\n{\n"repeat": 3,\n"steps": [\n{ "show": "wash", "takes": 3 },\n{ "show": "wash b", "takes": 3 }\n]\n}\n],\n"stuck": [\n{ "show": "sad", "takes": 30 },\n{ "show": "left", "takes": 10 }\n],\n"clicked": [\n{\n"repeat": 3,\n"steps": [\n{ "show": "paw a", "takes": 3 },\n{ "show": "paw b", "takes": 3 }\n]\n},\n{ "show": "happy", "takes": 8 }\n],\n"message": [\n{\n"repeat": 2,\n"steps": [\n{ "show": "type a", "takes": 3 },\n{ "show": "type b", "takes": 3 }\n]\n},\n{ "show": "right", "takes": 8 }\n],\n"sleeps": [\n{ "show": "asleep", "takes": 16 },\n{ "show": "asleep b", "takes": 16 }\n]\n}\n}\n}\n';

// characters/plant.json
var plant_default = '{\n"name": "Pot plant",\n"colors": {\n"g": "#3d8a50",\n"L": "#63b36b",\n"p": "#ee8fb4",\n"y": "#f2bd4b",\n"O": "#a8905a",\n"P": "#b57c8d",\n"T": "#c26a45",\n"t": "#a95736",\n"U": "#7d3d26",\n"K": "#2a1a14"\n},\n"character": {\n"pictures": {\n"stand": [\n"..............................",\n"..............................",\n".............pp...............",\n"............LppL..............",\n"............LLLL..............",\n"............LLLL..............",\n"............LLLL..............",\n"............LLLL..............",\n".............gg...............",\n".....LL......gg...............",\n".....LLLL....gg...............",\n"......LLLLL..gg.....LLL.......",\n".......LLLLgggg...LLLLL.......",\n".........gg..ggggLLLLL........",\n".............gg..LLL..........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"sway a": [\n"..............................",\n"..............................",\n"............pp................",\n"...........LppL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"............gg................",\n"....LL......gg................",\n"....LLLL....gg................",\n".....LLLLL..gg.....LLL........",\n"......LLLLggggg..LLLLL........",\n"........gg...gggLLLLL.........",\n".............gg.LLL...........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"sway b": [\n"..............................",\n"..............................",\n"..............pp..............",\n".............LppL.............",\n".............LLLL.............",\n".............LLLL.............",\n".............LLLL.............",\n".............LLLL.............",\n"..............gg..............",\n"......LL......gg..............",\n"......LLLL....gg..............",\n".......LLLLL..gg.....LLL......",\n"........LLLLgggg...LLLLL......",\n"..........gg.gg.ggLLLLL.......",\n".............gg...LLL.........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"blink": [\n"..............................",\n"..............................",\n".............pp...............",\n"............LppL..............",\n"............LLLL..............",\n"............LLLL..............",\n"............LLLL..............",\n"............LLLL..............",\n".............gg...............",\n".....LL......gg...............",\n".....LLLL....gg...............",\n"......LLLLL..gg.....LLL.......",\n".......LLLLgggg...LLLLL.......",\n".........gg..ggggLLLLL........",\n".............gg..LLL..........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttKKKKttttKKKKttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"left": [\n"..............................",\n"..............................",\n"............pp................",\n"...........LppL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"............gg................",\n"....LL......gg................",\n"....LLLL....gg................",\n".....LLLLL..gg.....LLL........",\n"......LLLLggggg..LLLLL........",\n"........gg...gggLLLLL.........",\n".............gg.LLL...........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....ttKKttttttKKtttttt.......",\n".....ttKKttttttKKtttttt.......",\n".....ttKKttttttKKtttttt.......",\n".....ttKKttttttKKtttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"right": [\n"..............................",\n"..............................",\n"..............pp..............",\n".............LppL.............",\n".............LLLL.............",\n".............LLLL.............",\n".............LLLL.............",\n".............LLLL.............",\n"..............gg..............",\n"......LL......gg..............",\n"......LLLL....gg..............",\n".......LLLLL..gg.....LLL......",\n"........LLLLgggg...LLLLL......",\n"..........gg.gg.ggLLLLL.......",\n".............gg...LLL.........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"type a": [\n"..............................",\n"..............................",\n".............pp...............",\n"............LppL..............",\n"............LLLL..............",\n"............LLLL..............",\n"............LLLL..............",\n"............LLLL..............",\n".............gg...............",\n".....LL......gg...............",\n".....LLLL....gg...............",\n"......LLLLL..gg...............",\n".......LLLLgggg...............",\n".........gg..gggggg...........",\n".............gg..gggggg.LLLL..",\n".............gg.......gLLLLLL.",\n".............gg........LLLLLLL",\n"....UUUUUUUUUUUUUUUUUUUU.LLLL.",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"type b": [\n"..............................",\n"..............................",\n".............pp...............",\n"............LppL..............",\n"............LLLL..............",\n"............LLLL..............",\n"............LLLL..............",\n"............LLLL..............",\n".............gg...............",\n".....LL......gg...............",\n".....LLLL....gg...............",\n"......LLLLL..gg...............",\n".......LLLLgggg...............",\n".........gg..gggggg...........",\n".............gg..ggggg........",\n".............gg...............",\n".............gg......gg.LLLL..",\n"....UUUUUUUUUUUUUUUUUUUULLLLL.",\n"...TTTTTTTTTTTTTTTTTTTTTTLLLLL",\n"...TTTTTTTTTTTTTTTTTTTTTTLLLL.",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....ttttttKKttttttKKtt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"flower": [\n"............pppp..............",\n".........pp.pppp.pp...........",\n".........ppppppppppp..........",\n"..........pppyypppp...........",\n"........ppppyyyypppp..........",\n"....LLL.ppppyyyypppp.LLL......",\n"....LLLL..pppyypppp.LLLL......",\n"....LLLLLpppppppppppLLLL......",\n".....LLLLpp.pppp.ppLLLL.......",\n"......LLLgg.pppp.ggLLL........",\n"........gggg.gg.gggg..........",\n".............gg...............",\n".............gg...............",\n".............gg...............",\n".............gg...............",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....ttttKKttttttKKtttt.......",\n".....tttKttKttttKttKttt.......",\n".....tttttttttttttttttt.......",\n".....ttttttttKKtttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"flower b": [\n"............pppp..............",\n".........pp.pppp.pp...........",\n".........ppppppppppp..........",\n"..........pppyypppp...........",\n"........ppppyyyypppp..........",\n"........ppppyyyypppp..........",\n"..........pppyypppp...........",\n".........ppppppppppp..........",\n".........pp.pppp.pp...........",\n".....LL.....pppp..............",\n".....LLLL....gg...............",\n"......LLLLL..gg.....LLL.......",\n".......LLLLgggg...LLLLL.......",\n".........gg..ggggLLLLL........",\n".............gg..LLL..........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....ttttKKttttttKKtttt.......",\n".....tttKttKttttKttKttt.......",\n".....tttttttttttttttttt.......",\n".....ttttttttKKtttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"glad": [\n"..............................",\n"..............................",\n"..............pp..............",\n".............LppL.............",\n".............LLLL.............",\n".............LLLL.............",\n".............LLLL.............",\n".............LLLL.............",\n"..............gg..............",\n"......LL......gg..............",\n"......LLLL....gg..............",\n".......LLLLL..gg.....LLL......",\n"........LLLLgggg...LLLLL......",\n"..........gg.gg.ggLLLLL.......",\n".............gg...LLL.........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....ttttKKttttttKKtttt.......",\n".....tttKttKttttKttKttt.......",\n".....tttttttttttttttttt.......",\n".....ttttttttKKtttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"glad b": [\n"..............................",\n"..............................",\n"............pp................",\n"...........LppL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"...........LLLL...............",\n"............gg................",\n"....LL......gg................",\n"....LLLL....gg................",\n".....LLLLL..gg.....LLL........",\n"......LLLLggggg..LLLLL........",\n"........gg...gggLLLLL.........",\n".............gg.LLL...........",\n".............gg...............",\n".............gg...............",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....ttttKKttttttKKtttt.......",\n".....tttKttKttttKttKttt.......",\n".....tttttttttttttttttt.......",\n".....ttttttttKKtttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"wilted": [\n"..............................",\n"..............................",\n"..............................",\n"..............................",\n"..............................",\n"..............................",\n"..............................",\n"..............................",\n"..............................",\n"..............gggggg..........",\n".............gggggggg.........",\n".............gg....gg.........",\n".............gg....gg.........",\n".........gggggg...OOOO........",\n".......LLL...gggggOOOO........",\n"......LLL....gg...OOOO........",\n"......LL.....gg...OPPO........",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....ttttKKttttttKKtttt.......",\n".....ttttKKttttttKKtttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttKKKKttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n],\n"asleep": [\n"..............................",\n"..............................",\n"..............................",\n"..............................",\n"............gggg..............",\n"............gggg..............",\n"............gggg..............",\n"............gggg..............",\n".............gg...............",\n".............gg...............",\n".............gg...............",\n".............gg...............",\n".............gg...............",\n".........gggggg...............",\n".......LLL...gggggg...........",\n"......LLL....gg...LLL.........",\n"......LL.....gg....LLL........",\n"....UUUUUUUUUUUUUUUUUUUU......",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n"...TTTTTTTTTTTTTTTTTTTTTT.....",\n".....UUUUUUUUUUUUUUUUUU.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttKKKKttttKKKKttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n".....tttttttttttttttttt.......",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........",\n"......tttttttttttttttt........"\n]\n},\n"animations": {\n"working": [\n{\n"repeat": 5,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 3 }\n]\n},\n{ "show": "right", "takes": 7 },\n{\n"repeat": 4,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 3 }\n]\n},\n{ "show": "blink", "takes": 2 },\n{ "show": "right", "takes": 9 }\n],\n"message": [\n{ "show": "right", "takes": 8 },\n{ "show": "blink", "takes": 2 }\n],\n"clicked": [\n{\n"repeat": 3,\n"steps": [\n{ "show": "glad", "takes": 3 },\n{ "show": "glad b", "takes": 3 }\n]\n},\n{ "show": "glad", "takes": 4 }\n],\n"done": [\n{ "show": "flower", "takes": 8, "jump": 4 },\n{ "show": "flower b", "takes": 10 }\n],\n"failed": [\n{ "show": "wilted", "takes": 20 }\n],\n"walks": [\n{ "show": "sway a", "takes": 3, "jump": 2 },\n{ "show": "sway b", "takes": 3, "jump": 2 }\n]\n},\n"clawd": {\n"idle": [\n{ "show": "stand", "takes": 26 },\n{ "show": "sway a", "takes": 8 },\n{ "show": "stand", "takes": 6 },\n{ "show": "sway b", "takes": 8 },\n{ "show": "stand", "takes": 24 },\n{ "show": "blink", "takes": 2 },\n{ "show": "stand", "takes": 20 },\n{ "show": "left", "takes": 12 },\n{ "show": "stand", "takes": 6 },\n{ "show": "right", "takes": 12 },\n{ "show": "blink", "takes": 2 }\n],\n"working": [\n{\n"repeat": 5,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 3 }\n]\n},\n{ "show": "right", "takes": 7 },\n{\n"repeat": 4,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 3 }\n]\n},\n{ "show": "blink", "takes": 2 },\n{ "show": "right", "takes": 9 }\n],\n"finish": [\n{ "show": "flower", "takes": 8, "jump": 5 },\n{ "show": "flower b", "takes": 10 },\n{ "show": "flower", "takes": 10 }\n],\n"thinking": [\n{ "show": "left", "takes": 12 },\n{ "show": "stand", "takes": 5 },\n{ "show": "right", "takes": 12 },\n{ "show": "blink", "takes": 2 },\n{ "show": "stand", "takes": 6 }\n],\n"stuck": [\n{ "show": "wilted", "takes": 40 },\n{ "show": "asleep", "takes": 4 }\n],\n"clicked": [\n{\n"repeat": 3,\n"steps": [\n{ "show": "glad", "takes": 3 },\n{ "show": "glad b", "takes": 3 }\n]\n},\n{ "show": "glad", "takes": 8 }\n],\n"message": [\n{\n"repeat": 3,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 2 }\n]\n},\n{ "show": "right", "takes": 8 }\n],\n"sleeps": [\n{ "show": "asleep", "takes": 60 }\n]\n}\n}\n}\n';

// characters/robot.json
var robot_default = '{\n"name": "Robot",\n"colors": {\n"s": "#c3cfd9",\n"S": "#9aa9b8",\n"K": "#566474",\n"D": "#26323d",\n"E": "#7fe3ec",\n"F": "#3f6f78",\n"o": "#f2bd4b",\n"G": "#7fd08a",\n"r": "#e0525c"\n},\n"character": {\n"pictures": {\n"stand": [\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDEEDDDDDDEEDDDDsss.....",\n"..sssDDDDEEDDDDDDEEDDDDsss.....",\n"..sssDDDDEEDDDDDDEEDDDDsss.....",\n"SSsssDDDDEEDDDDDDEEDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"blink": [\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDEEEEDDDDEEEEDDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"left": [\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDEEDDDDDDEEDDDDDDsss.....",\n"..sssDDEEDDDDDDEEDDDDDDsss.....",\n"..sssDDEEDDDDDDEEDDDDDDsss.....",\n"SSsssDDEEDDDDDDEEDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"right": [\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"SSsssDDDDDDEEDDDDDDEEDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"type a": [\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"SSsssDDDDDDEEDDDDDDEEDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsssSSSS.",\n"SSsssDDDDDDDDDDDDDDDDDDsssSSKKK",\n"KKKsssssssssssssssssssssss..KKK",\n"KKKsssssssssssssssssssssss..KKK",\n"KKKSSSSSSSSSSSSSSSSSSSSSSS.....",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"type b": [\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"SSsssDDDDDDEEDDDDDDEEDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsssSSSS.",\n"SSsssDDDDDDDDDDDDDDDDDDsssSSSS.",\n"KKKsssssssssssssssssssssss.....",\n"KKKsssssssssssssssssssssss..KKK",\n"KKKSSSSSSSSSSSSSSSSSSSSSSS..KKK",\n"..SSSSooooSSSSSSSSSSSSSSSS..KKK",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"happy": [\n"............GGGG...............",\n"............GGGG...............",\n"............GGGG...............",\n"............GGGG...............",\n".............KK................",\n".............KK................",\n"KKK..........KK..........KKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"SSssssssssssssssssssssssssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDEEDDDDDDEEDDDDsssSS...",\n"SSsssDDDEDDEDDDDEDDEDDDsssSS...",\n"SSsssDDDEDDEDDDDEDDEDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"..sssDDDDDDDEEEEDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"glad": [\n"............GGGG...............",\n"............GGGG...............",\n"............GGGG...............",\n"............GGGG...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDEEDDDDDDEEDDDDsss.....",\n"..sssDDDEDDEDDDDEDDEDDDsss.....",\n"..sssDDDEDDEDDDDEDDEDDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDEEEEDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"broken": [\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............KKKKrrr.........",\n".............KKKKKKrrr.........",\n".............KK....rrr.........",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDEDDEDDDDEDDEDDDsss.....",\n"..sssDDDDEEDDDDDDEEDDDDsss.....",\n"..sssDDDDEEDDDDDDEEDDDDsss.....",\n"SSsssDDDEDDEDDDDEDDEDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"off": [\n"...............................",\n"...............................",\n"...............................",\n"...............................",\n"...............KKKKKKK.........",\n".............KKKKKKKKK.........",\n".............KK....KKK.........",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"SSsssDDDFFFFDDDDFFFFDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"wave a": [\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n".............KK................",\n".............KK................",\n".............KK...........KKK..",\n"...ssssssssssssssssssssss.KKK..",\n"..ssssssssssssssssssssssssKKK..",\n"..ssssssssssssssssssssssssSS...",\n"..sssDDDDDDDDDDDDDDDDDDsssSS...",\n"..sssDDDDDDDDDDDDDDDDDDsssSS...",\n"..sssDDDDEEDDDDDDEEDDDDsssSS...",\n"..sssDDDEDDEDDDDEDDEDDDsssSS...",\n"..sssDDDEDDEDDDDEDDEDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDEEEEDDDDDDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsss.....",\n"KKKsssssssssssssssssssssss.....",\n"KKKsssssssssssssssssssssss.....",\n"KKKSSSSSSSSSSSSSSSSSSSSSSS.....",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"wave b": [\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n"............oooo...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss...KKK",\n"..ssssssssssssssssssssssss..KKK",\n"..ssssssssssssssssssssssss..KKK",\n"..sssDDDDDDDDDDDDDDDDDDsssSSS..",\n"..sssDDDDDDDDDDDDDDDDDDsssSSS..",\n"..sssDDDDEEDDDDDDEEDDDDsssSS...",\n"..sssDDDEDDEDDDDEDDEDDDsssSS...",\n"..sssDDDEDDEDDDDEDDEDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDEEEEDDDDDDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsss.....",\n"SSsssDDDDDDDDDDDDDDDDDDsss.....",\n"KKKsssssssssssssssssssssss.....",\n"KKKsssssssssssssssssssssss.....",\n"KKKSSSSSSSSSSSSSSSSSSSSSSS.....",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"think a": [\n"............EEEE...............",\n"............EEEE...............",\n"............EEEE...............",\n"............EEEE...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"SSsssDDDDDDEEDDDDDDEEDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n],\n"think b": [\n"............FFFF...............",\n"............FFFF...............",\n"............FFFF...............",\n"............FFFF...............",\n".............KK................",\n".............KK................",\n".............KK................",\n"...ssssssssssssssssssssss......",\n"..ssssssssssssssssssssssss.....",\n"..ssssssssssssssssssssssss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDDDDDDDDDDDDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"..sssDDDDDDEEDDDDDDEEDDsss.....",\n"SSsssDDDDDDEEDDDDDDEEDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"SSsssDDDDDDDDDDDDDDDDDDsssSS...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKssssssssssssssssssssssKKK...",\n"KKKSSSSSSSSSSSSSSSSSSSSSSKKK...",\n"..SSSSooooSSSSSSSSSSSSSSSS.....",\n"..SSSSSSSSSSSSSSSSSSSSSSSS.....",\n"....KKKKKKKK....KKKKKKKK.......",\n"....KssKKssK....KssKKssK.......",\n"....KssKKssK....KssKKssK.......",\n"....KKKKKKKK....KKKKKKKK......."\n]\n},\n"animations": {\n"working": [\n{\n"repeat": 6,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 2 }\n]\n},\n{ "show": "right", "takes": 6 },\n{\n"repeat": 4,\n"steps": [\n{ "show": "type b", "takes": 2 },\n{ "show": "type a", "takes": 2 }\n]\n},\n{ "show": "blink", "takes": 2 },\n{ "show": "right", "takes": 8 }\n],\n"message": [\n{ "show": "stand", "takes": 3, "jump": 3 },\n{ "show": "blink", "takes": 2 },\n{ "show": "right", "takes": 5 }\n],\n"clicked": [\n{\n"repeat": 3,\n"steps": [\n{ "show": "wave a", "takes": 3 },\n{ "show": "wave b", "takes": 3 }\n]\n},\n{ "show": "glad", "takes": 4 }\n],\n"done": [\n{ "show": "happy", "takes": 5, "jump": 6 },\n{ "show": "happy", "takes": 5, "jump": 4 },\n{ "show": "glad", "takes": 6 }\n],\n"failed": [\n{ "show": "broken", "takes": 3, "at": [ 1, 0 ]\n},\n{ "show": "broken", "takes": 3, "at": [ -1, 0 ]\n},\n{ "show": "broken", "takes": 2, "at": [ 0, 0 ]\n},\n{ "show": "off", "takes": 13 }\n],\n"walks": [\n{ "show": "right", "takes": 3 },\n{ "show": "stand", "takes": 3 }\n]\n},\n"clawd": {\n"idle": [\n{ "show": "stand", "takes": 34 },\n{ "show": "blink", "takes": 2 },\n{ "show": "stand", "takes": 30 },\n{ "show": "left", "takes": 12 },\n{ "show": "right", "takes": 12 },\n{ "show": "stand", "takes": 26 },\n{ "show": "blink", "takes": 2 },\n{ "show": "stand", "takes": 3 },\n{ "show": "blink", "takes": 2 },\n{ "show": "stand", "takes": 40 }\n],\n"working": [\n{\n"repeat": 6,\n"steps": [\n{ "show": "type a", "takes": 2 },\n{ "show": "type b", "takes": 2 }\n]\n},\n{ "show": "right", "takes": 6 },\n{\n"repeat": 4,\n"steps": [\n{ "show": "type b", "takes": 2 },\n{ "show": "type a", "takes": 2 }\n]\n},\n{ "show": "blink", "takes": 2 },\n{ "show": "right", "takes": 8 }\n],\n"finish": [\n{ "show": "happy", "takes": 5, "jump": 7 },\n{ "show": "happy", "takes": 5, "jump": 5 },\n{ "show": "glad", "takes": 14 }\n],\n"thinking": [\n{\n"repeat": 4,\n"steps": [\n{ "show": "think a", "takes": 4 },\n{ "show": "think b", "takes": 4 }\n]\n},\n{ "show": "blink", "takes": 2 },\n{\n"repeat": 2,\n"steps": [\n{ "show": "think a", "takes": 4 },\n{ "show": "think b", "takes": 4 }\n]\n},\n{ "show": "left", "takes": 8 }\n],\n"stuck": [\n{ "show": "broken", "takes": 3, "at": [ 1, 0 ]\n},\n{ "show": "broken", "takes": 3, "at": [ -1, 0 ]\n},\n{ "show": "broken", "takes": 4, "at": [ 0, 0 ]\n},\n{ "show": "off", "takes": 12 },\n{ "show": "broken", "takes": 12 }\n],\n"clicked": [\n{\n"repeat": 3,\n"steps": [\n{ "show": "wave a", "takes": 3 },\n{ "show": "wave b", "takes": 3 }\n]\n},\n{ "show": "glad", "takes": 6 }\n],\n"message": [\n{ "show": "type a", "takes": 3 },\n{ "show": "type b", "takes": 3 },\n{ "show": "type a", "takes": 3 },\n{ "show": "right", "takes": 8 }\n],\n"sleeps": [\n{ "show": "off", "takes": 60 }\n]\n}\n}\n}\n';

// crews.ts
var MORE = {
  // He is the umpire, in the white coat.
  cricket: {
    name: "Cricket match",
    him: { hat: "straw", clothes: "lab", accessory: "moustache" },
    minis: [
      { hat: "hard", clothes: "football" },
      { hat: "cap", clothes: "football" },
      { hat: "cap", clothes: "football", accessory: "shades" },
      { hat: "headband", clothes: "football" },
      { hat: "straw", clothes: "football", accessory: "medal" }
    ]
  },
  gym: {
    name: "Gym",
    him: { hat: "headband", clothes: "hero", accessory: "medal" },
    minis: [
      { hat: "headband", clothes: "karate" },
      { hat: "headphones", clothes: "hoodie" },
      { hat: "headband", clothes: "heart" },
      { hat: "cap", clothes: "varsity" },
      { hat: "headband", clothes: "football", accessory: "moustache" }
    ]
  },
  music: {
    name: "The band",
    him: { hat: "beret", clothes: "tuxedo", accessory: "shades" },
    minis: [
      { hat: "headphones", clothes: "hoodie" },
      { hat: "bowler", clothes: "waistcoat", accessory: "moustache" },
      { hat: "cowboy", clothes: "heart" },
      { hat: "headphones", clothes: "varsity", accessory: "shades" },
      { hat: "bow", clothes: "hawaii", accessory: "hearts" }
    ]
  },
  coding: {
    name: "Programmers",
    him: { hat: "headphones", clothes: "hoodie", accessory: "glasses" },
    minis: [
      { hat: "duck", clothes: "hoodie" },
      { hat: "beanie", clothes: "heart", accessory: "glasses" },
      { hat: "headphones", clothes: "pyjamas" },
      { hat: "propeller", clothes: "hoodie" },
      { hat: "cap", clothes: "waistcoat", accessory: "badge" }
    ]
  },
  travel: {
    name: "On holiday",
    him: { hat: "straw", clothes: "hawaii", accessory: "shades" },
    minis: [
      { clothes: "ring", accessory: "snorkel" },
      { hat: "umbrella", clothes: "hawaii" },
      { hat: "cap", clothes: "raincoat", accessory: "badge" },
      { hat: "straw", clothes: "melon" },
      { hat: "headscarf", clothes: "hawaii", accessory: "shades" }
    ]
  },
  exams: {
    name: "Exam week",
    him: { hat: "graduate", clothes: "gown", accessory: "glasses" },
    minis: [
      { hat: "books", clothes: "waistcoat", accessory: "glasses" },
      { hat: "graduate", clothes: "gown" },
      { hat: "bulb", clothes: "hoodie" },
      { hat: "books", clothes: "pyjamas" },
      { hat: "headband", clothes: "varsity", accessory: "pencil" }
    ]
  },
  diwali: {
    name: "Festival",
    him: { hat: "flower", clothes: "robe", accessory: "medal" },
    minis: [
      { hat: "bulb", clothes: "waistcoat" },
      { hat: "party", clothes: "gift" },
      { hat: "flower", clothes: "robe" },
      { hat: "bow", clothes: "gift" },
      { hat: "party", clothes: "waistcoat", accessory: "cheeks" }
    ]
  }
};
var CREWS2 = Object.assign(CREWS, MORE);

// own.ts
for (const [id, name, text] of [["robot", "Robot", robot_default], ["cat", "Cat", cat_default], ["plant", "Pot plant", plant_default]]) {
  let read;
  const its = () => {
    if (read === void 0) {
      const found2 = costumeFrom(text);
      read = "is" in found2 && found2.is.character !== void 0 ? characterFrom(name, found2.is.colors, found2.is.character) : { name };
    }
    return read;
  };
  CHARACTERS[id] = {
    name,
    get mini() {
      return its().mini;
    },
    get his() {
      return its().his;
    }
  };
}
var mayBe = (character, who2) => (who2 === 0 ? hisCharacterOf : characterOf)({ character }) !== void 0;
var SLOTS4 = ["hat", "clothes", "accessory", "character"];
var readAll = (files, from) => {
  const [all2, broken] = [[], []];
  const ids = /* @__PURE__ */ new Set();
  for (const { name: file, set = "", text } of files) {
    const id = ownId(file, set);
    const no2 = (says2) => void broken.push({ file: plain(file, 90), set, says: says2 });
    const found2 = text === null ? { wrong: "it can’t be read, or it is too long" } : from(text);
    if (!isOwn(id)) no2("its name may only have letters, digits, spaces, - and _ in it");
    else if (ids.has(id)) no2("there is another one with the same name");
    else if ("wrong" in found2) no2(found2.wrong);
    else {
      ids.add(id);
      all2.push({ file, set, id, is: found2.is });
    }
  }
  return { all: all2, broken };
};
var hang = (files) => {
  const { all: all2, broken } = readAll(files, (text) => wearableFrom(text));
  hangUp(Object.fromEntries(all2.flatMap(({ id, is }) => isTeam(is) ? [] : [[id, is]])));
  const { missing } = gather2(Object.fromEntries(all2.flatMap(({ id, is }) => isTeam(is) ? [[id, is]] : [])));
  const own = all2.map(({ file, set, id, is }) => ({
    file,
    set,
    id,
    name: is.name,
    isTeam: isTeam(is),
    slots: isTeam(is) ? [] : SLOTS4.filter((slot) => is[slot] !== void 0),
    says: isTeam(is) ? missing.filter((one2) => one2.id === id).map(({ says: says2 }) => says2) : hintsFor(is)
  }));
  return hung = { own, broken };
};
var hung = { own: [], broken: [] };
var hungNow = () => hung;
var learn = (files) => {
  const { all: all2, broken } = readAll(files, (text) => actFrom(text));
  teach(Object.fromEntries(all2.map(({ id, is }) => [id, is])), true);
  const before = taught?.own.map(({ id }) => id);
  taught = { own: all2.map(({ file, set, id, is }) => ({ file, set, id, name: is.name, when: is.when, says: hintsForAct(is) })), broken };
  fresh = before === void 0 ? [] : taught.own.filter(({ id, when }) => when === "waiting" && !before.includes(id)).map(({ id }) => id);
  return taught;
};
var taught;
var fresh = [];
var taughtNow = () => taught ?? { own: [], broken: [] };
var freshNow = () => {
  const [first] = fresh;
  fresh = [];
  return first;
};
var setOf = (id) => packOf(id) ?? "";
var isAct = (text) => /"(steps|when)"\s*:/.test(text) && !/"(hat|clothes|accessory|character|team)"\s*:/.test(text);
var slugOf = (name) => name.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40);
var readOwn = (text) => {
  const [from, to] = [text.indexOf("{"), text.lastIndexOf("}")];
  if (from === -1 || to < from) return { wrong: "there is no costume or animation in it" };
  const own = text.slice(from, to + 1);
  const kind = isAct(own) ? "animation" : "costume";
  const found2 = kind === "animation" ? actFrom(own) : wearableFrom(own);
  if ("wrong" in found2) return found2;
  const name = plain(found2.is.name, 60);
  return { kind, file: `${slugOf(name) || kind}.json`, text: own, name };
};
var setNamed = (name) => name.normalize("NFC").replace(/[^\p{L}\p{N} _-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 40).trim();
var fileNamed = (basename, other2) => /^[\p{L}\p{N} _-]{1,60}\.json$/iu.test(basename) ? basename.normalize("NFC").toLowerCase() : other2;
var isThere = (slot, id) => id === void 0 || Object.hasOwn(WARDROBE[slot], id);
var thereOf = (look) => SLOTS4.every((slot) => isThere(slot, look[slot])) ? look : Object.fromEntries(Object.entries(look).filter(([slot, id]) => isThere(slot, id)));
var there = (everyone) => {
  const [him3, a, b, c, d, e] = [everyone.him, ...everyone.minis].map(thereOf);
  return { him: him3 ?? {}, minis: [a ?? {}, b ?? {}, c ?? {}, d ?? {}, e ?? {}] };
};

// held.ts
var LANDED = 11;
var [UP, LEGS2] = [5, 3];
var drawn2 = (pose, up) => (look, origin, isBlinking) => {
  Object.assign(paint, { parts: [], origin: origin + LEFT, drop: -up, isBlinking, into: 1, lean: 0, shrug: 0, raised: [0, 0], dip: 0, turned: 0 });
  delete clicked.him;
  dress(look);
  him(pose);
  sew();
  dress();
  paint.drop = 0;
  return paint.parts;
};
var hangs = ({ t, by, speed, isLetGo, isAsleep }, isStill) => {
  const swing = isStill ? 0 : by;
  const kicks = isStill || isAsleep || Math.abs(speed) > 0.4 ? 0 : Math.sin(t / 4);
  const leg = (i) => -LEGS2 + Math.max(-2, Math.min(2, (i < 2 ? 1 : -1) * (kicks * 1.4 + swing * 0.35)));
  const arms = isAsleep ? 0 : isLetGo ? 9 : 5 + (isStill ? 0 : Math.round(Math.sin(t / 5)));
  const isStartled = t < 14 || isLetGo;
  return drawn2(
    {
      look: isAsleep ? "shut" : !isStartled && t > 90 && Math.abs(speed) < 0.4 ? "happy" : "open",
      ex: isAsleep ? 0 : Math.max(-3, Math.min(3, Math.round(isStartled ? 0 : speed * 2 || Math.sin(t / 22) * 2.4))),
      ey: isLetGo ? 1 : 0,
      left: arms,
      right: arms,
      feet: [leg(0), leg(1), leg(2), leg(3)],
      slid: [-swing, -swing, -swing, -swing],
      ...isStartled && !isAsleep && { mouth: [3, 38] }
    },
    UP
  );
};
var lands = ({ landed = 0, isAsleep }, down) => {
  const p = Math.min(1, landed / LANDED);
  const squash2 = landed <= 3 ? 7 : Math.round(7 * Math.cos((p - 0.27) * 5.4) * (1 - p) ** 1.2);
  return drawn2({ look: isAsleep || landed < 4 ? "shut" : "happy", squash: squash2, left: -Math.round(squash2 / 3), right: -Math.round(squash2 / 3), slid: squash2 > 3 ? [-1, -1, 1, 1] : [0, 0, 0, 0] }, -down);
};
var carried = (who2, { t, by, landed }, origin, down, isStill) => {
  Object.assign(paint, { parts: [], origin: origin + LEFT, drop: down, isBlinking: false, into: 1, lean: 0, shrug: 0, raised: [0, 0], dip: 0, turned: 0, window: void 0 });
  const up = landed !== void 0 ? Math.round(4 * Math.abs(Math.sin(landed / LANDED * Math.PI)) * (1 - landed / LANDED)) : UP;
  const acting = who2.has("clicked") && landed === void 0 && t < who2.lasts("clicked") * 3 ? { is: "clicked", t: t / 3, from: [0, 0] } : void 0;
  within(-LEFT, 0, WIDTH - LEFT, HEIGHT, () => who2.draw(INSTEAD_AT + (isStill || landed !== void 0 ? 0 : Math.round(-by)), HEIGHT - up, acting));
  paint.drop = 0;
  return paint.parts;
};

// petting.ts
var PETTED = { lingers: 24 };
var [LEAST2, FAR2, RESTS5] = [5, 26, 600];
var stroking = () => {
  let [last2, turned, way, turns, far, heardAt] = [0, 0, 0, 0, 0, Number.NEGATIVE_INFINITY];
  return {
    at: (x, now) => {
      if (now - heardAt > RESTS5) [last2, turned, way, turns, far] = [x, x, 0, 0, 0];
      heardAt = now;
      far += Math.abs(x - last2);
      last2 = x;
      const by = x - turned;
      if (way === 0 ? Math.abs(by) >= LEAST2 : by * way < 0 && Math.abs(by) >= LEAST2) {
        if (way !== 0) turns += 1;
        way = Math.sign(by);
        turned = x;
      } else if (by * way > 0) turned = x;
      return turns >= 1 && far >= FAR2;
    },
    stop: () => void (heardAt = Number.NEGATIVE_INFINITY)
  };
};
var [PINK2, FIRST3, EVERY2, LASTS3] = ["#e8607f", 10, 46, 36];
var HEART2 = [".xx.xx.", "xxxxxxx", "xxxxxxx", ".xxxxx.", "..xxx..", "...x..."];
var heart = (t, origin, drop, isStill) => {
  const u = isStill ? 12 : (t - FIRST3) % EVERY2;
  if (!isStill && (t < FIRST3 || u >= LASTS3)) return [];
  const size = isStill || u > 4 && u < LASTS3 - 6 ? 1 : 0.5;
  const [x, y] = [origin + LEFT + 41 + Math.round(Math.sin(u / 7) * 1.5), 24 - Math.round(u / LASTS3 * 14) + Math.max(0, drop)];
  return HEART2.flatMap((row, j) => [...row.matchAll(/x+/g)].map(({ 0: run, index }) => [x + 3.5 + (index - 3.5) * size, y + 3 + (j - 3) * size, run.length * size, size, PINK2])).filter(([, top]) => top >= 0 && top < 48);
};

// stand.ts
var STANDS3 = ["left", "centre", "right"];
var ARMS = [20, 52];
var MIDDLE = 36;
var NEXT2 = { stands: 64, sleeps: 88, sits: WIDTH + 6 };
var FROM2 = 17;
var GAP2 = 52;
var EDGE2 = 4;
var FREE = 10;
var BESIDE2 = 3;
var FURTHEST = 72;
var TALL5 = 27;
var LEFTMOST = 3;
var inARow = (room) => ({ stand: "right", left: 0, wide: WIDTH + room * HELPER_WIDTH, base: room * HELPER_WIDTH, aside: 0, shift: 0, lefts: Array.from({ length: room }, (_, i) => -(i + 1) * HELPER_WIDTH), rights: [], room });
var clash = (from, to, spots) => spots.find(([a, b]) => a < to && b > from);
var places = (from, way, end, most, spots) => {
  const found2 = [];
  let at2 = from;
  while (found2.length < most) {
    const x = way === 1 ? at2 : at2 - HELPER_WIDTH;
    if (way === 1 ? x + HELPER_WIDTH > end : x < end) break;
    const spot = clash(x, x + HELPER_WIDTH, spots);
    if (spot === void 0) found2.push(x);
    at2 = spot === void 0 ? at2 + way * HELPER_WIDTH : way === 1 ? spot[1] : spot[0];
  }
  return found2;
};
var planFor = ({ stand: stand2, width, unit, normal, isAtDesk, spots = [], greeting = null }) => {
  const [gap2, edge2] = [GAP2 * normal / unit, EDGE2 * normal / unit];
  const wide = width / unit;
  const last2 = wide - WIDTH - (isAtDesk ? edge2 : -(WIDTH - ARMS[1]) + edge2);
  const [mine, sits] = { left: [gap2 - ARMS[0], wide - WIDTH - edge2], centre: [wide / 2 - MIDDLE, wide - WIDTH - edge2], right: [wide - gap2 - ARMS[1], wide - WIDTH - Math.max(gap2 - (WIDTH - ARMS[1]), edge2)] }[stand2];
  const own = stand2 === "right" ? isAtDesk ? sits : mine : Math.max(-ARMS[0] + edge2, Math.min(mine, last2));
  let at2 = own;
  if (stand2 !== "right" && greeting && greeting[2] < TALL5 * unit && greeting[0] / unit - BESIDE2 < own + ARMS[1] && greeting[1] / unit + BESIDE2 > own + ARMS[0]) at2 = stand2 === "left" ? Math.max(-ARMS[0] + edge2, greeting[0] / unit - BESIDE2 - ARMS[1]) : Math.min(wide - edge2 - (isAtDesk ? WIDTH : ARMS[1]), greeting[1] / unit + BESIDE2 - ARMS[0]);
  const near2 = spots.map(([a, b]) => [a / unit - at2 - BESIDE2, b / unit - at2 + BESIDE2]);
  let aside = 0;
  if (stand2 !== "right") {
    for (let spot = clash(FROM2, WIDTH, near2); spot !== void 0; spot = clash(FROM2 + aside, WIDTH + aside, near2)) aside = Math.ceil(spot[1] - FROM2);
    if (at2 !== own || at2 + aside + WIDTH + edge2 > wide || (stand2 === "left" ? at2 + aside + MIDDLE > wide / 2 : aside > FURTHEST)) aside = 0;
  }
  const [toLeft, toRight] = [(stand2 === "right" ? sits - FREE : at2 - FREE) * -1, wide - at2 - FREE];
  const lefts = stand2 === "left" ? [] : places(0, -1, toLeft, MOST_HELPERS, near2);
  const rights = stand2 === "right" ? [] : places(aside + NEXT2.sits, 1, toRight, MOST_HELPERS, near2);
  if (stand2 === "centre") {
    rights.length = Math.min(rights.length, Math.max(MOST_HELPERS - LEFTMOST, MOST_HELPERS - lefts.length));
    lefts.length = Math.min(lefts.length, MOST_HELPERS - rights.length);
  }
  const base = Math.max(0, -Math.min(0, ...lefts));
  return { stand: stand2, left: (at2 - base) * unit, wide: base + Math.max(aside + WIDTH, ...rights.map((x) => x + HELPER_WIDTH)), base, aside, shift: at2 - own, lefts, rights, room: lefts.length + rights.length };
};
var closer = (isAtDesk, isAsleep) => NEXT2.sits - (isAtDesk ? NEXT2.sits : isAsleep ? NEXT2.sleeps : NEXT2.stands);
var isStand = (stand2) => STANDS3.includes(stand2);

// thoughts.ts
var FROM3 = 1e3;
var plainly2 = (word) => word.normalize("NFD").replace(/[^\p{L}]/gu, "").toLowerCase();
var WORD = { id: "word", title: "Thinking moves", when: "In a long think, and rather those that go with what the chat is about", mayBeNone: true, without: "He keeps to what he does when lost in thought.", turns: WORDBOOK.map(({ word, name }) => ({ id: plainly2(word), name })) };
var readWords = (how) => {
  const known2 = /* @__PURE__ */ new Map();
  wordsFrom((name) => {
    if (!known2.has(name)) known2.set(name, how(name));
    return known2.get(name) ?? null;
  });
};
var wordAt = (which) => {
  const one2 = sillyAt(FROM3 + which);
  return one2?.plays === void 0 ? void 0 : { lasts: one2.lasts, draw: one2.plays };
};
var SUITS2 = {
  kitchen: ["baking", "blanching", "caramelizing", "cooking", "flambeing", "frosting", "garnishing", "julienning", "onioning", "sauteing", "seasoning", "tempering", "zesting", "concocting"],
  garden: ["cultivating", "germinating", "photosynthesizing", "pollinating", "propagating", "sprouting", "unfurling", "contemplating"],
  farm: ["herding", "hatching", "galloping", "cultivating", "waddling"],
  ducks: ["waddling", "hatching", "nesting"],
  bees: ["pollinating", "photosynthesizing"],
  lab: ["concocting", "crystallizing", "ionizing", "nucleating", "osmosing", "quantumizing", "sublimating", "transmuting"],
  space: ["hyperspacing", "levitating", "warping", "beaming"],
  wizards: ["enchanting", "envisioning", "levitating", "transfiguring", "transmuting", "manifesting", "transmogrifying"],
  builders: ["architecting", "forging", "tinkering", "actualizing", "combobulating"],
  coding: ["computing", "gitifying", "processing", "deciphering", "bootstrapping", "generating"],
  music: ["beboppin", "composing", "grooving", "harmonizing", "synthesizing", "improvising", "jitterbugging", "vibing"],
  travel: ["gallivanting", "wandering", "schlepping", "meandering", "moseying", "spelunking", "zigzagging", "flowing"],
  exams: ["perusing", "philosophizing", "cogitating", "cerebrating", "osmosing", "calculating", "ideating"],
  gym: ["cerebrating", "scampering", "sockhopping", "pouncing", "swooping"],
  sheriff: ["moseying", "galloping", "herding"],
  film: ["actioning", "envisioning"],
  business: ["gesticulating", "determining", "deliberating", "processing", "considering", "scurrying"],
  gentlemen: ["newspapering", "puttering", "deliberating"],
  football: ["pouncing", "zigzagging", "scampering"],
  cricket: ["pouncing", "determining", "puttering"],
  sleepover: ["roosting", "vibing", "imagining"],
  diwali: ["beaming", "manifesting", "boogieing", "embellishing"],
  halloween: ["enchanting", "burrowing", "transfiguring", "spelunking"],
  workshop: ["embellishing", "tinkering", "manifesting"],
  newYear: ["boogieing", "shimmying", "embellishing", "jitterbugging"]
};
var suiting = (topic) => topic === null ? [] : SUITS2[topic] ?? [];
var [FITTING, ANY] = [0.65, 0.25];
var REMEMBERS2 = 24;
var lately = [];
var one = (of2, random) => {
  const last2 = lately.slice(-Math.min(REMEMBERS2, Math.floor(of2.length / 2)) || lately.length);
  const fresh2 = of2.filter((which) => !last2.includes(which));
  return (fresh2.length > 0 ? fresh2 : of2)[Math.floor(random() * (fresh2.length || of2.length))];
};
var nextThought = (act, chosen, topic = null, isSilly = true, random = Math.random) => {
  const old = isSilly ? SILLIES.flatMap((silly, i) => (act === "think" || silly.isAtDesk !== true) && isTicked(SILLY, silly, chosen) ? [i] : []) : [];
  const words2 = WORD.turns.flatMap((turn, i) => isTicked(WORD, turn, chosen) ? [FROM3 + i] : []);
  const its = suiting(topic);
  const fits2 = words2.filter((which2) => its.includes(WORD.turns[which2 - FROM3]?.id ?? ""));
  const from = fits2.length > 0 && random() < FITTING ? fits2 : old.length === 0 || words2.length > 0 && random() < ANY ? words2 : old;
  const which = from.length === 0 ? void 0 : one(from, random);
  if (which !== void 0) lately.push(which);
  if (lately.length > REMEMBERS2) lately.splice(0, lately.length - REMEMBERS2);
  return which;
};
var maybeThought = (dials, act, chosen, topic = null, random = Math.random) => sillyChance(dials) === 0 ? void 0 : nextThought(act, chosen, topic, random() < sillyChance(dials), random);

// ../busy-clawd/hooks/schedule.ts
var A_DAY = 864e5;
var MIDNIGHT = 24 * 60;
var dayOf = (year, month, date) => Date.UTC(year, month - 1, date) / A_DAY;
var dateOf = (day) => {
  const at2 = new Date(day * A_DAY);
  return { year: at2.getUTCFullYear(), month: at2.getUTCMonth() + 1, date: at2.getUTCDate() };
};
var weekdayOf = (day) => ((day + 4) % 7 + 7) % 7;
var HERE = {
  at: (ms) => {
    const at2 = new Date(ms);
    return { day: dayOf(at2.getFullYear(), at2.getMonth() + 1, at2.getDate()), minutes: at2.getHours() * 60 + at2.getMinutes() };
  },
  ms: (day, minutes) => {
    const { year, month, date } = dateOf(day);
    return new Date(year, month - 1, date, 0, minutes).getTime();
  }
};
var momentOf2 = (zone, day, minutes) => {
  const ms = zone.ms(day, minutes);
  const past = (at2) => {
    const wall = zone.at(at2);
    return (wall.day - day) * MIDNIGHT + wall.minutes - minutes;
  };
  let [before, after2] = [-Math.max(0, past(ms)), 0];
  while (after2 - before > 1) {
    const middle = Math.floor((before + after2) / 2);
    if (past(ms + middle * 6e4) < 0) before = middle;
    else after2 = middle;
  }
  return ms + after2 * 6e4;
};
var DAY_END = 48;
var EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
var daysIn = (month) => month === 2 ? 29 : [4, 6, 9, 11].includes(month) ? 30 : 31;
var yearly = (year, [month, date]) => Math.min(dayOf(year, month, date), dayOf(year, month + 1, 1) - 1);
var isAllDay = ({ from, to }) => from === 0 && to === DAY_END;
var datesFrom = (year, [first, last2]) => {
  const isOver = first[0] > last2[0] || first[0] === last2[0] && first[1] > last2[1];
  return [yearly(year, first), yearly(year + (isOver ? 1 : 0), last2)];
};
var isDay = ({ days, dates }, day) => {
  if (dates === void 0) return days.includes(weekdayOf(day));
  const { year } = dateOf(day);
  return [year - 1, year].some((one2) => {
    const [first, last2] = datesFrom(one2, dates);
    return first <= day && day <= last2;
  });
};
var isLong = (when) => when.dates !== void 0 && isAllDay(when);
var spanOf2 = (entry, day, zone) => ({
  entry,
  day,
  from: momentOf2(zone, day, entry.from * 30),
  to: momentOf2(zone, day + (entry.to <= entry.from ? 1 : 0), entry.to * 30)
});
var longSpanOf = (entry, year, dates, zone) => {
  const [first, last2] = datesFrom(year, dates);
  return { entry, day: first, from: momentOf2(zone, first, 0), to: momentOf2(zone, last2, MIDNIGHT) };
};
var spanAt = (entry, now, zone) => {
  if (!entry.isOn) return void 0;
  const { day } = zone.at(now);
  const { dates } = entry;
  const spans = dates !== void 0 && isLong(entry) ? [0, 1].map((ago) => longSpanOf(entry, dateOf(day).year - ago, dates, zone)) : [day, day - 1].filter((one2) => isDay(entry, one2)).map((one2) => spanOf2(entry, one2, zone));
  return spans.find(({ from, to }) => from <= now && now < to);
};
var skipOf = ({ entry, day }, now, zone = HERE) => ({ id: entry.id, day: isLong(entry) ? zone.at(now).day : day });
var isSkipped = ({ skipped }, span2, now, zone) => {
  const { id, day } = skipOf(span2, now, zone);
  return skipped.some((one2) => one2.id === id && one2.day === day);
};
var onNow = (table, now, zone) => {
  const all2 = table.entries.flatMap((entry) => spanAt(entry, now, zone) ?? []);
  return [...all2.filter(({ entry }) => entry.dates !== void 0), ...all2.filter(({ entry }) => entry.dates === void 0)];
};
var wearsAt = (table, now, zone = HERE) => {
  const all2 = onNow(table, now, zone);
  const { byHand } = table;
  const over = byHand && all2.find(({ entry, day }) => entry.id === byHand.id && day === byHand.day);
  if (byHand !== void 0 && over !== void 0) return { span: over, everyone: byHand.everyone, isByHand: true, waiting: [], skipped: [] };
  const skipped = all2.filter((span3) => isSkipped(table, span3, now, zone));
  const [span2, ...waiting2] = all2.filter((one2) => !skipped.includes(one2));
  return { ...span2 !== void 0 && { span: span2, everyone: span2.entry.everyone }, isByHand: false, waiting: waiting2, skipped };
};
var AHEAD = 8;
var edgesOf = (entry, now, zone) => {
  if (!entry.isOn) return [];
  const { day } = zone.at(now);
  const { dates } = entry;
  const years = [-1, 0, 1].map((more) => dateOf(day).year + more);
  const near2 = Array.from({ length: AHEAD + 2 }, (_, i) => day - 1 + i);
  const spans = dates !== void 0 && isLong(entry) ? years.map((year) => longSpanOf(entry, year, dates, zone)) : [...near2.filter((one2) => isDay(entry, one2)), ...dates === void 0 ? [] : years.map((year) => datesFrom(year, dates)[0])].map((one2) => spanOf2(entry, one2, zone));
  return [...spans.filter(({ from, to }) => from < to).flatMap(({ from, to }) => [from, to]), ...isLong(entry) ? [momentOf2(zone, day, MIDNIGHT)] : []].filter((ms) => ms > now);
};
var who = ({ span: span2, isByHand }) => span2 === void 0 ? "" : `${span2.entry.id}/${isByHand ? span2.day : ""}`;
var nextAt = (table, now, zone = HERE) => {
  const is = who(wearsAt(table, now, zone));
  const edges = [...new Set(table.entries.flatMap((entry) => edgesOf(entry, now, zone)))].sort((a, b) => a - b);
  for (const at2 of edges) {
    const then = wearsAt(table, at2, zone);
    if (who(then) !== is) return { at: at2, then };
  }
  return void 0;
};
var MOST_ENTRIES = 12;
var objectFrom = (kept) => typeof kept === "object" && kept !== null && !Array.isArray(kept) ? kept : {};
var listFrom = (kept) => Array.isArray(kept) ? kept : [];
var idIn = (kept) => objectFrom(kept).id;
var stepped = (kept, step2) => {
  const before = objectFrom(kept);
  const entries = listFrom(before.entries);
  const skipped = listFrom(before.skipped);
  const { byHand, ...rest } = before;
  const without2 = (id, isNow = false) => ({ ...rest, ...byHand !== void 0 && !isNow && idIn(byHand) !== id && { byHand }, skipped: skipped.filter((one2) => idIn(one2) !== id) });
  const isThis = (id) => (one2) => idIn(one2) === id;
  if (step2.is === "put") {
    const { entry } = step2;
    const isNew = !entries.some(isThis(entry.id));
    return { ...without2(entry.id, step2.isNow), entries: isNew ? [entry, ...entries] : entries.map((one2) => isThis(entry.id)(one2) ? entry : one2) };
  }
  if (step2.is === "gone") return { ...without2(step2.id), entries: entries.filter((one2) => !isThis(step2.id)(one2)) };
  if (step2.is === "first") return { ...before, entries: [...entries.filter(isThis(step2.id)), ...entries.filter((one2) => !isThis(step2.id)(one2))] };
  if (step2.is === "switched") return { ...without2(step2.id, step2.isNow), entries: entries.map((one2) => isThis(step2.id)(one2) ? { ...objectFrom(one2), isOn: step2.isOn } : one2) };
  if (step2.is === "dressed") return { ...before, byHand: step2.byHand };
  if (step2.is === "undressed") return { ...rest };
  if (step2.is === "skipped") return { ...before, skipped: [...skipped.filter((one2) => !isThis(step2.skip.id)(one2)), step2.skip] };
  if (step2.is === "unskipped") return { ...before, skipped: skipped.filter((one2) => !isThis(step2.skip.id)(one2)) };
  return before;
};
var isWhole = (n, from, to) => Number.isInteger(n) && n >= from && n <= to;
var dateFrom = (kept) => {
  const [month, date] = listFrom(kept);
  return isWhole(month, 1, 12) && isWhole(date, 1, daysIn(month)) ? [month, date] : void 0;
};
var entryFrom = (kept) => {
  const { id, isOn: isOn2, everyone, crew, from, to, days, dates } = objectFrom(kept);
  const [first, last2] = listFrom(dates).map(dateFrom);
  if (typeof id !== "string" || id === "" || id.length > 40 || !isWhole(from, 0, DAY_END - 1) || !isWhole(to, 1, DAY_END)) return [];
  const weekdays = EVERY_DAY.filter((day) => listFrom(days).includes(day));
  if (dates !== void 0 ? first === void 0 || last2 === void 0 : weekdays.length === 0) return [];
  const team = typeof crew === "string" && Object.hasOwn(CREWS, crew) ? CREWS[crew] : void 0;
  return [
    {
      id,
      isOn: isOn2 !== false,
      everyone: everyoneFrom(team ?? everyone),
      ...(team !== void 0 || typeof crew === "string" && isOwn(crew)) && { crew },
      from,
      to,
      days: weekdays,
      ...first !== void 0 && last2 !== void 0 && { dates: [first, last2] }
    }
  ];
};
var skipFrom = (kept) => {
  const { id, day } = objectFrom(kept);
  return typeof id === "string" && Number.isInteger(day) ? [{ id, day }] : [];
};
var NO_PLANS = { entries: [], skipped: [] };
var timetableFrom = (kept) => {
  const { entries, byHand, skipped } = objectFrom(kept);
  const [hand2] = skipFrom(byHand);
  return {
    entries: listFrom(entries).flatMap(entryFrom).filter(({ id }, i, all2) => all2.findIndex((other2) => other2.id === id) === i).slice(0, MOST_ENTRIES * 2),
    ...hand2 !== void 0 && { byHand: { ...hand2, everyone: everyoneFrom(objectFrom(byHand).everyone) } },
    skipped: listFrom(skipped).flatMap(skipFrom)
  };
};
var HOURS = [
  ["Morning", 12, 24],
  ["Afternoon", 24, 36],
  ["Evening", 36, 44],
  ["Night", 44, 12],
  ["All day", 0, DAY_END]
];
var DAYS2 = { every: EVERY_DAY, week: [1, 2, 3, 4, 5], weekend: [0, 6] };
var laterFrom = (from, by) => ((from + by) % DAY_END + DAY_END) % DAY_END;
var laterTo = (to, by) => laterFrom(to - 1, by) + 1;
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var WEEK = [1, 2, 3, 4, 5, 6, 0];
var two = (n) => String(n).padStart(2, "0");
var clockOf2 = (half4) => `${two(Math.floor(half4 / 2) % 24)}:${half4 % 2 === 0 ? "00" : "30"}`;
var timeOf2 = (half4) => half4 % DAY_END === 0 ? "midnight" : clockOf2(half4);
var hoursOf = (when) => isAllDay(when) ? "all day" : `${timeOf2(when.from)} to ${timeOf2(when.to)}`;
var dateText = ([month, date]) => `${date} ${MONTHS[month - 1]}`;
var isSet = (days, ...set) => days.length === set.length && set.every((day) => days.includes(day));
var weekText = (days) => {
  if (days.length === 7) return "Every day";
  if (isSet(days, 1, 2, 3, 4, 5)) return "Weekdays";
  if (isSet(days, 0, 6)) return "Weekends";
  const week = WEEK.filter((day) => days.includes(day));
  return week.length === 1 ? `${WEEKDAYS[week[0] ?? 0]}s` : week.map((day) => WEEKDAYS[day]?.slice(0, 3)).join(", ");
};
var whenText = (when) => {
  const { days, dates } = when;
  if (dates === void 0) return `${weekText(days)}, ${hoursOf(when)}`;
  const [first, last2] = [dateText(dates[0]), dateText(dates[1])];
  return `${first === last2 ? first : `${first} to ${last2}`}${isAllDay(when) ? "" : `, ${hoursOf(when)}`}`;
};
var dayText = (day, today) => {
  const { month, date } = dateOf(day);
  return day - today === 1 ? "tomorrow" : day - today < 7 ? WEEKDAYS[weekdayOf(day)] ?? "" : dateText([month, date]);
};
var minuteText = (minutes) => `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
var isSoon = (at2, now) => at2.day <= now.day || at2.day === now.day + 1 && at2.minutes < Math.max(1, now.minutes);
var untilText2 = (at2, now, zone = HERE) => {
  const [then, today] = [zone.at(at2), zone.at(now)];
  if (isSoon(then, today)) return then.minutes === 0 ? "midnight" : minuteText(then.minutes);
  return then.minutes === 0 ? `the end of ${dayText(then.day - 1, today.day)}` : `${dayText(then.day, today.day)} ${minuteText(then.minutes)}`;
};
var fromText = (at2, now, zone = HERE) => {
  const [then, today] = [zone.at(at2), zone.at(now)];
  if (isSoon(then, today)) return then.minutes === 0 ? "at midnight" : `at ${minuteText(then.minutes)}`;
  const day = dayText(then.day, today.day);
  const on = day === "tomorrow" ? day : `on ${day}`;
  return then.minutes === 0 ? on : `${on} at ${minuteText(then.minutes)}`;
};

// plans.ts
var last;
var outfitNow = (plan, picked, now) => {
  if (plan.entries.length === 0) return picked;
  const minute = Math.floor(now / 6e4);
  if (last?.plan !== plan || last.minute !== minute) last = { plan, minute, is: wearsAt(plan, now).everyone };
  return last.is ?? picked;
};
var isTwelve2 = { is: false };
var said2 = (text) => !isTwelve2.is ? text : text.replace(/\b(\d\d):(\d\d)\b/g, (_, hours, minutes) => `${Number(hours) % 12 || 12}:${minutes} ${Number(hours) < 12 ? "AM" : "PM"}`);
var PLANS2 = { clockOf: clockOf2, DAYS: DAYS2, daysIn, HOURS, laterTo, MONTHS, MOST_ENTRIES, NO_PLANS, skipOf, timetableFrom, WEEK, WEEKDAYS };
var TIMES = { when: (...of2) => said2(whenText(...of2)), until: (...of2) => said2(untilText2(...of2)), from: (...of2) => said2(fromText(...of2)) };

// ../busy-clawd/hooks/reels.ts
var through3 = (from, to, step2 = 1) => Array.from({ length: Math.floor((to - from) / step2 + 1e-3) + 1 }, (_, i) => from + i * step2);
var clearest2 = ({ still, lasts = 0 }) => still ?? lasts / 2;
var timed = (kind, which) => kind.turns[which] ?? { id: "", name: "" };
var along3 = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
var alone = frame.bind(void 0, "idle", 0, 0, void 0, void 0, 0);
var LEAST3 = 6;
var lively = (draw, lasts) => {
  const isAs = (one2, other2) => String(draw(one2)) === String(draw(other2));
  let [from, to] = [0, lasts];
  while (from + 1 < to && isAs(from + 1, 0)) from += 1;
  while (to - 1 > from && isAs(to - 1, lasts)) to -= 1;
  return to - from < LEAST3 ? through3(0, lasts) : through3(from, to);
};
var WORK = { act: "code", t: 45 };
var [CHANGED, ROUND4] = [52, 60];
var working = (which, t) => frame("code", t, which, { act: "code", t: t < CHANGED ? t : 0 }, void 0, 0, void 0, false, t < CHANGED ? {} : { cover: { from: { act: "code", t: CHANGED }, by: along3(t, CHANGED, ROUND4 - 1) } });
var MOUSE_ROUNDS = [62, 62, 70];
var DONE = [1, 3, 5, 7, 10, 15, 21, 28, 36];
var [EVERY_FEW, IS_DONE, SWARMS] = [20, 185, 258];
var swarms = /* @__PURE__ */ new Map();
var swarmAt = (way, n) => {
  if (!swarms.has(way)) {
    let swarm;
    swarms.set(way, through3(0, SWARMS).map((i) => swarm = swarmOn(swarm, { run: 1, way, done: DONE[Math.min(DONE.length - 1, Math.floor(i / EVERY_FEW))] ?? 0, ...i >= IS_DONE && { over: "done" } }, true, false)));
  }
  return swarms.get(way)?.[n];
};
var HANDS_FULL = through3(0, 4).map((id) => ({ id, age: 90 + id * 7 % 5 * 150, place: id }));
var [FROM_THE_FRONT, BESIDE3] = [COMPUTER.turns.findIndex(({ id }) => id === "behind"), LEFT + 42];
var [DOT4, THINKS_ON] = [8, 16];
var daft = (which, t) => {
  const { isAtDesk, lasts = 0 } = SILLY.turns[which] ?? {};
  return frame(isAtDesk === true ? "think" : "ponder", t, FROM_THE_FRONT, WORK, void 0, 0, void 0, false, t < lasts ? { silly: { which, t, into: 1 } } : {}).filter(([x]) => isAtDesk !== true || x < BESIDE3);
};
var messaging = (which, t) => {
  const { id: way = "", flies, lasts = 0 } = MESSAGE.turns[which] ?? {};
  const plane2 = { to: 0, t, flies: fliesFor(0), from: thrownFrom(computerAt(0).place, false), isDiving: false, place: 0 };
  const [how, came] = flies === true ? ["page", opensAt(plane2)] : ["face", ARRIVES];
  const isReading2 = t >= (flies === true ? landsAt(plane2) - 1.5 : came) && t < came + READS[how];
  const reads2 = { how, age: t - came, t: t - came };
  const isOver = t >= lasts;
  const over = flies === true ? 1 : isOver ? 1 - along3(t, lasts, lasts + COVERS) : along3(t, 0, COVERS);
  const show2 = { way, isGetting: false, age: t, t, over, isOver, to: 0, isSeen: true, isSent: t >= ARRIVES, ...flies !== true && t < TYPES3 && { keys: t } };
  return frame("code", 45, 0, WORK, { helpers: [{ id: 0, age: 60 + t, place: 0, ...isReading2 && { reads: reads2 } }], room: 1 }, 0, void 0, false, {
    isResting: true,
    ...(!isOver || flies !== true && over > 0) && { show: show2 },
    planes: flies === true && t < came ? [plane2] : []
  });
};
var [COVERS, TYPES3] = [2, 8];
var PAUSE = 6;
var letterAt2 = (way, isGetting, u) => {
  const one2 = { way, isGetting, age: 0, t: 0, over: 1 };
  const [from, open] = [isGetting ? COMES3 - 0.4 : -1.5, opens(one2)];
  const read = Math.max(0, Math.min(LEAST_READ, u - (open - from)));
  const age = u < open - from ? from + u : Math.max(open, from + u - LEAST_READ);
  const late2 = age - lastsFor(one2);
  return { ...one2, age, t: age, over: late2 > 0 ? Math.max(0, 1 - late2 / COVERS) : along3(u, 0, COVERS), isOver: late2 > 0, read, line: read };
};
var takes = (isGetting) => {
  const one2 = letterAt2("", isGetting, 0);
  return Math.ceil(lastsFor(one2) - one2.age + LEAST_READ + COVERS);
};
var [SENDS, GETS] = [takes(false), takes(true)];
var writing = (which, t) => {
  const way = LETTER.turns[which]?.id ?? "";
  const isGetting = t >= SENDS + PAUSE;
  const show2 = letterAt2(way, isGetting, isGetting ? t - SENDS - PAUSE : t);
  return frame("reply", 45, 2, WORK, void 0, 0, void 0, false, { isResting: true, ...show2.over > 0 && { show: show2 } });
};
var RESTING = ["nap", "spent", "bar"];
var CLOCK2 = { text: "16:05", gone: 0.5, up: 1 };
var [BREATH2, PAGE_OF_ZEDS, FIRST_ZED] = [STILL_ASLEEP - LIES, 11.5, 5];
var NIGHTCAP = [...through3(40, 63), ...through3(112, 151)];
var AT_THE_BAR = through3(24, 103);
var resting = (which, t) => frame(RESTING[which] ?? "nap", which === 0 ? LIES + t : t, 2, { act: "zeds", t: FIRST_ZED + t * 3 * PAGE_OF_ZEDS / BREATH2 }, void 0, 0, void 0, false, { clock: CLOCK2 });
var RESTS6 = [
  { moments: through3(0, BREATH2 - 1), rests: 0, still: 9 },
  { moments: NIGHTCAP, rests: 0, still: 47 },
  { moments: AT_THE_BAR, rests: 0, still: 39 }
];
var [EVERY3, FALLS4, IS_HIGH2, GOES2] = [5, 3.5, PAGES * 5, PAGES * 5 + 12];
var [PRINTED, SEES, NEXT3] = [48, 49, 72];
var [LET_IN, IS_BACK2] = [44, 58];
var [DRAWN, NEW_SHEET, SHEET3] = [68, 83, 400];
var trying2 = (which, t) => {
  const at2 = (scene, shown, trying3 = {}, cover) => frame(scene, t, 0, shown, void 0, 0, void 0, false, { isResting: true, trying: trying3, cover });
  switch (TRIAL.turns[which]?.id) {
    case "pile": {
      const [many, falls] = [Math.min(PAGES, Math.floor(t / EVERY3)), t % EVERY3 / FALLS4];
      const [high, isFalling] = [(many + (many < PAGES && falls >= 1 ? 1 : 0)) * PAGE, many < PAGES && falls < 1];
      const pile = { high, drop: (high + PAGE) * along3(t, GOES2, GOES2 + 4) ** 2, give: 0, ...isFalling && { falls } };
      return at2("read", { act: "read", t: 20 }, { pile });
    }
    case "page":
      return at2("think", WORK, t < SLIPS2 ? { page: { t }, minds: nods(t) } : {});
    case "mishap": {
      const red = t >= PRINTED ? { rounds: [0], by: along3(t, PRINTED, PRINTED + 2) } : void 0;
      const [now, isNext] = [{ act: "command", t: Math.min(t, ROUND4), ...red && { red } }, t > NEXT3];
      return at2("command", isNext ? { act: "command", t: 0 } : now, { minds: winces(t - SEES) }, isNext ? { from: now, by: along3(t, NEXT3, NEXT3 + 5) } : void 0);
    }
    case "lock": {
      const lock2 = { act: "lock", t: t < LET_IN ? Math.max(0, t - COVERS) : OPENS3 + Math.min(STAYS_OPEN, t - LET_IN) };
      return t < COVERS ? at2("lost", lock2, {}, { from: WORK, by: t / COVERS }) : t < IS_BACK2 ? at2("lost", lock2, { minds: atLock(lock2.t) }) : at2("lost", WORK, {}, { from: lock2, by: along3(t, IS_BACK2, IS_BACK2 + COVERS) });
    }
    default:
      return at2("think", { act: "plan", t: t < DRAWN ? t * 3 : t < NEW_SHEET ? DRAWN * 3 : SHEET3 - 1 - (NEW_SHEET + 4 - t) });
  }
};
var TRIALS2 = {
  pile: { moments: through3(0, GOES2 + 5), rests: 0, still: IS_HIGH2 + 2 },
  page: { moments: through3(0, 31), rests: 0, still: 6 },
  mishap: { moments: through3(0, NEXT3 + 5), rests: 0, still: SEES + 3 },
  lock: { moments: through3(0, IS_BACK2 + COVERS), rests: 2, still: 27 },
  plan: { moments: through3(0, NEW_SHEET + 4), rests: 0, still: DRAWN + 2 }
};
var [AT_WORK, ABOUT_HIM, HIMSELF] = [[LEFT, 0, 84, 48], [0, 0, 76, 48], [LEFT - 4, 12, 56, 36]];
var A_WHILE = { moments: through3(0, ROUND4 - 1), rests: 0, still: 0 };
var QUICK = 15;
var SMILED = 25;
var SMALL4 = 2 / 3;
var SHELVES = [
  {
    kind: COMPUTER,
    draw: working,
    reel: () => ({ moments: through3(0, ROUND4 - 1), rests: 0, still: 45 }),
    view: AT_WORK,
    sizes: [2, 4 / 3],
    row: { id: "laptop", view: AT_WORK, size: SMALL4 }
  },
  {
    kind: SILLY,
    draw: daft,
    reel: (which) => {
      const { lasts = 0 } = timed(SILLY, which);
      return { moments: through3(0, Math.ceil((lasts + THINKS_ON) / DOT4) * DOT4 - 1), rests: 0, still: clearest2(timed(SILLY, which)) };
    },
    view: [6, 0, 60, 48],
    sizes: [2, 4 / 3],
    row: { id: "blow", at: 20, view: [LEFT - 4, 0, 48, 48], size: SMALL4 }
  },
  {
    kind: CHEER,
    draw: (cheer, t) => frame("done", t, 0, void 0, void 0, 0, void 0, false, { cheer }),
    reel: (which) => {
      const { lasts = 0 } = timed(CHEER, which);
      return { moments: through3(0, Math.max(lasts + 1, SMILED), 10 / QUICK), rests: 4, still: clearest2(timed(CHEER, which)), pace: QUICK };
    },
    view: ABOUT_HIM,
    sizes: [2, 4 / 3],
    row: { id: "hops", view: HIMSELF, size: 1 }
  },
  {
    kind: IDLE,
    draw: (which, t) => alone({ which, t }),
    reel: (which) => ({ moments: lively((t) => alone({ which, t }), timed(IDLE, which).lasts ?? 0), rests: 2, still: clearest2(timed(IDLE, which)) }),
    view: ABOUT_HIM,
    sizes: [2, 4 / 3],
    row: { id: "book", view: HIMSELF, size: 1 }
  },
  {
    kind: ARRIVE,
    draw: (which, t) => alone(void 0, false, { arriving: { which, t } }),
    // There is a moment with nobody there before he comes. What is over in no time is followed by more of a rest: a round takes two seconds at least, or nobody could follow.
    reel: (which) => {
      const moments = [0, 0, 0, 0, ...through3(0, (timed(ARRIVE, which).lasts ?? 0) + 1, 2)];
      return { moments, rests: Math.max(6, 2 * QUICK + 1 - moments.length), still: clearest2(timed(ARRIVE, which)), pace: QUICK };
    },
    view: [9, 0, 54, 48],
    sizes: [2, 4 / 3],
    row: { id: "lift", view: [LEFT, 2, 48, 46], size: SMALL4 }
  },
  {
    kind: MESSAGE,
    draw: messaging,
    reel: (which) => ({ moments: through3(0, 38), rests: 0, still: clearest2(timed(MESSAGE, which)) }),
    view: [0, 0, 134, 48],
    sizes: [4 / 3, 1],
    row: { id: "plane", view: [0, 0, 134, 48], size: SMALL4 }
  },
  {
    kind: LETTER,
    draw: writing,
    reel: (which) => ({ moments: through3(0, SENDS + GETS + 2 * PAUSE), rests: 0, still: clearest2(timed(LETTER, which)) + 1.5 }),
    view: AT_WORK,
    sizes: [2, 4 / 3],
    row: { id: "walk", view: AT_WORK, size: SMALL4 }
  },
  {
    kind: MOUSE,
    draw: (way, t) => frame("mouse", t, 2, { act: "mouse", t, way }, void 0, 0, void 0, false, { mouse: seatFor(way) }),
    reel: (way) => ({ moments: through3(0, (MOUSE_ROUNDS[way] ?? ROUND4) - 1), rests: 0, still: clearest2(timed(MOUSE, way)) }),
    view: AT_WORK,
    sizes: [2, 4 / 3],
    row: { id: "pointer", view: AT_WORK, size: SMALL4 }
  },
  {
    kind: SPENT,
    draw: resting,
    reel: (which) => RESTS6[which] ?? A_WHILE,
    view: [0, 0, 96, 48],
    sizes: [2, 4 / 3],
    row: { id: "slump", view: [0, 0, 96, 48], size: SMALL4 }
  },
  {
    kind: SWARM,
    draw: (way, n) => frame("team", n / 3, 2, void 0, { helpers: HANDS_FULL, room: 0, most: 0, swarm: swarmAt(way, n) }),
    reel: () => ({ moments: through3(0, SWARMS, 3), rests: 2, still: 168 }),
    view: AT_WORK,
    sizes: [2, 4 / 3],
    row: { id: "ribbon", view: AT_WORK, size: SMALL4 }
  },
  {
    kind: TRIAL,
    draw: trying2,
    reel: (which) => TRIALS2[timed(TRIAL, which).id] ?? A_WHILE,
    view: [0, 0, 96, 48],
    sizes: [2, 4 / 3],
    row: { id: "pile", view: [0, 0, 96, 48], size: SMALL4 }
  }
];

// moves.ts
var HERE2 = {
  idle: { title: "Idles", when: "While he waits for you" },
  arrive: {},
  computer: {},
  silly: {},
  word: {},
  mouse: { when: "While Claude uses the mouse and the keyboard" },
  done: {},
  trial: { title: "What he notices", when: "While Claude works" },
  spent: { when: "While you are out of messages" }
};
var NOTICES = { page: "Your page comes up when you queue a message", mishap: "He winces when a step fails" };
var NOTICED2 = Object.fromEntries(Object.keys(NOTICES).map((id) => [`trial/${id}`, true]));
var PACE = 10;
var ownMove = (id) => {
  const its = taughtNow().own.find((one2) => one2.id === id);
  return its === void 0 ? {} : { file: its.file, set: its.set };
};
var WORDS = {
  id: WORD.id,
  title: WORD.title,
  when: WORD.when,
  mayBeNone: true,
  without: WORD.without ?? "",
  isMany: true,
  moves: WORD.turns.map(({ id, name }, which) => ({ id, name, which })),
  view: [0, 0, 76, HEIGHT],
  draw: (which, t) => {
    Object.assign(paint, { parts: [], origin: LEFT, drop: 0, isBlinking: false, window: void 0, into: 1, around: void 0, lean: 0, shrug: 0, raised: [0, 0], dip: 0, turned: 0 });
    dress({});
    wordAt(which)?.draw(t);
    sew();
    dress();
    return [...paint.parts];
  },
  reel: (which) => {
    const lasts = wordAt(which)?.lasts ?? 1;
    return { pace: PACE, moments: Array.from({ length: Math.ceil(lasts) }, (_, t) => t), still: Math.round(lasts * 0.55), rests: 4 };
  }
};
var shelvesNow = () => Object.entries(HERE2).flatMap(([id, { title, when }]) => {
  if (id === WORD.id) return [WORDS];
  const shelf = SHELVES.find(({ kind: kind2 }) => kind2.id === id);
  if (shelf === void 0) return [];
  const { kind, draw, view, reel } = shelf;
  const moves = kind.turns.flatMap((turn, which) => turn.isGone === true || id === "trial" && !(turn.id in NOTICES) ? [] : [{ id: turn.id, name: NOTICES[id === "trial" ? turn.id : ""] ?? turn.name, which, ...ownMove(turn.id) }]);
  return [{ id, title: title ?? kind.title, when: when ?? kind.when, mayBeNone: kind.mayBeNone === true, without: kind.without ?? "", moves, view, draw, reel: (which) => ({ pace: PACE, ...reel(which) }) }];
});
var kindOf = (id) => id === WORD.id ? WORD : SHELVES.find(({ kind }) => kind.id === id)?.kind;
var turnOf2 = (kind, id) => kind?.turns.find((turn) => turn.id === id);
var KEY = /^[a-z]+\/(?:[\w*-]{1,40}|own:(?:[\p{L}\p{N} _-]{1,60}\/)?[\p{L}\p{N} _-]{1,60})$/iu;
var MOST_KEPT = 600;
var movesFrom = (kept, knewWords = true) => ({
  ...NOTICED2,
  ...Object.fromEntries(Object.entries(Object(kept)).filter((one2) => KEY.test(one2[0]) && typeof one2[1] === "boolean").slice(0, MOST_KEPT)),
  // Whoever wanted nothing of that kind before there were any of these still doesn't.
  ...!knewWords && Object(kept)["silly/*"] === false && { "word/*": false }
});
var isMove = (kindId, id, chosen) => {
  const [kind, turn] = [kindOf(kindId), turnOf2(kindOf(kindId), id)];
  return kind !== void 0 && turn !== void 0 && (kindId === "trial" ? isTicked(kind, turn, chosen) : tickedOf(kind, chosen).includes(turn));
};
var tickMove = (kindId, id, chosen) => {
  const [kind, turn] = [kindOf(kindId), turnOf2(kindOf(kindId), id)];
  if (kind === void 0 || turn === void 0) return chosen;
  return kindId === "trial" ? { ...chosen, [`trial/${id}`]: !isTicked(kind, turn, chosen) } : tick(kind, turn, chosen);
};
var tickNoMoves = (kindId, chosen) => {
  const kind = kindOf(kindId);
  if (kindId === "trial") return { ...chosen, ...Object.fromEntries(Object.keys(NOTICED2).map((key) => [key, false])) };
  return kind === void 0 ? chosen : tickNone(kind, chosen);
};
var asTheyCame = (kindId, chosen) => {
  const kind = kindOf(kindId);
  return kind === void 0 ? chosen : { ...asItCame(kind, chosen), ...kindId === "trial" && NOTICED2 };
};
var HERE_TOO = ["idle", "silly", "sleep"];
var DIALS_HERE = HERE_TOO.map((id) => {
  const { title, comes: comes2, steps: steps2 } = DIALS[id];
  return { id, title, comes: comes2, steps: steps2, is: (dials) => dials[id] ?? comes2 };
});

// brain.ts
var LEAST4 = 3800;
var TASK_HELPERS = 3;
var APART4 = 450;
var HICCUP = 1500;
var CUTS_IN = 2500;
var DRESSED_FOR = 9e4;
var JUST_GONE = 10 * 6e4;
var momentOf3 = ([minutes, day], now) => {
  const at2 = new Date(now);
  at2.setHours(0, minutes, 0, 0);
  if (day !== null) at2.setDate(at2.getDate() + (day - at2.getDay() + 7) % 7);
  if (at2.getTime() < now - JUST_GONE) at2.setDate(at2.getDate() + (day === null ? 1 : 7));
  return at2.getTime();
};
var READY_FOR_BED = 12e4;
var PYJAMAS = { ...NOBODY, him: { clothes: "pyjamas" } };
var isWork = (kind) => kind !== "think" && kind !== "reply" && kind !== "wait" && kind !== "compact";
var Brain = class {
  act = "idle";
  task = null;
  computer = -1;
  born = 0;
  isAtDesk = false;
  turn = 0;
  isInTurn = false;
  endedAt = Number.NEGATIVE_INFINITY;
  /** Whether the conversation was tidied up in this answer, for how he looks once it is done. */
  hasTidied = false;
  /** When he was first asked what to do. */
  since;
  wasCutShort = false;
  offlineSince;
  minis = [];
  /** The first step that has no mini yet. */
  next = 0;
  /** How many steps that went wrong have been shown, and what they are counted from. */
  shown = 0;
  past = 0;
  cut = [];
  /** Which way he uses the mouse, what silly thing he does in this think, and what he does while there are no messages left. */
  mouse;
  silly;
  /** What the chat was about as he last picked one. */
  thinksOf = null;
  spent;
  lastSpent;
  isRested = false;
  /** How often you wrote while he was at work, and how often a step went wrong, and how many were waiting when he last looked. */
  written = 0;
  mishaps = 0;
  queued = 0;
  failed = 0;
  failedPast = 0;
  lastAll = 0;
  topic = null;
  topicUntil = 0;
  news = { turn: false, n: 0, act: null, wrote: false, steps: [], all: 0, trouble: null, topic: null };
  hear(news) {
    this.news = news;
  }
  /** Works out what he does now. Called a few times a second, since some of it only takes time to pass. */
  now(at2, isOnline, wishes, isLate = false, clock2 = Date.now()) {
    const { news } = this;
    const { moves = {}, dials = {} } = wishes;
    if (this.computer === -1) this.sitDown(moves);
    const before = this.act;
    if (news.turn && (!this.isInTurn || news.n !== this.turn)) this.start(at2, moves);
    else if (!news.turn && this.isInTurn) this.end(at2, isOnline);
    if (isOnline) delete this.offlineSince;
    else this.offlineSince ??= at2;
    if (this.isInTurn) {
      const isStuck = news.trouble === "offline" || this.offlineSince !== void 0 && at2 - this.offlineSince > HICCUP;
      this.act = isStuck ? "stuck" : this.actFor(news);
      if (isScreenAct(this.act)) {
        this.isAtDesk = true;
        if (this.act !== "team" && this.act !== "stuck") this.task = this.act;
        if (this.act === "mouse" && before !== "mouse") this.mouse = pickPlace(MOUSE, moves, MOUSE.turns[this.mouse ?? -1]?.id);
      }
      if (news.topic !== null) this.topic = news.topic;
      if (this.act === "think" || this.act === "ponder") {
        const subject = wishes.topics ? this.topic : null;
        if (subject === "none") delete this.silly;
        else if (before !== this.act) this.silly = maybeThought(dials, this.act, moves, subject);
        else if (this.silly !== void 0 && (this.silly === wishes.did || subject !== this.thinksOf)) this.silly = nextThought(this.act, moves, subject, Math.random() < sillyChance(dials));
        this.thinksOf = subject;
      } else delete this.silly;
      this.topicUntil = at2 + DRESSED_FOR;
    } else if (news.trouble === "limit" && !this.isOver(clock2)) this.act = "spent";
    else if (this.act === "spent") this.act = "idle";
    if (news.trouble !== "limit") this.isRested = false;
    this.rest(clock2, this.isAtDesk && (isScreenAct(before) || before === "think" || before === "pause" || before === "lost"), wishes);
    this.notice();
    this.count(at2, wishes);
    const isPicked = wishes.topicsOver !== true && !isSameEveryone(wishes.outfit, NOBODY);
    const isSleepy2 = isLate && wishes.topics && !this.isInTurn && this.act === "idle" && at2 - Math.max(this.endedAt, this.since ??= at2) > READY_FOR_BED;
    const isBare = isSameEveryone(wishes.outfit, NOBODY);
    const crew = !isPicked && wishes.topics && this.topic !== null && at2 < this.topicUntil ? CREWS2[this.topic] : void 0;
    return {
      doing: {
        act: this.act,
        task: this.task,
        computer: this.computer,
        helpers: this.minis.filter(({ until }) => until === void 0 || at2 < until).map(({ id }) => id),
        born: this.born,
        ...this.cut.length > 0 && { cut: this.cut },
        ...this.hasTidied && { isCompacted: this.news.trouble === null },
        ...this.mouse !== void 0 && { mouse: this.mouse },
        ...this.silly !== void 0 && { silly: this.silly },
        ...this.spent !== void 0 && { spent: this.spent },
        written: this.written,
        mishaps: this.mishaps
      },
      everyone: crew === void 0 ? isSleepy2 && isBare ? PYJAMAS : wishes.outfit : { him: crew.him, minis: crew.minis },
      // Claude can't go on until you have answered, so he comes out to you.
      isAsking: this.isInTurn && this.act === "idle" && news.act === "wait"
    };
  }
  /** Another conversation has come up in the window. */
  startOver() {
    if (!this.isInTurn && this.act !== "spent") this.act = "idle";
    this.topicUntil = 0;
  }
  actFor({ act, steps: steps2, all: all2 }) {
    if (act === "wait") return "idle";
    if (act === "compact") this.hasTidied = true;
    if (act === "research" || act === "tasks") return "team";
    if (act === null || act === "think") return steps2.some(({ kind, on }) => kind === "research" && on) ? "team" : this.isAtDesk || all2 > 0 && steps2.some(({ kind }) => isWork(kind)) ? "think" : "ponder";
    return act;
  }
  /** One of the computers, and another one than the last. */
  sitDown(moves) {
    this.computer = pickPlace(COMPUTER, moves, COMPUTER.turns[this.computer]?.id) ?? 0;
  }
  /** Whether the time has come at which there are messages again. What the app said about it may still be there to read. */
  isOver(clock2) {
    if (this.spent?.until !== void 0 && clock2 >= this.spent.until) this.isRested = true;
    return this.isRested;
  }
  /** Out of messages he does one thing until there are some again, and has a clock if it is known when. */
  rest(clock2, isAtDesk, { moves = {}, isTwelve: isTwelve3 = false, isRoom = true }) {
    if (this.act !== "spent") return void delete this.spent;
    if (this.spent === void 0) {
      const how = pick2(SPENT, moves, this.lastSpent, ({ id }) => id !== "bar" || isRoom)?.id ?? "nightcap";
      this.lastSpent = how;
      this.spent = { how, isAtDesk, from: clock2, ...isTwelve3 && { isTwelve: true } };
    }
    const { until } = this.news;
    const { until: known2, ...others } = this.spent;
    const next = until ? momentOf3(until, clock2) : void 0;
    if (next !== void 0 && next !== known2) this.spent = { ...others, until: next };
  }
  /** Counts what you wrote while he was at work, and what went wrong. */
  notice() {
    const { queued = 0, fails = 0, past = 0 } = this.news;
    if (queued > this.queued && this.isInTurn) this.written += 1;
    this.queued = queued;
    if (past !== this.failedPast) [this.failedPast, this.failed] = [past, 0];
    if (fails > this.failed && this.isInTurn) this.mishaps += 1;
    this.failed = Math.max(this.failed, fails);
  }
  start(at2, moves) {
    const isSameJob = this.isAtDesk && this.wasCutShort && at2 - this.endedAt < CUTS_IN;
    if (!isSameJob) {
      this.isAtDesk = false;
      this.sitDown(moves);
      delete this.mouse;
    }
    this.isInTurn = true;
    this.turn = this.news.n;
    this.next = this.shown = this.past = this.failed = this.failedPast = 0;
    this.topic = null;
    this.hasTidied = false;
    this.minis.forEach((mini) => mini.until ??= at2);
  }
  end(at2, isOnline) {
    const { trouble, status } = this.news;
    const wrote = this.news.wrote || status === true && this.lastAll > 0;
    const hasFailed = trouble === "error" || trouble === "offline" || !isOnline && this.act === "stuck";
    this.wasCutShort = hasFailed || trouble === "stopped" || !wrote;
    this.act = trouble === "limit" ? "spent" : hasFailed ? this.isAtDesk ? "lost" : "idle" : this.wasCutShort ? this.isAtDesk ? "pause" : "idle" : "done";
    this.isInTurn = false;
    this.endedAt = at2;
    const how = hasFailed ? "failed" : this.wasCutShort ? "stopped" : void 0;
    this.minis.filter(({ until }) => until === void 0 || until > at2).forEach((mini, i) => {
      mini.until = at2 + (how === void 0 ? i * 120 : 0);
      if (how !== void 0) this.cut.push({ id: mini.id, how });
    });
    this.cut = this.cut.slice(-24);
  }
  join(step2, at2) {
    this.minis.push({ id: this.born++, step: step2, since: at2 });
  }
  /** Who is there to help: one for each step once there is more than one, and a full team while Claude does research. */
  count(at2, { minis: isWanted, company }) {
    this.minis = this.minis.filter(({ until }) => until === void 0 || at2 < until + 4e3);
    const here = () => this.minis.filter(({ until }) => until === void 0);
    if (!isWanted) return here().forEach((mini) => mini.until = at2);
    if (!this.isInTurn) {
      const isIdle = this.act === "idle" || this.act === "done";
      if (company && isIdle && at2 - this.endedAt > 5e3) while (here().length < MOST_HELPERS) this.join(-1, at2);
      else if (!company || !isIdle) here().filter(({ step: step2 }) => step2 === -1).forEach((mini) => mini.until = at2);
      return;
    }
    const { steps: steps2, all: all2, act, fails = 0, past = 0 } = this.news;
    this.lastAll = all2;
    const first = all2 - steps2.length;
    const work = steps2.map((step2, i) => ({ ...step2, at: first + i })).filter(({ kind }) => isWork(kind));
    const isTasks = act === "tasks";
    const isResearch = isTasks || work.some(({ kind, on }) => kind === "research" && on) || act === "research";
    const isWriting = act === "reply" || act === "code";
    here().filter(({ step: step2 }) => step2 === -1).forEach((mini, i) => {
      mini.step = isResearch ? -2 : work[i]?.at ?? -3;
    });
    if (isResearch) {
      while (here().length < (isTasks ? TASK_HELPERS : MOST_HELPERS)) this.join(-2, at2);
      const fresh2 = work.filter((step2) => step2.at >= this.next && step2.kind !== "research").length;
      this.next = Math.max(this.next, all2);
      here().filter(({ since }) => at2 - since > LEAST4).slice(0, Math.min(fresh2, 2)).forEach((mini, i) => mini.until = at2 + i * APART4);
    } else if (work.length > 1) {
      const waiting2 = work.filter((step2) => step2.at >= this.next);
      for (const step2 of waiting2) {
        if (isWriting) break;
        if (here().length >= MOST_HELPERS) {
          const oldest = here().find(({ since }) => at2 - since >= LEAST4);
          if (oldest !== void 0) oldest.until = at2;
          break;
        }
        this.join(step2.at, at2);
        this.next = step2.at + 1;
      }
    }
    if (past !== this.past) [this.past, this.shown] = [past, 0];
    if (fails > this.shown) {
      here().slice(0, fails - this.shown).forEach((mini, i) => {
        mini.until = at2 + i * APART4;
        this.cut.push({ id: mini.id, how: "failed" });
      });
      this.cut = this.cut.slice(-24);
      this.shown = fails;
    }
    if (isWriting && !isResearch) this.next = Math.max(this.next, all2);
    let leaving = 0;
    for (const mini of here()) {
      if (isResearch && mini.step === -2) continue;
      const step2 = work.find((one2) => one2.at === mini.step);
      const isOver = isWriting || step2 === void 0 || !step2.on;
      if (isOver && at2 - mini.since >= LEAST4) mini.until = at2 + APART4 * leaving++;
    }
  }
};

// figures.ts
var RACKS2 = WARDROBE;
var SLOTS5 = ["hat", "clothes", "accessory", "character"];
var partsOf = (look) => SLOTS5.flatMap((slot) => {
  const id = look[slot] ?? "";
  const thing2 = Object.hasOwn(RACKS2[slot], id) ? RACKS2[slot][id] : void 0;
  return thing2 === void 0 ? [] : [{ slot, id, name: thing2.name }];
});
var namesOf = (look) => partsOf(look).map(({ name }) => name);
var idOf = (look) => SLOTS5.map((slot) => look[slot] ?? "").join(".");
var idOfAll = ({ him: him3, minis }) => [him3, ...minis].map(idOf).join("/");
var NOTHING2 = idOf({});
var lookOf = ({ him: him3, minis }, who2) => who2 === 0 ? him3 : minis[who2 - 1] ?? {};
var SEATS2 = [0, 1, 2, 3, 4, 5];
var titleOf = (who2) => who2 === 0 ? "Clawd" : `Mini ${who2}`;
var withLook = ({ him: him3, minis }, who2, look) => {
  const [a, b, c, d, e] = minis.map((one2, i) => i === who2 - 1 ? look : one2);
  return { him: who2 === 0 ? look : him3, minis: [a ?? {}, b ?? {}, c ?? {}, d ?? {}, e ?? {}] };
};
var withThis = (look, slot, id) => {
  const { [slot]: before, ...others } = look;
  const { character: _, ...rest } = slot === "character" ? {} : others;
  return before === id ? rest : { ...rest, [slot]: id };
};
var withoutThese = (look, slots) => Object.fromEntries(Object.entries(look).filter(([slot]) => !slots.includes(slot)));
var FRESH2 = { drop: 0, isBlinking: false, window: void 0, into: 1, lean: 0, shrug: 0, raised: [0, 0], dip: 0, turned: 0, lid: void 0, fit: void 0, wider: 0, sunk: void 0, isAside: false, isLetGo: false };
var standing = (look, { isGlad = false, gaze = 0 } = {}) => {
  Object.assign(paint, FRESH2, { parts: [], origin: LEFT });
  const instead = hisCharacterOf(look);
  if (instead !== void 0) {
    instead.draw(INSTEAD_AT, HEIGHT);
    return [...paint.parts];
  }
  dress(look);
  legs(12, 44);
  stub(8, 36);
  stub(35, 36, true);
  body(12, 28);
  eyes(16 + gaze, 32, isGlad ? "happy" : "open", 14);
  sew();
  dress();
  return [...paint.parts];
};
var [FEET_X, FEET_Y] = [36, 48];
var figureOf = (parts, feet = FEET_X) => ({
  parts: parts.map(([x, y, w, h, color]) => [x - feet, y - FEET_Y, w, h, color]),
  wide: Math.max(...parts.map(([x, , w]) => Math.max(feet - x, x + w - feet))),
  high: Math.max(...parts.map(([, y]) => FEET_Y - y))
});
var himIn = (look, face) => figureOf(standing(thereOf(look), face));
var miniIn = (look, who2, { isGlad = false, gaze = 0 } = {}) => {
  Object.assign(paint, FRESH2, { parts: [], origin: 0 });
  const has = worn(thereOf(look));
  if (has?.character !== void 0) {
    has.character(0, FEET_Y);
    return figureOf(paint.parts, 7);
  }
  ;
  [2, 4, 9, 11].forEach((x) => r(x, 45, 1, 3, CLAY));
  [0, 12].forEach((x) => {
    r(x, 41, 2, 2, CLAY);
    has?.arm(x, 41, x > 0);
  });
  r(1, 37, 12, 9, CLAY);
  if (has === void 0) ownHat(1, 37, pick([GOLD, GREEN, BLUE, RED, "#ee8fb4"], who2 - 1));
  else has.body(1, 37, 46);
  has?.face(4, 39);
  [4, 11].forEach((x) => {
    const at2 = x + Math.sign(gaze) * (Math.abs(gaze) > 1 ? 1 : 0);
    if (!isGlad) return r(at2, 39, 1, 2, INK);
    r(at2 - 1, 40, 1, 1, INK);
    r(at2, 39, 1, 1, INK);
    r(at2 + 1, 40, 1, 1, INK);
  });
  return figureOf(paint.parts, 7);
};
var pictureOf = (parts, [x, y, w, h], size) => ({
  parts: parts.map(([left, top, wide, high, color]) => [(left - x) * size, (top - y) * size, wide * size, high * size, color]),
  width: Math.round(w * size),
  height: Math.round(h * size)
});
var HEAD3 = [-18, -31, 36, 24];
var REST2 = [-18, -21, 36, 21];
var ALL2 = [-18, -31.5, 36, 31.5];
var WIDE6 = [-22, -31.5, 44, 31.5];
var FURTHER = [1, 4 / 3, 1.5];
var alone2 = (who2, look, size, [x, top, w, down] = who2 === 0 ? WIDE6 : ALL2, face) => {
  const { parts, wide, high } = who2 === 0 ? himIn(look, face) : miniIn(look, who2, face);
  const [scale, more] = who2 === 0 ? [1, 0] : [2, 2];
  const [y, h] = [top - more, down + more];
  const by = (FURTHER.find((far) => wide * scale <= w / 2 * far && high * scale <= -y * far) ?? 1.5) / scale;
  return pictureOf(parts, [x * by, y * by, w * by, h * by], size / by);
};
var ROOM2 = 17;
var PHOTO = [-44, -31.5, 88, 47.5];
var photoOf = ({ him: him3, minis }, size) => {
  const his2 = himIn(him3);
  const far = his2.high > -PHOTO[1] ? 1.5 : 1;
  return pictureOf([...his2.parts, ...minis.flatMap((look, i) => miniIn(look, i + 1).parts.map(([x, y, w, h, color]) => [x + (i - 2) * ROOM2, y + 16, w, h, color]))], [PHOTO[0] * far, 16 - PHOTO[3] * far, PHOTO[2] * far, PHOTO[3] * far], size / far);
};
var TABS = [
  ["favourites", "Favourites"],
  ["crews", "Teams"],
  ["sets", "Sets"],
  ["hat", "Hats"],
  ["clothes", "Clothes"],
  ["accessory", "Accessories"],
  ["character", "Characters"],
  ["own", "Yours"]
];
var PARTS2 = [
  ["everyone", "Everyone"],
  ["him", "Clawd"],
  ["minis", "The minis"]
];
var isDressed2 = ({ him: him3, minis }) => [him3, ...minis].some((one2) => idOf(one2) !== NOTHING2);
var nameOf2 = (everyone) => Object.values(CREWS2).find((crew) => idOfAll(crew) === idOfAll(everyone))?.name ?? (namesOf(everyone.him).slice(0, 2).join(", ") || "Just the minis");
var setsFor = (who2) => {
  const seen = /* @__PURE__ */ new Set();
  return Object.entries(CREWS2).flatMap(([id, { name, him: him3, minis }]) => {
    if (setOf(id) !== "") return [];
    const looks = (who2 === 0 ? [him3] : minis).filter((look) => !seen.has(idOf(look)) && seen.add(idOf(look)));
    return looks.map((look, i) => ({ key: `set-${id}-${i}`, name: looks.length > 1 ? `${name} ${i + 1}` : name, look }));
  });
};
var crewCard = (key, name, crew, now, part) => ({
  key,
  name,
  isOn: idOfAll(crew) === idOfAll(now),
  wornBy: idOfAll(crew) === idOfAll(now) ? "everyone" : isDressed2({ ...NOBODY, him: crew.him }) && idOf(crew.him) === idOf(now.him) ? "him" : isDressed2({ ...NOBODY, minis: crew.minis }) && crew.minis.every((look, i) => idOf(look) === idOf(now.minis[i] ?? {})) ? "minis" : void 0,
  picture: () => photoOf(crew, 2),
  wear: (before) => ({ him: part === "minis" ? before.him : crew.him, minis: part === "him" ? before.minis : crew.minis })
});
var CARD_SIZE = 3;
var cardsOf = (now, favourites, { tab, who: who2, part, set = "", isAll = false }) => {
  const isHere = (id) => isAll || setOf(id) === "";
  if (tab === "favourites") return favourites.map((one2) => crewCard(`saved-${idOfAll(one2)}`, nameOf2(one2), one2, now, part));
  if (tab === "crews") return Object.entries(CREWS2).filter(([id]) => isHere(id)).map(([id, crew]) => crewCard(`crew-${id}`, crew.name, crew, now, part));
  const look = lookOf(now, who2);
  if (tab === "own")
    return hungNow().own.flatMap(({ id, name, file, set: its, isTeam: isTeam2, slots }) => {
      if (its !== set) return [];
      const crew = CREWS2[id];
      if (isTeam2 && crew !== void 0) return [{ ...crewCard(`own-${id}`, name, crew, now, part), file, set }];
      const isCharacter = slots[0] === "character";
      const whose = !isCharacter || mayBe(id, who2) ? who2 : who2 === 0 ? 1 : 0;
      const costume = Object.fromEntries(slots.map((slot) => [slot, id]));
      const isOn2 = (look2) => slots.length > 0 && slots.every((slot) => look2[slot] === id);
      return [{
        key: `own-${id}`,
        name: whose === who2 ? name : `${name} (${whose === 0 ? "for Clawd" : "for a mini"})`,
        file,
        set,
        isOn: isOn2(lookOf(now, whose)),
        picture: () => alone2(whose, costume, CARD_SIZE, ALL2),
        wear: (before) => {
          const { character, ...others } = lookOf(before, whose);
          if (isOn2(lookOf(before, whose))) return withLook(before, whose, isCharacter ? {} : withoutThese(others, slots));
          return withLook(before, whose, isCharacter ? costume : { ...others, ...costume });
        }
      }];
    }).sort((one2, other2) => Number("wornBy" in other2) - Number("wornBy" in one2));
  if (tab === "sets")
    return setsFor(who2).map(({ key, name, look: set2 }) => ({ key, name, isOn: idOf(set2) === idOf(look), picture: () => alone2(who2, set2, CARD_SIZE, ALL2), wear: (before) => withLook(before, who2, set2) }));
  return Object.entries(RACKS2[tab]).filter(([id]) => isHere(id) && (tab !== "character" || mayBe(id, who2))).map(([id, { name }]) => ({
    key: `${tab}-${id}`,
    name,
    isOn: look[tab] === id,
    picture: () => alone2(who2, { [tab]: id }, CARD_SIZE, tab === "hat" ? HEAD3 : tab === "character" ? ALL2 : REST2),
    wear: (before) => withLook(before, who2, withThis(lookOf(before, who2), tab, id))
  }));
};
var setsNow = () => {
  const [{ own, broken }, taught2] = [hungNow(), taughtNow()];
  const ids = [...new Set([...own, ...broken, ...taught2.own, ...taught2.broken].map(({ set }) => set))].filter((set) => set !== "").sort((a, b) => a.localeCompare(b));
  return ids.map((id) => {
    const its = own.filter(({ set }) => set === id);
    const characters = its.filter(({ slots }) => slots[0] === "character").length;
    const teams = its.filter(({ isTeam: isTeam2 }) => isTeam2).length;
    return { id, teams, characters, costumes: its.length - teams - characters, animations: taught2.own.filter(({ set }) => set === id).length };
  });
};
var surprise = () => {
  const any = (slot, chance) => {
    const ids = Object.keys(RACKS2[slot]).filter((id) => setOf(id) === "");
    return Math.random() < chance ? { [slot]: ids[Math.floor(Math.random() * ids.length)] } : {};
  };
  const look = () => ({ ...any("hat", 0.9), ...any("clothes", 0.9), ...any("accessory", 0.45) });
  return { him: look(), minis: [look(), look(), look(), look(), look()] };
};

// engine.ts
var SHOWS_AFTER = 30;
var WALK2 = 21;
var HOP = { lasts: 11, high: 5, far: 34 };
var [DUCK2, RISE2, TALL6] = [8, 13, 30];
var stroll2 = (p) => (1 - Math.cos(p * Math.PI)) / 2;
var WAVES = 130;
var LOOKS_UP3 = 24;
var AS_HE_COMES = { chosen: {}, dials: {}, isTwelve: false };
var STAYS = ["done", "compact", "spent", "sleep", "nap", "flop", "bar", "shielded"];
var Clawd = class {
  live;
  frames = 0;
  parts = [];
  drawn = "";
  plan;
  seats = /* @__PURE__ */ new Map();
  /** How far he has stepped aside, and on his way there: from where, and for how many frames. */
  aside;
  way;
  /** On his way along the message box: how many frames into how many, in how many hops, and 1 to the right or -1 to the left. */
  trip;
  /** While he is held up by the pointer, or on his way down from it. */
  held;
  /** How far the minis are ducked behind the message box, in frames, whether they are going down, and he with them. */
  ducked = { by: 0, isDown: false, isHimToo: false };
  /** An animation he was just given, and for how many frames he could have shown it. */
  newest;
  /** While the pointer strokes him: for how many frames, and how many frames ago it last did. */
  petted;
  /** `plan` is where everyone stands, or for how many minis there is room to his left. */
  constructor(doing, everyone, plan, arrives, { chosen, dials, isTwelve: isTwelve3 } = AS_HE_COMES) {
    this.plan = typeof plan === "number" ? inARow(plan) : plan;
    this.aside = this.plan.aside;
    this.live = begin(doing, there(everyone), arrives, void 0, chosen, Date.now(), dials);
    this.live.isTwelve = isTwelve3;
    this.seat(true);
    this.redraw(false);
  }
  get room() {
    return this.plan.room;
  }
  /** Whether Claude waits for you, and frames since he has been standing there for it. */
  isAsking = false;
  asked = 0;
  hear(doing, everyone, isAsking2 = false) {
    this.live.wants = there(everyone);
    if (isAsking2 !== this.isAsking) this.asked = 0;
    this.isAsking = isAsking2;
    hear(this.live, doing);
  }
  /** Something else was picked for him to do, or how often. */
  mind({ chosen, dials, isTwelve: isTwelve3 }) {
    Object.assign(this.live, { chosen, isTwelve: isTwelve3 });
    setDials(this.live, dials);
  }
  /** Waves at you now and then, the way he does when he is clicked, and does nothing else meanwhile. */
  ask() {
    const { live } = this;
    if (live.scene !== "idle" || live.swap !== void 0 || live.arriving !== void 0) return;
    live.untilIdle = Math.max(live.untilIdle, 100);
    if (this.asked++ % WAVES !== LOOKS_UP3) return;
    this.press(this.plan.base + this.aside + 30, 34, "left", false, () => void 0);
  }
  // ---- Where everyone stands ----
  /** Takes in a new place. He is there at once, or steps aside where one can see it. */
  settle(plan, isAtOnce) {
    const { plan: before } = this;
    this.plan = plan;
    if (before.stand !== plan.stand || before.lefts.length !== plan.lefts.length || before.rights.length !== plan.rights.length) this.seats.clear();
    if (isAtOnce || before.stand !== plan.stand) {
      this.aside = plan.aside;
      this.way = void 0;
      this.seat(true);
    } else if ((this.way?.to ?? this.aside) !== plan.aside) {
      const hops2 = this.canHop ? Math.max(1, Math.round(Math.abs(plan.aside - this.aside) / HOP.far)) : 0;
      this.way = { from: this.aside, to: plan.aside, t: 0, lasts: Math.max(1, hops2) * HOP.lasts, hops: hops2 };
    }
  }
  /** On his feet, with nothing going on that he couldn't take along. */
  get canHop() {
    const { live } = this;
    return !this.isAtDesk && live.swap === void 0 && live.arriving === void 0 && !STAYS.includes(live.scene);
  }
  /** One frame of everyone's walking to their places. Whoever is out of sight is simply there. */
  seat(isAtOnce = false) {
    const { live, plan, seats } = this;
    const nearer = closer(this.isAtDesk, live.scene === "sleep");
    const here = { left: 0, right: 0 };
    for (const id of seats.keys()) if (!live.helpers.some((helper) => helper.id === id)) seats.delete(id);
    live.helpers.slice(0, plan.room).forEach((helper) => {
      let seat = seats.get(helper.id);
      if (seat === void 0) {
        const taken = [...seats.values()];
        const rights = taken.filter((one2) => one2.isRight).length;
        const lefts = taken.length - rights;
        const isRight = lefts >= plan.lefts.length || rights < plan.rights.length && rights < lefts;
        seat = { isRight, at: Number.NaN, from: 0, to: 0, walked: WALK2 };
        seats.set(helper.id, seat);
      }
      const spot = (seat.isRight ? plan.rights : plan.lefts)[here[seat.isRight ? "right" : "left"]++];
      const to = spot === void 0 ? seat.to : spot - (seat.isRight ? nearer : 0);
      if (isAtOnce || helper.risen <= 1 || Number.isNaN(seat.at)) return void Object.assign(seat, { at: to, from: to, to, walked: WALK2 });
      if (seat.to !== to && !(seat.isRight && helper.leaving !== void 0)) Object.assign(seat, { from: seat.at, to, walked: 0 });
      if (seat.walked >= WALK2) return;
      seat.walked += 1;
      seat.at = seat.walked === WALK2 ? seat.to : seat.from + (seat.to - seat.from) * stroll2(seat.walked / WALK2);
    });
  }
  /** Off along the message box for so many frames, in so many hops, `to` the right with 1 and to the left with -1. */
  travel(lasts, hops2, to) {
    this.trip = { t: 0, lasts, hops: hops2, to };
  }
  /** The minis, and he too if he is asked, go down behind the message box, or come up again. */
  duck(isDown, isHimToo) {
    this.ducked = { by: isDown ? 0 : DUCK2, isDown, isHimToo };
  }
  // ---- Stroked ----
  /** The pointer goes over him, to and fro. He shuts his eyes for as long as it does, and begins nothing else meanwhile. */
  pet() {
    if (this.petted === void 0) this.petted = { t: 0, ago: 0 };
    else this.petted.ago = 0;
  }
  /** What he has just begun to do in thought, asked for once. */
  takeDid() {
    const { did } = this.live;
    delete this.live.did;
    return did;
  }
  /** Whether somebody else is in his place. */
  get isCharacter() {
    return hisCharacterOf(this.live.outfit) !== void 0;
  }
  // ---- Held by the pointer ----
  /** Picked up. Whatever he was passing the time with is over, and his minis go down until he has a place again. */
  lift() {
    const { live } = this;
    delete live.idle;
    delete this.petted;
    live.untilIdle = Math.max(live.untilIdle, 100);
    this.way = void 0;
    this.held = { t: 0, by: 0, speed: 0, x: 0, y: 0, isLetGo: false, isAsleep: ["sleep", "nap", "flop"].includes(live.scene) };
    this.duck(true, false);
  }
  /** One frame of being carried: how far he went to the right in it, and where he is from his place, all in his own pixels. */
  carry(by, x, y) {
    const { held } = this;
    if (held === void 0) return;
    held.speed = (held.speed + (by * 0.9 - held.by) * 0.24) * 0.82;
    held.by = Math.max(-5, Math.min(5, held.by + held.speed));
    Object.assign(held, { x, y });
  }
  /** Let go, he falls, and once he is `down` he lands. */
  letGo(isDown) {
    if (this.held !== void 0) Object.assign(this.held, { isLetGo: true, ...isDown && this.held.landed === void 0 && { landed: 0 } });
  }
  /** Off the pointer at once, without a fall, as when his window goes. */
  dropAtOnce() {
    delete this.held;
  }
  get isHeld() {
    return this.held !== void 0;
  }
  get isDucking() {
    const { by, isDown } = this.ducked;
    return isDown ? by < DUCK2 : by > 0;
  }
  /** One frame of all of that. Answers whether anything moved. */
  go(isStill) {
    const { way, trip: trip2, ducked, isDucking, held, petted } = this;
    if (petted !== void 0) {
      petted.t += 1;
      this.live.untilIdle = Math.max(this.live.untilIdle, 20);
      if (++petted.ago > PETTED.lingers) delete this.petted;
    }
    if (held !== void 0) {
      held.t += 1;
      if (held.landed !== void 0 && ++held.landed > LANDED) {
        if (this.canHop || isStill) delete this.held;
        else if ((held.ducks = (held.ducks ?? 0) + 1) >= DUCK2) {
          delete this.held;
          this.ducked = { by: DUCK2, isDown: true, isHimToo: true };
        }
      }
    }
    if (isDucking) ducked.by = Math.max(0, Math.min(DUCK2, ducked.by + (ducked.isDown ? 1 : -DUCK2 / RISE2)));
    if (trip2 !== void 0 && ++trip2.t >= trip2.lasts) this.trip = void 0;
    if (way !== void 0) {
      way.t += 1;
      const isThere2 = isStill || way.t >= way.lasts;
      this.aside = isThere2 ? way.to : Math.round((way.from + (way.to - way.from) * stroll2(way.t / way.lasts)) * 2) / 2;
      if (isThere2) this.way = void 0;
    }
    const isWalking = [...this.seats.values()].some(({ walked }) => walked < WALK2);
    this.seat(isStill);
    return isDucking || petted !== void 0 || held !== void 0 || trip2 !== void 0 || way !== void 0 || isWalking || [...this.seats.values()].some(({ walked }) => walked < WALK2);
  }
  get isOnTheMove() {
    return this.way !== void 0 || [...this.seats.values()].some(({ walked }) => walked < WALK2);
  }
  /** How high he is off his feet, on his way somewhere. */
  get height() {
    const { way, trip: trip2 } = this;
    const { t, lasts, hops: hops2 } = trip2 ?? way ?? { t: 0, lasts: 1, hops: 0 };
    return Math.round(Math.abs(Math.sin(t / lasts * hops2 * Math.PI)) * (trip2 === void 0 ? HOP.high : HOP.high + 2) * 2) / 2;
  }
  /**
   * How many places there are to his left for a walk, one next to the other and with nothing in between. He doesn't walk over
   * what he has stepped aside for, nor over the greeting in a new chat.
   */
  get walk() {
    const { lefts, shift, aside } = this.plan;
    if (shift !== 0 || aside !== 0 || this.aside !== 0) return 0;
    const gap2 = lefts.findIndex((x, i) => x !== -(i + 1) * HELPER_WIDTH);
    return gap2 === -1 ? lefts.length : gap2;
  }
  // ---- Drawing them ----
  /** From the original's own places to those in the picture. */
  get shift() {
    return this.plan.base + this.aside - this.plan.room * HELPER_WIDTH;
  }
  /** Where someone is, as the original would say it: how many places to his left, which is less than none to his right. */
  placeOf({ id, place }) {
    const seat = this.seats.get(id);
    if (seat === void 0) return place;
    return -(seat.at - this.aside) / HELPER_WIDTH - 1;
  }
  /** Where he looks for his minis: 1 to his right, -1 to his left, and 0 as in the original, which is to his left when they need him. */
  glance() {
    const { live, plan, trip: trip2 } = this;
    if (trip2 !== void 0) return trip2.to;
    if (plan.rights.length === 0) return 0;
    const called = live.helpers.find((helper) => helper.cut !== void 0 && helper.leaving !== void 0 && helper.isHidden !== true);
    if (called !== void 0) return this.seats.get(called.id)?.isRight === true ? 1 : 0;
    if (live.scene !== "team") return 0;
    return plan.lefts.length === 0 || Math.floor(live.since / 70) % 2 === 1 ? 1 : 0;
  }
  /** The picture, in the original's own places. */
  draw(isStill) {
    const { live, room, ducked } = this;
    const shown = isStill && live.shown !== void 0 ? { ...live.shown, t: live.shown.act === "zeds" ? STILL_PAGE : stillPage(live.shown.act), ...live.shown.red !== void 0 && { red: STILL_RED } } : live.shown;
    const all2 = isStill ? live.helpers.map((helper) => ({ ...helper, age: 60, isBlinking: false, ...helper.leaving !== void 0 && { leaving: helper.cut === void 0 ? JUMP : 3 } })) : typing(live);
    const down = (ducked.by / DUCK2) ** 2;
    const helpers = all2.map((helper) => {
      const walked = this.seats.get(helper.id)?.walked ?? WALK2;
      const its = down > 0 ? characterOf(helper.wears) : void 0;
      if (its !== void 0) return { ...helper, place: this.placeOf(helper), drop: Math.max(helper.drop ?? 0, down * TALL6), ...(down >= 1 || !this.seats.has(helper.id)) && { isHidden: true }, acts: { is: "leaves", t: down * its.lasts("leaves"), from: [0, 0] } };
      return { ...helper, ...!this.seats.has(helper.id) && { isHidden: true }, place: this.placeOf(helper), stride: walked < WALK2 && !isStill ? 1 + Math.floor(walked / 3) % 2 : 0, ...down > 0 && { drop: Math.max(helper.drop ?? 0, down * TALL6) } };
    });
    greet(live, isStill);
    const glance = this.glance();
    if (this.held !== void 0) return this.drawHeld(this.held, helpers, isStill);
    if (glance !== 0) this.lookOver(glance);
    if (this.petted !== void 0) this.enjoy();
    const between2 = isStill ? stillOf(live) : betweenOf(live);
    const drop = (ducked.isHimToo && down > 0 ? Math.max(dropOf(live), down * HEIGHT) : dropOf(live)) - this.height;
    const parts = frame(live.scene, isStill ? stillTimeOf(live) : timeOf(live), live.computer, shown, { helpers, room }, drop, isStill ? void 0 : idleOf(live), !isStill && live.lids.shut > 0, between2);
    if (glance !== 0 || this.petted !== void 0) delete clicked.him;
    if (this.petted !== void 0) parts.push(...heart(this.petted.t, room * HELPER_WIDTH, drop, isStill));
    return parts;
  }
  /** His eyes are shut for it, wherever he was looking. */
  enjoy() {
    const shut = (left, y, gap2) => {
      delete clicked.him;
      eyes(left, y, "shut", gap2);
      clicked.him = shut;
      return true;
    };
    clicked.him = shut;
  }
  /** Hanging there, or just landed. His minis are left where he was, on their way down. */
  drawHeld(held, helpers, isStill) {
    const { live, room } = this;
    const minis = this.ducked.by >= DUCK2 || isStill ? [] : frame("idle", 0, 0, void 0, { helpers, room }, HEIGHT * 2).filter(([, y]) => y < HEIGHT).map(([x, y, w, h, color]) => [x - held.x, y - held.y, w, h, color]);
    delete clicked.him;
    const down = ((held.ducks ?? 0) / DUCK2) ** 2 * HEIGHT;
    const instead = hisCharacterOf(live.outfit);
    if (instead !== void 0) return [...minis, ...carried(instead, held, room * HELPER_WIDTH, down, isStill)];
    const pose = held.landed === void 0 ? hangs(held, isStill) : lands(held, down);
    return [...minis, ...pose(live.outfit, room * HELPER_WIDTH, !isStill && live.lids.shut > 0)];
  }
  /** The original only ever has minis to his left. At those to his right he looks just the same, the other way round. */
  lookOver(to) {
    const { him: hello } = clicked;
    const over = (left, y, gap2) => {
      if (hello?.(left, y, gap2) === true) return true;
      const straight = paint.head[0] + 11 - gap2 / 2;
      const by = this.trip === void 0 ? Math.max(0, straight - left) : 3 * to;
      if (by === 0) return false;
      delete clicked.him;
      eyes(straight + by, y, "open", gap2);
      clicked.him = over;
      return true;
    };
    clicked.him = over;
  }
  redraw(isStill) {
    const parts = this.draw(isStill);
    const { shift } = this;
    this.parts = shift === 0 ? parts : parts.map(([x, y, w, h, color]) => [x + shift, y, w, h, color]);
    const key = JSON.stringify(this.parts);
    if (key === this.drawn) return false;
    this.drawn = key;
    return true;
  }
  /** Somebody has just given him a new animation. He does it once as soon as he has nothing else to do and is looked at. */
  showOff(id) {
    this.newest = { id, t: 0 };
  }
  showNewest(newest) {
    const { live } = this;
    const isCalm = live.scene === "idle" && live.wanted === "idle" && [live.idle, live.show, live.stop, live.swap, live.off, live.arriving, live.silly, this.held, this.trip, this.way, this.petted].every((one2) => one2 === void 0) && !this.isDucking && !this.isAsking;
    newest.t = isCalm ? newest.t + 1 : 0;
    if (newest.t < SHOWS_AFTER) return;
    this.newest = void 0;
    const which = IDLE.turns.findIndex(({ id, isGone }) => id === newest.id && isGone !== true);
    if (which !== -1 && !this.isCharacter) live.idle = { which, t: 0, free: live.helpers.length === 0 ? this.room * HELPER_WIDTH : 0 };
  }
  /** One thirtieth of a second. Answers whether there is anything new to paint. */
  step(isWatched, isStill) {
    const { live, room } = this;
    this.frames = (this.frames + 1) % FRAMES_PER_TICK;
    if (this.isAsking && !isStill) this.ask();
    if (this.newest !== void 0 && isWatched && !isStill) this.showNewest(this.newest);
    live.now = Date.now();
    if (this.frames === 0) tick2(live, isWatched && !isStill, this.walk);
    deliver(live, room, isStill);
    move(live, room, isStill);
    step(live, isStill);
    const isGoing = this.go(isStill);
    if (this.frames !== 0 && !isGoing && !isMoving(live) && !isGreeting(live) && !(isTypingAway(live) && isWatched)) return false;
    return this.redraw(isStill);
  }
  /** Whether that is him and not one of his minis, by how far from the left side of the picture it is. */
  isHim(x) {
    const at2 = x - this.plan.base - this.aside;
    return at2 >= 0 && at2 < WIDTH && ![...this.live.helpers].some(({ id, isHidden }) => {
      const seat = this.seats.get(id);
      return isHidden !== true && seat !== void 0 && x - this.plan.base >= seat.at && x - this.plan.base < seat.at + HELPER_WIDTH;
    });
  }
  /** A click at this place in his picture, in his own pixels. */
  press(x, y, button, isStill, open) {
    const { live, room, shift } = this;
    const isOn2 = ([left, top, w, h]) => x >= left && x < left + w && y >= top && y < top + h;
    if (!this.parts.some(isOn2)) return;
    const his2 = room * HELPER_WIDTH;
    const at2 = x - shift;
    const from = (mini2) => his2 - (this.placeOf(mini2) + 1) * HELPER_WIDTH;
    const mini = live.helpers.find((one2) => one2.isHidden !== true && this.seats.has(one2.id) && at2 >= from(one2) && at2 < from(one2) + HELPER_WIDTH);
    const told = mini === void 0 ? at2 : his2 - (mini.place + 0.5) * HELPER_WIDTH;
    const event = { type: "down", button, x: 0, y: 0, fine: { x: told / PER_COLUMN, y: y / PER_ROW } };
    press(live, room, event, () => mini === void 0 ? this.draw(isStill) : [[told - 1, y - 1, 2, 2, ""]], open);
  }
  /** Whether his computer is there, or comes up once he has ducked. */
  get isAtDesk() {
    const { live } = this;
    return seatOf(live.scene, 0) !== -1 || live.swap !== void 0 && seatOf(live.wanted, 0) !== -1;
  }
  get scene() {
    return this.live.scene;
  }
};
export {
  ARRIVALS,
  Brain,
  CREWS2 as CREWS,
  Clawd,
  DIALS_HERE,
  FRAME_MS,
  HEIGHT,
  HELPER_WIDTH,
  MOST_HELPERS,
  MOST_TEXT,
  NOBODY,
  NO_PLANS,
  PARTS2 as PARTS,
  PLANS2 as PLANS,
  RACKS2 as RACKS,
  SEATS2 as SEATS,
  STANDS3 as STANDS,
  TABS,
  TIMES,
  WIDTH,
  alone2 as alone,
  asTheyCame,
  cardsOf,
  dialsFrom,
  everyoneFrom,
  favouritesFrom,
  fileNamed,
  freshNow,
  hang,
  hungNow,
  idOfAll,
  isDressed2 as isDressed,
  isMove,
  isSameEveryone,
  isStand,
  isTwelve2 as isTwelve,
  learn,
  lookOf,
  mayBe,
  movesFrom,
  nameOf2 as nameOf,
  namesOf,
  nextArrival,
  nextAt,
  outfitNow,
  photoOf,
  planFor,
  readOwn,
  readWords,
  said2 as said,
  setNamed,
  setsNow,
  shelvesNow,
  stepped,
  stroking,
  surprise,
  taughtNow,
  there,
  tickMove,
  tickNoMoves,
  titleOf,
  wearsAt,
  withLook
};
