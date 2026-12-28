// Built from src and busy-clawd (MIT, Copyright (c) samyin999, see LICENSE-busy-clawd).

// ../busy-clawd/hooks/pixels.ts
var PER_COLUMN = 16 / 3;
var PER_ROW = 12;
var WIDTH = 96;
var HELPER_WIDTH = 38;
var INSET = 2;
var MOST_HELPERS = 5;
var HEIGHT = 48;
var COMPUTERS = 5;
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
  shrug: 0,
  turned: 0,
  head: [0, 0]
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
var drawnBy = (draw) => {
  const { parts, origin, drop, window, fit } = paint;
  Object.assign(paint, { parts: [], origin: 0, drop: 0, window: void 0, fit: void 0 });
  draw();
  const drawn = paint.parts;
  Object.assign(paint, { parts, origin, drop, window, fit });
  return drawn;
};
var thin = () => paint.fit === void 0 ? 0.5 : 1;
var edge = (x, y, w, h) => {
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
var pick = (list, i) => list[i % list.length] ?? list[0];
var stamp = (x, y, rows, inks) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/([^.])\1*/g)) put(x + run.index / 2, y + j / 2, run[0].length / 2, 0.5, inks[run[1] ?? ""] ?? INK);
});
var dressed = {};
var body = (x, y, h = 16) => {
  r(x + paint.lean, y, 24, h, CLAY);
  paint.head = [Math.round(x + paint.lean), Math.round(y)];
  dressed.body?.(Math.round(x + paint.lean), Math.round(y), Math.round(h));
};
var stub = (x, y, isRight = false) => {
  r(x + paint.lean, y - paint.shrug, 5, 4, CLAY);
  if (dressed.arm === void 0) return;
  const { length } = paint.parts;
  dressed.arm(Math.round(x + paint.lean), Math.round(y - paint.shrug), isRight);
  dressed.sleeve = paint.parts.length - length;
};
var legs = (x, y) => [2, 6, 16, 20].forEach((q) => r(x + q, y - 1, 2, 5, CLAY));
var hand = (x, y) => r(x, y - paint.shrug, 4, 4, HAND);
var keys = (x, y, n, gap2) => times(n, (i) => r(x + i * gap2, y, gap2 > 3 ? 2 : 1, 1, GRAY));
var REACH = { open: [0, 2], shut: [1, 3], happy: [2, 4] };
var inView = (left, y, look, gap2) => {
  const { view } = dressed;
  if (view === void 0) return [left, y, gap2];
  const [x, top] = paint.head;
  const [before, after] = REACH[look];
  const [from, to] = [x + view[0] + before, x + view[1] - after];
  const wide = Math.min(gap2, to - from);
  return [Math.max(from, Math.min(to - wide, left)), Math.max(top + (view[3] ?? 0), Math.min(y, top + view[2] - 4)), wide];
};
var eyes = (ahead, high, look, apart = 12) => {
  if (clicked.him?.(ahead, high, apart) === true) return;
  dressed.face?.(...inView(ahead, high, "open", apart));
  const [left, y, gap2] = inView(ahead, high, look === "open" && paint.isBlinking ? "shut" : look, apart);
  [left, left + gap2].forEach((x) => {
    if (look === "open" && !paint.isBlinking) return r(x, y, 2, 4, INK);
    if (look !== "happy") return r(x - 1, y + 2, 4, 1, INK);
    r(x - 2, y + 2, 2, 2, INK);
    r(x, y, 2, 2, INK);
    r(x + 2, y + 2, 2, 2, INK);
  });
};

// ../busy-clawd/hooks/idles.ts
var PINK = "#ee8fb4";
var during = (t, from, to, soft2 = 4) => ease(t, from, from + soft2) - ease(t, to - soft2, to);
var wave = (t, period) => Math.sin(t / period * Math.PI * 2);
var isIn = (t, from, to) => t >= from && t < to;
var him = ({ look = "open", ex = 0, ey = 0, left = 0, right = 0, squash: squash2 = 0, lean = 0, dx = 0, feet = [0, 0, 0, 0], mouth } = {}) => {
  const { into } = paint;
  const at = (dx + lean) * into;
  const give = Math.round(squash2 * into);
  [2, 6, 16, 20].forEach((q, i) => r(12 + dx * into + q, 43, 2, 5 - Math.round((feet[i] ?? 0) * into), CLAY));
  stub(8 + at, 36 - left * into + give);
  stub(35 + at, 36 - right * into + give, true);
  body(12 + at, 28 + give, 16 - give);
  if (mouth !== void 0 && dressed.isCovered !== true) {
    const [size, y] = mouth;
    r(24 - size / 2, dressed.mouth === void 0 ? y : 28 + give + dressed.mouth - size, size, size, INK);
  }
  if (look !== "none") eyes(16 + at + ex * into, 32 + give + ey * into, into < 0.5 ? "open" : look, 14);
};
var thing = (draw, away = 24) => {
  const { drop } = paint;
  paint.drop += away * (1 - paint.into);
  draw();
  paint.drop = drop;
};
var mug = (x, y, t) => {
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
};
var note = (x, y, isWhole) => {
  r(x, y + 4, 3, 2, LINE);
  if (!isWhole) return;
  r(x + 2, y, 1, 5, LINE);
  r(x + 3, y, 2, 1, LINE);
};
var IDLES = [
  { name: "Looks around", lasts: 36, draw: (t) => him({ ex: isIn(t, 3, 13) ? -3 : isIn(t, 17, 30) ? 3 : 0, look: isIn(t, 14, 16) ? "shut" : "open" }) },
  { name: "Looks at the message box", lasts: 30, draw: (t) => him({ ey: 3 * during(t, 2, 26), look: isIn(t, 13, 15) ? "shut" : "open" }) },
  {
    name: "Yawns",
    lasts: 34,
    draw: (t) => {
      const open = during(t, 4, 26, 7);
      him({ look: open > 0.25 ? "shut" : "open", squash: -1.6 * open, left: 2 * open, right: 2 * open, mouth: [Math.round(open * paint.into * 5), 37 - open * 1.5] });
    }
  },
  {
    name: "Stretches",
    lasts: 36,
    draw: (t) => {
      const up = during(t, 3, 30, 8);
      him({ look: up > 0.4 ? "shut" : "open", squash: -2.6 * up, left: 9 * up, right: 9 * up, lean: isIn(t, 13, 21) ? wave(t - 13, 8) : 0 });
    }
  },
  { name: "Taps his foot", lasts: 40, draw: (t) => him({ feet: [0, 0, 0, isIn(t, 4, 36) && Math.floor(t / 2) % 2 === 1 ? 2 : 0], ex: isIn(t, 12, 28) ? 2 : 0 }) },
  { name: "Sways", lasts: 48, draw: (t) => him({ lean: 2 * wave(t, 24), look: isIn(t, 6, 42) ? "shut" : "open" }) },
  {
    name: "Hums a tune",
    lasts: 56,
    draw: (t) => {
      him({ look: isIn(t, 5, 50) ? "shut" : "open", squash: isIn(t, 4, 50) ? Math.max(0, wave(t, 6)) : 0 });
      [6, 20, 34].forEach((from, i) => {
        const u = t - from;
        if (u > 0 && u < 20 && paint.into > 0.5) note(41 + i * 3 + wave(u, 12), 30 - u * 0.65, u > 1.5 && u < 18.5 && paint.into === 1);
      });
    }
  },
  { name: "Waves", lasts: 30, draw: (t) => him({ look: isIn(t, 4, 26) ? "happy" : "open", right: 7 * during(t, 2, 27) + (isIn(t, 6, 23) ? 2 * wave(t, 5) : 0) }) },
  {
    name: "Has a coffee",
    lasts: 80,
    draw: (t) => {
      const has = during(t, 0, 78, 5);
      const sip = during(t, 18, 34, 6) + during(t, 50, 64, 6);
      him({ look: sip > 0.7 ? "shut" : "open", right: sip - has });
      const x = 38 - sip * 14;
      const y = 48 - has * 13 - sip;
      thing(() => {
        mug(x, y, t);
        hand(x + 5, y + 1);
      });
    }
  },
  {
    name: "Reads a little book",
    lasts: 100,
    draw: (t) => {
      const y = 49 - 9 * during(t, 0, 98, 6);
      him({ ey: isIn(t, 2, 96) ? 1 : 0, ex: isIn(t, 2, 96) ? Math.round(wave(t, 26) * 2) : 0 });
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
    name: "Meets a butterfly",
    lasts: 100,
    draw: (t) => {
      const come = ease(t, 0, 34);
      const go = ease(t, 66, 98);
      const flutter = 2 * (1 - during(t, 30, 70));
      const tall = dressed.hat?.over(9, 14) ?? 0;
      const x = 66 - come * 43 - go * 26 + wave(t, 13) * flutter;
      const y = -7 + come * (31 - tall) - go * (33 - tall) + wave(t, 9) * flutter;
      const isResting = come >= 1 && go <= 0 && paint.into === 1;
      him({ ex: isIn(t, 1, 97) && x > 34 ? 3 : 0, ey: isIn(t, 1, 97) ? -2 : 0, look: isIn(t, 46, 60) ? "happy" : "open" });
      const wing = Math.floor((t + 9 * (1 - paint.into)) / (isResting ? 6 : 1.5)) % 2 === 0 ? 2 : 1;
      thing(() => {
        r(x - wing, y, wing, 3, BLUE);
        r(x + 1, y, wing, 3, BLUE);
        r(x, y, 1, 4, PALE);
      }, -30);
    }
  },
  {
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
    name: "Goes for a little stroll",
    lasts: 84,
    draw: (t) => {
      const dx = -12 * ease(t, 2, 28) + 12 * ease(t, 48, 74);
      const isWalking = isIn(t, 3, 27) || isIn(t, 49, 73);
      const step2 = paint.into < 1 && dx !== 0 ? Math.floor(paint.into * 8) % 2 : isWalking ? Math.floor(t / 2) % 2 : -1;
      const up = (side) => step2 === side ? 2 : 0;
      him({ dx, ex: isIn(t, 1, 30) ? -3 : isIn(t, 46, 75) ? 3 : 0, feet: [up(0), up(1), up(0), up(1)] });
    }
  },
  {
    name: "Sneezes",
    lasts: 40,
    draw: (t) => {
      const breath = ease(t, 3, 17) - ease(t, 17.5, 18.5);
      const burst = ease(t, 17.5, 18.5) - ease(t, 19, 23);
      him({ look: isIn(t, 7, 23) || isIn(t, 28, 30) ? "shut" : "open", squash: -1.6 * breath + 3 * burst, lean: -2 * breath + 2 * burst });
      if (isIn(t, 18, 27) && paint.into > 0.5 && dressed.isSealed !== true) times(4, (i) => r(40 + (t - 18) * (1 + i * 0.35), 36 + (i - 1.5) * (t - 17) * 0.4, 1, 1, PALE));
    }
  },
  {
    name: "Balances on one side",
    lasts: 56,
    draw: (t) => {
      const up = during(t, 3, 52, 6);
      him({ feet: [3 * up, 3 * up, 0, 0], lean: 2 * up + during(t, 9, 46) * wave(t - 11, 11), left: 3 * up + up * wave(t, 11), right: 3 * up - up * wave(t, 11), ey: up > 0.5 ? 1 : 0 });
    }
  },
  {
    name: "Bounces a ball",
    lasts: 72,
    draw: (t) => {
      const p = t % 9 / 9;
      const has = during(t, 0, 72, 4);
      const y = 45 - 13 * 4 * p * (1 - p) * has;
      const isAt = isIn(t, 1, 71);
      him({ ex: isAt ? 3 : 0, ey: isAt && y > 38 ? 2 : 0, right: (isIn(p, 0.3, 0.7) ? 1 : -2) * has });
      thing(() => {
        const at = 3.5 * (1 - during(t, 0, 72, 2));
        r(42 + 14 * (1 - has), y + at, 3, 3, RED);
        r(42 + 14 * (1 - has), y + at, 1, 1, PINK);
      });
    }
  },
  {
    name: "Watches a sprout grow",
    lasts: 110,
    draw: (t) => {
      const tall = Math.round(9 * ease(t, 6, 60) * (1 - ease(t, 98, 109)) * paint.into);
      const isAt = isIn(t, 2, 108);
      him({ ex: isAt ? 3 : 0, ey: isIn(t, 10, 60) ? 2 : isAt ? 1 : 0, look: isIn(t, 66, 90) ? "happy" : "open" });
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
    name: "Listens to music",
    lasts: 84,
    draw: (t) => {
      const on = during(t, 0, 83, 8) * paint.into;
      const nod = isIn(t, 9, 74) ? Math.max(0, wave(t - 9, 7)) * 1.4 : 0;
      const y = 27 + Math.round(nod * paint.into) + 23 * (1 - on);
      const headphones = () => {
        r(12, y - 1, 24, 2, GRAY);
        r(10, y, 2, 4, GRAY);
        r(36, y, 2, 4, GRAY);
        r(9, y + 3, 4, 6, PALE);
        r(35, y + 3, 4, 6, PALE);
      };
      const { hat: hat3 } = dressed;
      const has = hat3?.isOnEars !== true;
      if (has && on < 1) headphones();
      him({ look: isIn(t, 7, 77) ? "shut" : "open", squash: nod, feet: [0, 0, 0, nod > 0.7 ? 1 : 0] });
      if (!has || on < 1) return;
      headphones();
      hat3?.draw(hat3.x, hat3.y);
      dressed.over?.();
    }
  },
  {
    name: "Catches a leaf on his head",
    lasts: 84,
    draw: (t) => {
      const fall = Math.min(1, t / 36);
      const slip = Math.max(ease(t, 58, 72), 1 - paint.into);
      const isDown = fall >= 1;
      const tall = dressed.hat?.over(11, 15) ?? 0;
      const side = dressed.hat === void 0 ? 1 : -1;
      him({ ey: isIn(t, 1, 34) ? -2 : 0, ex: t < 34 ? Math.round(wave(t, 18) * 2) : isIn(t, 58, 80) ? 3 * side : 0, lean: isIn(t, 52, 60) ? wave(t, 4) : 0, look: isIn(t, 37, 40) ? "shut" : "open" });
      const x = 23 + slip * (side > 0 ? 18 : -20) + (isDown ? 0 : wave(t, 18) * 6 * (1 - slip));
      const high = -3 + fall * (29 - tall);
      const y = high + slip * slip * (46 - high) + 4 * Math.max(ease(t, 74, 82), ease(slip, 0.9, 1) * (paint.into < 1 ? 1 : 0));
      r(x, y, 4, 2, GOLD);
      r(x + 1, y - 1, 2, 1, GOLD);
    }
  },
  {
    name: "Hides, then peeks",
    lasts: 60,
    draw: (t) => {
      const tall = dressed.hat?.tall ?? 0;
      const under = ((19 + tall) * during(t, 2, 56, 6) - (9 + tall) * during(t, 14, 46, 6)) * paint.into;
      paint.drop += under;
      him({ ex: isIn(t, 18, 28) ? -3 : isIn(t, 31, 42) ? 3 : 0, look: isIn(t, 28, 31) ? "shut" : "open" });
      paint.drop -= under;
    }
  },
  {
    name: "Scratches his head",
    lasts: 36,
    draw: (t) => him({ right: 9 * during(t, 2, 32) + (isIn(t, 7, 27) ? 1.5 * wave(t, 3) : 0), ex: isIn(t, 5, 28) ? 2 : 0, ey: isIn(t, 5, 28) ? -2 : 0 })
  },
  {
    name: "Turns round",
    lasts: 60,
    draw: (t) => {
      const slide = (t < 8 ? ease(t, 2, 8) * 7 : t > 46 ? -7 * (1 - ease(t, 46, 53)) : 24) * paint.into;
      paint.turned = Math.round(slide);
      him({ look: "none", lean: isIn(t, 14, 40) ? wave(t, 13) : 0 });
      within(12, 0, 36, 48, () => dressed.face?.(16 + slide, 32, 14));
      paint.turned = 0;
      const [from, to] = dressed.view ?? [0, 24];
      [16, 30].forEach((x) => {
        const at = x + slide;
        if (at >= 12 + Math.max(1, from) && at <= 10 + Math.min(23, to)) r(at, 32, 2, 4, INK);
      });
    }
  },
  {
    name: "Blows a bubble",
    lasts: 60,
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
    name: "Sweeps up",
    lasts: 80,
    draw: (t) => {
      const has = during(t, 0, 78, 6);
      const sweep2 = isIn(t, 10, 70) ? wave(t, 10) * 3 : 0;
      const y = 48 - 21 * has;
      const isAt = isIn(t, 2, 76);
      him({ ex: isAt ? 3 : 0, ey: isAt ? 2 : 0, right: has });
      thing(() => {
        r(42 + sweep2 * 0.4, y, 1, 16, HAND);
        r(40 + sweep2, y + 16, 6, 2, GRAY);
        r(39 + sweep2, y + 18, 8, 3, GOLD);
        hand(39 + sweep2 * 0.3, y + 8);
      });
      if (isIn(t, 10, 66) && paint.into > 0.5) times(3, (i) => r(50 + i * 3 + (t + i * 5) % 10 * 0.6, 46 - (t + i * 3) % 10 * 0.3, 1, 1, LINE));
    }
  }
];

// ../busy-clawd/hooks/costumes.ts
var INKS = {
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
var ink = (letter2) => INKS[letter2] ?? INK;
var picture = (...rows) => {
  const pieces = [];
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const [{ length: w }, letter2 = "i"] = run;
      const above = pieces.find((one) => one.x === run.index && one.w === w && one.letter === letter2 && one.y + one.h === y);
      if (above === void 0) pieces.push({ x: run.index, y, w, h: 1, letter: letter2 });
      else above.h += 1;
    }
  });
  return (left, top) => {
    const x = Math.round(left);
    const y = Math.round(top);
    pieces.forEach((one) => one.letter === "w" && edge(x + one.x, y + one.y, one.w, one.h));
    pieces.forEach((one) => put(x + one.x, y + one.y, one.w, one.h, ink(one.letter)));
  };
};
var small = (rows) => {
  const draw = picture(...rows);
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
var allRound = (at, spots, draw) => [-24, 0, 24].forEach((by) => spots.forEach(([x, down], i) => draw(at + by + x, down, i)));
var sleeve = (letter2, cuff = letter2) => (x, y, isRight) => {
  const from = isRight ? x : x + 2;
  if (letter2 === "w") r(from, y, 3, 4, LINE);
  put(from, letter2 === "w" ? y + thin() : y, 3, letter2 === "w" ? 4 - 2 * thin() : 4, ink(letter2));
  if (cuff !== letter2) r(x + 2, y, 1, 4, ink(cuff));
};
var vee = (at, top, wide, rows, letter2, lapel = "") => times(rows, (i) => {
  const [x, w] = [at + 12 - wide / 2 + i, wide - i * 2];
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
var CLOTHES = {
  chef: clothes(
    "Chef’s jacket",
    ["wwwppppwww", "wwwwwwwwww", "wwwkwwkwww", "wwwwwwwwww", "wwwkwwkwww", "wwwwwwwwww"],
    "w",
    (at, top) => {
      r(at + 6, top, 12, 1, PALE);
      times(4, (i) => {
        r(at + 8, top + 2 + i * 2, 1, 1, ink("k"));
        r(at + 15, top + 2 + i * 2, 1, 1, ink("k"));
      });
      put(at + 17.5, top + 1, 0.5, 16, LINE);
    },
    sleeve("w")
  ),
  hivis: clothes("Hi-vis vest", ["LyLxxxxLyL", "LyLLkkLLyL", "yyyyyyyyyy", "yyyyyyyyyy", "LyLLkkLLyL", "LyLLkkLLyL"], "", (at, top) => {
    r(at - 24, top, 72, 20, ink("L"));
    [4, 18].forEach((x) => r(at + x, top, 2, 20, GRAY));
    r(at - 24, top + 3, 72, 2, GRAY);
    r(at + 8, top, 8, 1, CLAY);
    r(at + 11.5, top + 1, 1, 20, ink("k"));
  }),
  sheriff: clothes(
    "Sheriff",
    ["TTTxxxxTTT", "TTThhhhToT", "TTThhhhooo", "TTThhhhToT", "TTThhhhTTT", "TTThhhhTTT"],
    "T",
    (at, top) => {
      r(at + 8, top, 8, 20, ink("h"));
      r(at + 10, top, 4, 1, CLAY);
      r(at + 7, top, 1, 20, ink("d"));
      r(at + 16, top, 1, 20, ink("d"));
      STAR(at + 18, top + 1);
    },
    sleeve("h")
  ),
  wizard: clothes(
    "Wizard’s robe",
    ["vvoxxxxovv", "vvvoxxovvv", "vYvvoovvvv", "vvvvoovvYv", "vvYvoovvvv", "vvvvoovvvv"],
    "v",
    (at, top) => {
      vee(at, top, 8, 3, "x", "o");
      r(at + 11, top + 4, 2, 14, GOLD);
      allRound(at, [[3, 2], [19, 3], [6, 5]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
    },
    sleeve("v", "o")
  ),
  space: clothes(
    "Space suit",
    ["yyyyyyyyyy", "wwwwwwwwww", "wyyyyyyyyw", "wyryoybbyw", "wyyyyyyyyw", "wwwwwwwwww"],
    "w",
    (at, top) => {
      r(at - 24, top, 72, 1, GRAY);
      r(at + 6, top + 2, 12, 4, GRAY);
      r(at + 7, top + 3, 2, 2, RED);
      r(at + 10, top + 3, 2, 2, GOLD);
      r(at + 13, top + 3, 4, 2, BLUE);
    },
    sleeve("w", "b")
  ),
  robe: {
    name: "Royal robe",
    icon: small([".wkwwwwkw.", ".wwkwwkww.", ".rrroorrr.", "rrrroorrrr", "rrrroorrrr", "wwwwwwwwww"]),
    arm: sleeve("r", "w"),
    body: (x, y, h) => {
      const at = x + paint.turned;
      flare(x, y, h, RED, PAPER);
      within(x, y + COLLAR, x + 24, y + h, () => {
        r(x, y + 10, 24, 20, RED);
        r(at + 11, y + 12, 2, 20, GOLD);
      });
      r(x, y + 10, 24, 2, PAPER);
      [2, 7, 16, 21].forEach((spot, i) => within(x, y, x + 24, y + 30, () => r(at + spot, y + 10 + i % 2, 1, 1, ink("k"))));
    }
  },
  gown: clothes(
    "Graduation gown",
    ["kkokxxkokk", "kkookkookk", "kkookkookk", "kkookkookk", "kkookkookk", "kkkkkkkkkk"],
    "k",
    (at, top) => {
      vee(at, top, 6, 3, "x");
      times(6, (i) => {
        r(at + 5 + Math.min(i, 3), top + i, 3, 1, GOLD);
        r(at + 16 - Math.min(i, 3), top + i, 3, 1, GOLD);
      });
      r(at + 8, top + 6, 3, 10, GOLD);
      r(at + 13, top + 6, 3, 10, GOLD);
    },
    sleeve("k")
  ),
  karate: clothes(
    "Karate suit",
    ["wwlxxxxlww", "wwwlxxlwww", "wwwwllwwww", "kkkkkkkkkk", "wwwkwwkwww", "wwwkwwkwww"],
    "w",
    (at, top) => {
      vee(at, top, 6, 3, "x", "l");
      r(at - 24, top + 3, 72, 2, ink("k"));
      r(at + 9, top + 5, 2, 3, ink("k"));
      r(at + 13, top + 5, 2, 3, ink("k"));
    },
    sleeve("w")
  ),
  bee: clothes(
    "Bee",
    ["oooooooooo", "oooooooooo", "dddddddddd", "dddddddddd", "oooooooooo", "oooooooooo", "dddddddddd"],
    "o",
    (at, top) => times(4, (i) => r(at - 24, top + 1 + i * 4, 72, 2, ink("d")))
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
    (at, top) => {
      r(at + 7, top, 10, 20, ink("K"));
      r(at + 8, top, 8, 20, PAPER);
      if (dressed.isTied !== true) BOW(at + 8, top);
      [4, 6, 8].forEach((down) => r(at + 11.5, top + down, 1, 1, INK));
    },
    sleeve("k", "w")
  ),
  waistcoat: clothes(
    "Waistcoat and tie",
    ["TdWWggWWdT", "TTdWggWdTT", "TTTdggdTTT", "TTTTggTTTT", "TTTTooTTTT", "TTTTTTTTTT"],
    "T",
    (at, top) => {
      vee(at, top, 8, 4, "W", "d");
      if (dressed.isTied !== true) {
        r(at + 11, top, 2, 5, GREEN);
        r(at + 10, top + 5, 4, 1, GREEN);
      }
      ;
      [7, 9].forEach((down) => r(at + 11, top + down, 2, 1, GOLD));
      [3, 17].forEach((x) => r(at + x, top + 4, 4, 1, ink("d")));
    },
    sleeve("w")
  ),
  hawaii: clothes(
    "Holiday shirt",
    ["qWqxxxxqqq", "WWWqxxqqoq", "qWqqqqqooo", "qqqoqqqqoq", "qqoooqqWqq", "qqqoqqWWWq", "qqqqqqqWqq"],
    "q",
    (at, top) => {
      vee(at, top, 8, 3, "x");
      allRound(at, [[2, 1], [19, 0], [15, 3], [6, 4], [21, 5], [12, 7]], (x, down, i) => {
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
    (at, top) => {
      r(at + 4, top, 16, 2, ink("O"));
      r(at + 9, top, 6, 1, CLAY);
      r(at + 11, top + 2, 2, 14, ink("O"));
      r(at + 2, top + 5, 6, 1, ink("O"));
      r(at + 16, top + 5, 6, 1, ink("O"));
    },
    sleeve("Y", "O")
  ),
  bathrobe: clothes(
    "Bathrobe",
    ["bbWxxxxWbb", "bbbWxxWbbb", "bbbbWWbbbb", "WWWWWWWWWW", "bbbbWWbbbb", "bbbbbWbbbb"],
    "b",
    (at, top) => {
      vee(at, top, 6, 4, "x", "w");
      r(at - 24, top + 4, 72, 1, PAPER);
      r(at + 10, top + 4, 4, 2, PAPER);
      r(at + 13, top + 5, 1, 3, PAPER);
    },
    sleeve("b", "w")
  ),
  breton: clothes(
    "Striped jumper",
    ["wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww"],
    "w",
    (at, top) => times(5, (i) => r(at - 24, top + 1 + i * 2, 72, 1, ink("n"))),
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
    (at, top) => {
      r(at + 11, top, 2, 20, PAPER);
      [16, 14, 10].forEach((w, i) => r(at + 12 - w / 2, top + 1 + i * 2, w, 1, PAPER));
      r(at + 7, top + 8, 10, 2, PAPER);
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
    (at, top) => {
      times(12, (i) => r(at - 24 + i * 6, top + 2, 3, 1, PAPER));
      times(12, (i) => r(at - 21 + i * 6, top + 3, 3, 1, PAPER));
      r(at - 24, top + 5, 72, 2, GREEN);
      times(12, (i) => r(at - 23 + i * 6, top + 8, 2, 1, PAPER));
    },
    sleeve("r", "g")
  ),
  santa: clothes(
    "Santa suit",
    ["rrWWWWWWrr", "rrrrWWrrrr", "kkkooookkk", "kkkooookkk", "rrrrWWrrrr", "rrrrWWrrrr"],
    "r",
    (at, top) => {
      r(at + 10, top, 4, 20, PAPER);
      r(at + 6, top, 12, 1, PAPER);
      r(at - 24, top + 3, 72, 2, ink("k"));
      r(at + 9, top + 3, 6, 2, GOLD);
    },
    sleeve("r", "w")
  ),
  hoodie: clothes(
    "Hoodie",
    ["vVVxxxxVVv", "vvVWVVWVvv", "vvvWvvWvvv", "vvvvvvvvvv", "vvVVVVVVvv", "vVVVVVVVVv"],
    "v",
    (at, top) => {
      r(at + 4, top, 16, 2, ink("V"));
      r(at + 8, top, 8, 1, CLAY);
      r(at + 9, top + 1, 1, 3, PAPER);
      r(at + 14, top + 1, 1, 3, PAPER);
      r(at + 6, top + 5, 12, 9, ink("V"));
    },
    sleeve("v")
  ),
  varsity: clothes(
    "Varsity jacket",
    ["rrrWWWWrrr", "rrrrWWrooo", "rrrrWWrorr", "rrrrWWrorr", "rrrrWWrooo", "rrrrWWrrrr"],
    "r",
    (at, top) => {
      r(at + 6, top, 12, 1, PAPER);
      r(at + 11, top + 1, 2, 20, PAPER);
      picture("oooo", "oo..", "oo..", "oooo")(at + 16, top + 2);
    },
    sleeve("w", "r")
  ),
  heart: clothes(
    "Heart T-shirt",
    ["wwwxxxxwww", "wwrrwwrrww", "wwrrrrrrww", "wwrrrrrrww", "wwwrrrrwww", "wwwwrrwwww", "wwwwwwwwww"],
    "w",
    (at, top) => {
      r(at + 8, top, 8, 1, CLAY);
      picture(".rr.rr.", "rrrrrrr", ".rrrrr.", "..rrr..", "...r...")(at + 8.5, top + 1);
    },
    sleeve("w")
  ),
  strawberry: clothes("Strawberry", ["GGGGGGGGGG", "rGGrGGrGGr", "rrrrrrrrrr", "rYrrrYrrYr", "rrrYrrrYrr", "rrrrrrrrrr", "rrYrrrYrrr"], "r", (at, top) => {
    r(at - 24, top, 72, 1, ink("G"));
    times(12, (i) => r(at - 24 + i * 6, top + 1, 4, 1, ink("G")));
    times(12, (i) => r(at - 23 + i * 6, top + 2, 2, 1, ink("G")));
    allRound(at, [[4, 4], [10, 3], [16, 4], [21, 3], [7, 6], [13, 6], [19, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
  }),
  lab: clothes(
    "Lab coat",
    ["wwqqqqqqww", "wwwqqqqwww", "wwwwqqwwww", "wwwwlwwrww", "wwwwlwpppw", "wwwwlwwwww"],
    "w",
    (at, top, hem) => {
      vee(at, top, 8, 4, "q", "l");
      vee(at, top, 8, 4, "q");
      times(4, (i) => r(at + 6 + i, top + i, 1, 1, PALE));
      put(at + 11.5, top + 4, 1, hem - top - 4, LINE);
      r(at + 17, top + 3, 4, 2, PALE);
      r(at + 18, top + 2, 1, 2, RED);
    },
    sleeve("w")
  ),
  scrubs: clothes(
    "Scrubs",
    ["mmgxxxxgmm", "mmmgxxgmmm", "mmmmggmmmm", "mmmmmmmmmm", "mmmmmmgggm", "mmmmmmmmmm"],
    "m",
    (at, top) => {
      vee(at, top, 8, 4, "x", "g");
      r(at + 17, top + 3, 4, 4, GREEN);
      r(at + 17, top + 4, 4, 3, MINT);
    },
    sleeve("m")
  ),
  dungarees: clothes("Dungarees", [".uu....uu.", ".uo....ou.", ".uuuuuuuu.", ".uubbbbuu.", "uuubbbbuuu", "uuuuuuuuuu", "uuuuuuuuuu"], "", (at, top, hem) => {
    const x = at - paint.turned;
    r(x + 4, top, 3, 4, ink("u"));
    r(x + 17, top, 3, 4, ink("u"));
    r(at + 4, top + 2, 16, 14, ink("u"));
    r(x, Math.min(top + 4, hem - 1), 24, 14, ink("u"));
    r(at + 5, top + 2, 1, 1, GOLD);
    r(at + 18, top + 2, 1, 1, GOLD);
    r(at + 9, top + 3, 6, 3, ink("b"));
  }),
  apron: clothes("Striped apron", [".u......u.", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu"], "", (at, top, hem) => {
    r(at + 6, top, 1, 3, PAPER);
    r(at + 17, top, 1, 3, PAPER);
    const x = at - paint.turned;
    r(x, Math.min(top + 4, hem - 1), 24, 1, PAPER);
    if (isBack()) STRINGS(x + 9.5, top + 3);
    times(7, (i) => r(at + 5 + i * 2, top + 1, 2, 20, i % 2 === 0 ? ink("u") : PAPER));
  }),
  football: clothes(
    "Football shirt",
    ["uuWxxxxWuu", "uuuuuuuuuu", "uuWuWWWuuu", "uuWuWuWuuu", "uuWuWuWuuu", "uuWuWWWuuu", "uuuuuuuuuu"],
    "u",
    (at, top) => {
      r(at + 7, top, 10, 1, PAPER);
      r(at + 9, top, 6, 1, CLAY);
      TEN(at + 9, top + 2);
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
    (at, top) => {
      times(24, (i) => put(at - 24 + i * 3, top, 1, 20, ink("p")));
      vee(at, top, 6, 2, "x", "w");
      r(at + 11, top + 3, 2, 1, PAPER);
      r(at + 11, top + 5, 2, 1, PAPER);
    },
    sleeve("b", "w")
  ),
  melon: clothes("Watermelon", ["rrrrrrrrrr", "rirrrirrir", "rrrrrrrrrr", "rrrirrrirr", "rrrrrrrrrr", "WWWWWWWWWW", "gggggggggg"], "r", (at, top, hem) => {
    allRound(at, [[3, 1], [9, 2], [15, 1], [20, 2], [6, 4], [12, 5], [18, 4]], (x, down) => r(x, top + down, 1, 1, INK));
    r(at - 24, hem - 2, 72, 1, PAPER);
    r(at - 24, hem - 1, 72, 1, GREEN);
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
      const at = x + paint.turned;
      r(x - 1, y + 11, 26, h - 11, LINE);
      r(x, y + 10, 24, h - 10, LINE);
      put(x + thin(), y + 10, 24 - 2 * thin(), h - 10 - thin(), PAPER);
      put(x - 1 + thin(), y + 11 + thin(), 26 - 2 * thin(), h - 12 - thin() * 2, PAPER);
      within(x, y + 10, x + 24, y + h, () => [1, 4, 7].forEach((down) => r(at + 11, y + 10 + down, 2, 2, ink("k"))));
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
  cow: clothes("Cow", ["wwwwwwwwkk", "wkkwwwwwkk", "kkkkwwwwww", "wkkwwwkkww", "wwwwwkkkkw", "wwwwwwkkww"], "w", (at, top) => {
    allRound(at, [[0, 0]], (x) => {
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
  }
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
var pair = (across, up, ...rows) => {
  const [left, right] = [picture(...rows), picture(...rows.map((row) => [...row].reverse().join("")))];
  return (x, y) => {
    left(x - across, y + up);
    right(x + 24, y + up);
  };
};
var WINGS = pair(9, 1, ".www.....", "wwwww....", "wwwwwww..", ".wwwwwwww", ".wwwwwwww", "...wwwwww", "....wwwww");
var BAT_WINGS = pair(9, 1, "v........", "vv.....vv", "vvvv.vvvv", "vvvvvvvvv", ".vvvvvvvv", ".vv.vv.vv", ".v...v..v");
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
    body: (x, y) => onFront(x, (at) => BEARD(at, y + 6))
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
      const at = nose(left, gap2);
      r(at - 1.5, y + 4, 3, 2, ink("c"));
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
      const at = nose(left, gap2);
      r(at - 7, y + 4.5, 14, 6, ink("b"));
      put(at - 5, y + 6.5, 10, 0.5, PAPER);
      put(at - 5, y + 8.5, 10, 0.5, PAPER);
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
      onFront(x, (at) => times(3, (i) => r(at + 15, y + 12 + i * 2, 5, 2, i % 2 === 0 ? RED : ink("h"))));
      times(5, (i) => r(x - 1 + i * 6, y + 9, i === 4 ? 2 : 6, 3, i % 2 === 0 ? RED : ink("h")));
    }
  },
  bowTie: {
    name: "Bow tie",
    icon: small(["uu......uu", "uuuunnuuuu", "uuuunnuuuu", "uuuunnuuuu", "uu......uu"]),
    ...NECK,
    body: (x, y) => onFront(x, (at) => BOW_TIE(at + 6, y + 9))
  },
  tie: { name: "Tie", icon: small([".uuuu.", "..uu..", ".bbbb.", ".uuuu.", ".bbbb.", ".uuuu.", "..uu.."]), ...NECK, body: (x, y) => onFront(x, (at) => TIE(at + 9, y + 9)) },
  bandana: {
    name: "Neckerchief",
    icon: small(["rrrrrrrrrr", "rrrrrrrrrr", "...rRRr...", "..rrRRrr..", ".rrr..rrr.", ".rr....rr."]),
    ...NECK,
    body: (x, y) => {
      r(x, y + 9, 24, 2, RED);
      onFront(x, (at) => KNOT(at + 6, y + 10));
    }
  },
  medal: {
    name: "Gold medal",
    icon: small([".uu....uu.", "..uu..uu..", "...uoou...", "..oOOOOo..", "..oOooOo..", "..oOOOOo..", "...oooo..."]),
    ...NECK,
    body: (x, y) => onFront(x, (at) => MEDAL(at + 7, y + 9))
  },
  badge: {
    name: "Work badge",
    icon: small([".gg....gg.", "..gg..gg..", ".wwwwwwww.", ".wuuwllww.", ".wuuwwwww.", ".wuuwllww.", ".wwwwwwww."]),
    ...NECK,
    body: (x, y) => onFront(x, (at) => BADGE(at + 7, y + 9))
  },
  bell: {
    name: "Collar with a bell",
    icon: small(["rrrrrrrrrr", "rrrrrrrrrr", "...oooo...", "..oooooo..", "..ooiioo..", "...oooo..."]),
    ...NECK,
    body: (x, y) => {
      r(x, y + 9, 24, 2, RED);
      onFront(x, (at) => BELL(at + 10, y + 10));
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
    body: (x, y) => onFront(x, (at) => STETHOSCOPE(at + 5, y + 9))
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
  }
};
var REDS = ["robe", "gift", "christmas", "santa", "varsity", "strawberry", "melon", "hero"];
var YELLOWS = ["bee", "raincoat", "duckling"];
var BLUES = ["dungarees", "apron", "football"];
var DARKS = ["suit", "gown", "tuxedo", "skeleton", "penguin"];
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

// ../busy-clawd/hooks/wardrobe.ts
var JACKET = "#3f4c6b";
var LAPEL = "#56658a";
var KNOT2 = "#9c2430";
var COLLAR2 = 10;
var suit = (x, y, h) => within(x, y + COLLAR2, x + 24, y + h, () => {
  const top = y + COLLAR2;
  r(x, top, 24, 20, JACKET);
  const at = x + paint.turned;
  times(3, (i) => {
    r(at + 8 + i, top + i * 2, 8 - i * 2, 2, PAPER);
    r(at + 7 + i, top + i * 2, 1, 2, LAPEL);
    r(at + 16 - i, top + i * 2, 1, 2, LAPEL);
  });
  if (dressed.isTied === true) return;
  r(at + 11, top, 2, 5, RED);
  r(at + 11, top + 2, 2, 1, KNOT2);
  r(at + 10, top + 5, 4, 2, RED);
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
  const top = Math.max(...pieces.map(([, at]) => -at));
  const hangs = Math.max(0, ...pieces.filter(([left, , w]) => left < 21 && left + w > 3).map(([, at, , h]) => Math.floor(at + h)));
  const low = 1 + Math.max(0, Math.min(FOREHEAD, FOREHEAD + 1 - hangs, LEAST - 1 - room));
  const to = (at) => half(at >= 1 ? at + low - 1 : low - (1 - at) * (room + low) / (top + 1));
  pieces.forEach(([left, at, w, h, color]) => put(x + left, y + to(at), w, Math.max(0.5, to(at + h) - to(at)), color));
};
var WARDROBE = {
  hat: { santa: { name: "Santa hat", draw: santa }, ...Object.fromEntries(Object.entries(HATS).map(([key, { draw, ...rest }]) => [key, { ...rest, draw: (x, y) => draw(x, y, 0) }])) },
  clothes: { suit: { name: "Suit", body: suit, arm: sleeve2 }, ...CLOTHES },
  accessory: ACCESSORIES
};
var SLOTS = ["hat", "clothes", "accessory"];
var THERE_IS = { hat: Object.keys(WARDROBE.hat), clothes: Object.keys(WARDROBE.clothes), accessory: Object.keys(WARDROBE.accessory) };
var NOTHING = {};
var lookFrom = (kept) => {
  const names = Object(kept);
  const worn2 = SLOTS.flatMap((slot) => typeof names[slot] === "string" && Object.hasOwn(WARDROBE[slot], names[slot]) ? [{ [slot]: names[slot] }] : []);
  return worn2.length === 0 ? NOTHING : Object.assign({}, ...worn2);
};
var everyoneFrom = (kept) => {
  const { him: him3, minis } = Object(kept);
  const [a, b, c, d, e] = Array.isArray(minis) ? minis : [];
  return { him: lookFrom(him3 ?? (minis === void 0 ? kept : void 0)), minis: [lookFrom(a), lookFrom(b), lookFrom(c), lookFrom(d), lookFrom(e)] };
};
var NOBODY = { him: NOTHING, minis: [NOTHING, NOTHING, NOTHING, NOTHING, NOTHING] };
var isSameLook = (one, other2) => one === other2 || SLOTS.every((slot) => one[slot] === other2[slot]);
var isSameEveryone = (one, other2) => isSameLook(one.him, other2.him) && one.minis.every((look, i) => isSameLook(look, other2.minis[i] ?? NOTHING));
var MOST_FAVOURITES = 24;
var favouritesFrom = (kept) => (Array.isArray(kept) ? kept : []).map(everyoneFrom).filter((one, i, all2) => !isSameEveryone(one, NOBODY) && all2.findIndex((other2) => isSameEveryone(one, other2)) === i).slice(0, MOST_FAVOURITES);
var find = (shelf, name) => name !== void 0 && Object.hasOwn(shelf, name) ? shelf[name] : void 0;
var once = (work) => {
  const known = /* @__PURE__ */ new WeakMap();
  return (of2) => {
    const was = known.get(of2) ?? work(of2);
    known.set(of2, was);
    return was;
  };
};
var COLLARED = [0, 24, COLLAR2];
var between = (views) => views.reduce((one, other2) => one === void 0 || other2 === void 0 ? one ?? other2 : [Math.max(one[0], other2[0]), Math.min(one[1], other2[1]), Math.min(one[2], other2[2]), Math.max(one[3] ?? 0, other2[3] ?? 0)], void 0);
var APART = 14;
var spanOf = once((face) => {
  const pieces = piecesOf((x, y) => face(x, y, APART));
  return [Math.min(...pieces.map(([x]) => x)), Math.min(6, Math.max(...pieces.map(([x, , w]) => x + w)) - APART)];
});
var staysOn = (face, left, gap2) => {
  if (paint.turned !== 0) return left;
  const [before, after] = spanOf(face);
  const side = paint.head[0];
  return Math.max(side - before, Math.min(side + 24 - gap2 - after, left));
};
var hatOf = once(({ draw }) => piecesOf(draw));
var hoodOf = once((garment) => piecesOf((x, y) => garment.body(x, y, 16)).filter(([, y]) => y < 0));
var fitOf = (hasHat) => once((look) => {
  const { clothes: clothes3 = "", accessory = "", hat: under = "" } = look;
  const garment = find(WARDROBE.clothes, look.clothes);
  const extra = find(WARDROBE.accessory, look.accessory);
  const hat3 = hasHat ? find(WARDROBE.hat, look.hat) : void 0;
  const line = lineAround(accessory, clothes3, hat3 && under);
  const view = between([garment && (garment.view ?? COLLARED), extra?.view, hat3?.view]);
  const reaches = extra?.mouth ?? view?.[2];
  const mouth = reaches === Infinity ? void 0 : reaches;
  const its = hat3 === void 0 ? [] : hatOf(hat3);
  const all2 = [...its, ...garment === void 0 ? [] : hoodOf(garment)];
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
    tall: reach(its),
    low: Math.max(0, ...its.map(([, y, , h]) => y + h)),
    top: all2.length === 0 ? void 0 : { tall: reach(all2), over: (from, to) => reach(all2, from, to), isOnEars: its.some(([x, y, , h]) => x < 0 && y + h > 3) }
  };
});
var [hatted, hatless] = [fitOf(true), fitOf(false)];
var sleeves = [];
var shoulders;
var dress = (look = NOTHING, cap = 0) => {
  for (const key in dressed) delete dressed[key];
  sleeves = [];
  shoulders = void 0;
  if (isSameLook(look, NOTHING)) return;
  const gone = Math.min(1, cap / 0.8);
  const { garment, extra, hat: hat3, line, view, mouth, isCovered, isSealed, its, tall, low, top } = (gone < 1 ? hatted : hatless)(look);
  Object.assign(dressed, { isCovered, isSealed, isTied: extra?.isTied === true, ...view && { view }, ...mouth !== void 0 && { mouth } });
  let floor;
  dressed.arm = (x, y, isRight) => {
    const { length } = paint.parts;
    if (!isRight) floor = y;
    garment?.arm?.(x, y, isRight);
    if (paint.parts.length > length) sleeves.push([length, paint.parts.length - length]);
  };
  const { face, over } = extra ?? {};
  if (face !== void 0) {
    dressed.face = (left, y, gap2) => {
      const apart = Number.isInteger(gap2) ? gap2 : Math.round(left + gap2) - Math.round(left);
      lined(() => face(staysOn(face, Math.round(left), apart), Math.round(y), apart), line);
    };
  }
  if (over !== void 0) dressed.over = () => over(paint.head[0], paint.head[1], floor ?? paint.head[1] + 8);
  const draw = (x, y) => {
    if (hat3 === void 0) return;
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
    shoulders = [y + COLLAR2 + half(paint.drop), left, left + 24];
    if (paint.lid !== void 0) floor = paint.lid;
    garment?.body(x, y, h);
    if (extra?.body !== void 0) lined(() => extra.body?.(x, y, h), line);
    if (dressed.hat !== void 0) Object.assign(dressed.hat, { x, y });
    draw(x, y);
    dressed.over?.();
  };
};
var sew = () => {
  if (shoulders === void 0) return;
  const [high, left, right] = shoulders;
  for (const [at, count] of sleeves.reverse()) {
    const [x, y, w, h, color] = paint.parts[at] ?? [0, HEIGHT, 0, 0, CLAY];
    const from = Math.max(x < left ? x : right, 0);
    const wide = (x < left ? left : x + w) - from;
    const long = Math.min(HEIGHT, high) - (y + h);
    if (long <= 0 || wide <= 0) continue;
    const more = [[from, y + h, wide, long, color]];
    const white = paint.parts.slice(at, at + count).find((part) => part[4] === PAPER);
    if (color === LINE && white !== void 0) more.push([from + (x < left ? 0.5 : 0), y + h - 0.5, wide - 0.5, long + 0.5, PAPER]);
    const [stripe, next] = paint.parts.slice(at, at + count).filter((part) => part[2] === w && part[3] === 1);
    if (stripe !== void 0 && next !== void 0) {
      const apart = next[1] - stripe[1];
      for (let row = next[1] + apart; row < y + h + long; row += apart) if (row >= y + h) more.push([from, row, wide, 1, stripe[4]]);
    }
    paint.parts.splice(at + count, 0, ...more);
  }
  sleeves = [];
};

// ../busy-clawd/hooks/arrivals.ts
var arc = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var along = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
var tallest = () => dressed.hat?.tall ?? 0;
var hidden = () => 20 + tallest();
var him2 = ({ down = 0, squash: squash2 = 0, arms = 0, wave: wave2 = 0, look = "open", ex = 0, ey = 0 } = {}) => {
  paint.drop += down;
  legs(12, 44);
  stub(8, 36 - arms + squash2);
  stub(35, 36 - arms - wave2 + squash2, true);
  body(12, 28 + squash2, 16 - squash2);
  eyes(16 + ex, 32 + squash2 + ey, look, 14);
  paint.drop -= down;
};
var popsUp = (t) => ({ down: hidden() * (1 - ease(t, 0, 7)) - 4 * arc(t, 5, 13), squash: 3 * arc(t, 12, 18) });
var PEEKING = 11;
var climbsUp = (t) => {
  const grip = 3 * ease(t, 0, 4) * (1 - along(t, 33, 36));
  if (t >= 9) {
    const hop = 3 * arc(t, 34, 43);
    const down = t < 32 ? hidden() - (hidden() - PEEKING) * ease(t, 9, 14) : PEEKING * (1 - ease(t, 32, 39)) - hop;
    const squash2 = 3 * arc(t, 42, 49) + 1.5 * arc(t, 28, 33);
    const [ex, look] = [t >= 16 && t < 22 ? -3 : t >= 24 && t < 30 ? 3 : 0, t >= 22 && t < 24 ? "shut" : "open"];
    if (t > 33) him2({ down, squash: squash2, arms: hop, ex, look });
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
  const late = t - 9;
  if (late < 0 || late > 7) return;
  for (const side of [-1, 1]) {
    r(24 + side * (17 + late * 1.3) - 1, 46 - late * 0.35, late < 3 ? 2 : 1, late < 3 ? 2 : 1, LINE);
    r(24 + side * (14 + late * 0.7) - 1, 44 - late * 0.7, 1, 1, LINE);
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
    r(20, 5, 8, 2, t < 13 ? RED : GREEN);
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
  const x = (hidden() + 1) * Math.exp(-t / 12) * Math.cos(Math.PI * t / 7.5);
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
  if (wide > 3) {
    r(22 - wide + sway, foot - tall - 2, 2, 2, MINT);
    r(24 + wide + sway, foot - tall - 3, 2, 2, GREEN);
  }
};
var SLABS = [[44, 48], [40, 44], [36, 40], [32, 36], [-20, 32]];
var buildsUp = (t) => {
  if (t >= 27) return him2({ squash: 2 * arc(t, 31, 37), look: t < 31 ? "shut" : "open" });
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
var ARRIVALS = [
  { name: "Climbs up", lasts: 51, draw: climbsUp },
  { name: "Drops in", lasts: 29, draw: dropsIn },
  { name: "Switches on", lasts: 30, draw: switchesOn },
  { name: "Comes up in a lift", lasts: 58, isLong: true, draw: comesInALift },
  { name: "Pops up and waves", lasts: 40, draw: popsUpAndWaves },
  { name: "Springs up", lasts: 44, draw: springsUp },
  { name: "Sprouts", lasts: 55, isLong: true, draw: sprouts },
  { name: "Builds up", lasts: 39, draw: buildsUp },
  { name: "Is delivered", lasts: 57, isLong: true, draw: isDelivered }
];
var SOMETIMES = 1 / 6;
function nextArrival(last) {
  const isLong = Math.random() < SOMETIMES;
  const choice = ARRIVALS.flatMap((one, i) => i !== last && one.isLong === true === isLong ? [i] : []);
  return choice[Math.floor(Math.random() * choice.length)] ?? 0;
}
var arrive = (which, t) => ARRIVALS[which]?.draw(t);

// ../busy-clawd/hooks/minis.ts
var COLLAR3 = 5;
var hat2 = (low, ...rows) => {
  const draw = picture(...rows);
  return (x, top) => draw(x - 1, top + low - rows.length);
};
var clothes2 = (...rows) => {
  const draw = picture(...rows);
  return (x, top) => draw(x, top + COLLAR3);
};
var SMALL_HATS = {
  santa: hat2(1, ".......rrr....", ".....rrrrrr...", "....rrrrr.ww..", "....rrrrr.ww..", "..wwwwwwwwww..")
};
var SUIT = clothes2("nnnWWWWWWnnn", "nnnnWrrWnnnn", "nnnnnrrnnnnn", "nnnnnrrnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn");
var OPEN_SUIT = clothes2("nnnWWWWWWnnn", "nnnnWWWWnnnn", "nnnnnWWnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn");
var SMALL_SLEEVES = { suit: sleeve("n") };
var SMALL_CLOTHES = {
  suit: (x, top) => (dressed.isTied === true ? OPEN_SUIT : SUIT)(x, top),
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
var find2 = (list, key) => key !== void 0 && Object.hasOwn(list, key) ? list[key] : void 0;
var worn = (look = {}) => {
  const [hatOf3, smallHat] = [find2(HATS, look.hat), find2(SMALL_HATS, look.hat)];
  const [clothesOf, smallClothes] = [find2(CLOTHES, look.clothes), find2(SMALL_CLOTHES, look.clothes)];
  const [thing2, smallThing] = [find2(ACCESSORIES, look.accessory), find2(SMALL_ACCESSORIES, look.accessory)];
  if ([hatOf3, smallHat, clothesOf, smallClothes, thing2, smallThing].every((one) => one === void 0)) return void 0;
  const arm = clothesOf?.arm ?? find2(SMALL_SLEEVES, look.clothes);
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
      else onMini(x, top, () => clothesOf?.body(0, 0, tall));
      dressed.isTied = isTied;
      if (smallThing !== void 0) smallThing.body?.(x, top);
      else onMini(x, top, () => lined(() => thing2?.body?.(0, 0, tall), line));
      if (smallHat !== void 0) smallHat(x, top);
      else onMini(x, top, () => hatOf3?.draw(0, 0, 0));
      onMini(x, top, () => thing2?.over?.(0, 0, 8));
    },
    face: (eye, y) => {
      if (smallThing !== void 0) smallThing.face?.(eye, y);
      else onMini(eye, y, () => lined(() => thing2?.face?.(0, 0, 14), line));
    }
  };
};
var ownHat = (x, top, color) => {
  r(x + 4, top - 4, 4, 2, color);
  r(x + 2, top - 2, 8, 2, color);
};

// ../busy-clawd/hooks/cases.ts
var BLACK = "#0c0c0c";
var TERM_GREEN = "#5fd38a";
var TERM_GRAY = "#8b9691";
var DIM = "#3a4742";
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
      const isOn = d >= near2 && d < far && (near2 === 0 || Math.abs(a) <= -b + 0.5);
      if (isOn) from ??= x;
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
var signal = (x, y, w, h, t) => {
  r(x, y, w, h, INK);
  const [cx, cy] = [x + w / 2, y + Math.round(h / 2) + 7];
  FAN.forEach((runs, i) => runs.forEach(([a, b, c]) => r(cx + a, cy + b, c, 1, i < levelAt(t) ? BLUE : DIM)));
  if (t < THROUGH) [[0, 0], [4, 0], [2, 2], [0, 4], [4, 4]].forEach(([a = 0, b = 0]) => r(cx + 7 + a, cy - 3 + b, 2, 2, RED));
};
var signalRest = (t) => t >= THROUGH ? THROUGH + FULL : Math.max(t, t - t % TRY + GOES_OUT);
var LEANS = [18, 30];
var SHRUGS = [53, 62];
var isPeering = (t) => isIn(t % (4 * TRY), ...LEANS);
var isAsking = (t) => isIn(t % (4 * TRY), ...SHRUGS);
var trying = (t, screen, leaving) => ({
  lean: 2 * during(t % (4 * TRY), ...LEANS, 3) * (1 - leaving),
  shrug: 4 * during(t % (4 * TRY), ...SHRUGS, 2) * (1 - leaving),
  ex: isAsking(t) ? -1 : screen >= THROUGH ? 0 : 2,
  look: screen >= THROUGH + 8 ? "happy" : "open"
});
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
  if (on <= 0) return;
  const top = y - Math.round(34 * (1 - ease(on, 0, 1)));
  r(12, top - 5, 22, 3, BLUE);
  r(11, top - 8, 19, 3, BLUE);
  r(13, top - 10, 12, 2, BLUE);
  r(8, top - 6, 4, 7, BLUE);
  edge(6, Math.round(top) + 1, 5, 5);
  r(6, top + 1, 5, 5, PAPER);
  r(11, top - 2, 26, 3, PAPER);
  dressed.over?.();
};
var NIGHT = 240;
var SIPS = [40, 54];
var NODS = [120, 136, 141, 143];
var WIDE_AWAKE = 150;
var isStirring = (t) => isIn(t % NIGHT, ...SIPS) || isIn(t % NIGHT, NODS[0], NODS[3]);
var goodnight = (t, cap, cocoa, leaving) => {
  const p = t % NIGHT;
  const has = ease(cocoa, 0, 1);
  const sip = during(p, ...SIPS, 5) * (1 - leaving);
  const nod = (ease(p, NODS[0], NODS[1]) - ease(p, NODS[2], NODS[3])) * (1 - leaving);
  const isSettling = leaving === 0 && cocoa > 0 && cocoa < 0.5;
  const squash2 = (isSettling ? 1 : 0) + 2.4 * nod;
  const isAwake = cap < 1 || cocoa < 0.5 || leaving > 0 || isIn(p, NODS[3] - 1, WIDE_AWAKE);
  const isShut2 = sip > 0.7 || nod > 0.6;
  him({ squash: squash2, right: sip - has, look: isShut2 ? "shut" : isAwake ? "open" : "none", ey: cap < 1 ? -2 * (1 - ease(cap, 0, 1)) : 0 });
  const y = 28 + Math.round(squash2);
  if (!isShut2 && !isAwake && clicked.him?.(16, y + 4, 14) !== true) {
    dressed.face?.(16, y + 4, 14);
    [16, 30].forEach((x) => paint.isBlinking ? r(x - 1, y + 6, 4, 1, INK) : r(x, y + 6, 2, 2, INK));
  }
  nightcap(y, cap);
  if (has <= 0) return;
  const [a, b] = [38 - sip * 14, 48 - has * 13 - sip + nod];
  mug(a, b, t);
  hand(a + 5, b + 1);
};
var isGesturing = (scene, t) => scene === "stuck" ? isPeering(t) || isAsking(t) : scene === "spent" && isStirring(t);
var GIVES_OUT = 21.5;
var NOTICED = [5, 20];
var gaveOut = (u, hasFailed, hat3, isBlinking, worn2) => {
  const nudge = isIn(u, 5.5, 7) || isIn(u, 8.5, 10) ? 1 : 0;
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
  [2, 4, 9, 11].forEach((q) => r(q + nudge, 45, 1, 3, CLAY));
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
  [3, 10].forEach((q) => shrug > 0.5 || isBlinking ? r(q + ex - (ex > 0 ? 1 : 0) + nudge, top + 3, 2, 1, INK) : r(q + ex + nudge, top + 2, 1, 2, INK));
};
var callDrops = (x, y, w, h, hasFailed) => {
  r(x, y, w, h, BLACK);
  if (hasFailed) sign(x + Math.floor(w / 2) - 3, y + Math.floor(h / 2) - 3, CROSS, RED);
};
var showsEnd = (how) => how === "stopped" ? 6 : 11;
var leftOn = ({ t, drop, over, how }) => {
  const { drop: his } = paint;
  paint.drop = drop;
  r(63, 23, 21, 17, GRAY);
  r(64, 24, 19, 15, BLACK);
  r(71, 40, 5, 5, GRAY);
  r(67, 45, 13, 3, PALE);
  if (over === void 0) {
    r(66, 26, 1, 1, TERM_GREEN);
    r(67, 27, 1, 1, TERM_GREEN);
    r(66, 28, 1, 1, TERM_GREEN);
    r(69, 27, 4, 1, PAPER);
    r(74, 27, 6, 1, PAPER);
    const last = Math.floor(t / 13);
    times(3, (j) => {
      const long = pick([12, 7, 10, 14, 6, 11, 8], last + j);
      const typed = j === 2 ? Math.min(long, t % 13 * 1.6) : long;
      r(66, 30 + j * 3, typed, 1, (last + j) % 4 === 0 ? GOLD : TERM_GRAY);
      if (j === 2) r(67 + typed, 29 + j * 3, 1, 2, TERM_GREEN);
    });
  } else if (how === "completed") sign(69, 29, TICK.map((row) => row.slice(0, Math.ceil(over * 4))), TERM_GREEN);
  else if (how === "failed") sign(70, 29, CROSS, RED);
  paint.drop = his;
};
var mix = (a, b, p) => a + (b - a) * p;
var half2 = (n) => Math.round(n * 2) / 2;
var bump = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
var soft = (x, y, w, h, color) => put(half2(x), half2(y), half2(x + w) - half2(x), half2(y + h) - half2(y), color);
var through = (v, from, to) => {
  const i = Math.max(1, from.findIndex((at, j) => j === from.length - 1 || j > 0 && v <= at));
  const [a = 0, b = 1, c = 0, d = 1] = [from[i - 1], from[i], to[i - 1], to[i]];
  return mix(c, d, (v - a) / (b - a));
};
var bend = (draw, cuts, toX, toY) => drawnBy(draw).forEach(([x, y, w, h, color]) => {
  const edges = [x, ...w > 7 ? cuts.filter((at) => at > x + 0.01 && at < x + w - 0.01) : [], x + w];
  let last;
  const lay2 = () => {
    if (last !== void 0) put(last[0], last[1], last[2] - last[0], last[3] - last[1], color);
  };
  edges.slice(1).forEach((to, i) => {
    const from = edges[i] ?? to;
    const middle = (from + to) / 2;
    const left = half2(toX(from));
    const right = Math.max(left + 0.5, half2(toX(to)));
    const top = half2(toY(y, middle));
    const bottom = Math.max(top + 0.5, half2(toY(y + h, middle)));
    if (last !== void 0 && last[1] === top && last[3] === bottom) last[2] = right;
    else {
      lay2();
      last = [left, top, right, bottom];
    }
  });
  lay2();
});
var LID = { left: 4, top: 0, wide: 40, tall: 19 };
var SCREEN = { left: 6, top: 2, wide: 36, tall: 15 };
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
    r(SCREEN.left, SCREEN.top, SCREEN.wide, SCREEN.tall, BLACK);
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
var ROUND = 45;
var LANDS = 10;
var SPRINGS = [15, 21];
var SLIDES = [23, 35];
var RESTS = 36;
var sitsStill = (p) => p >= RESTS;
var canLookUp = (p) => p >= SLIDES[0] + 1 && p <= RESTS - 1;
var canGetOff = (p) => p < 1.5 || p >= LANDS && p <= SPRINGS[0] || p >= SPRINGS[1];
var LAST_PRESS = SLIDES[0];
var belt = (draw, dx) => drawnBy(draw).forEach(([x, y, w, h, color]) => {
  const left = Math.max(SCREEN.left, x + half2(dx));
  const right = Math.min(SCREEN.left + SCREEN.wide, x + half2(dx) + w);
  if (right > left) put(left, y, right - left, h, color);
});
var batches = ({ n, p, isLast }, line) => {
  const [from, room] = [SCREEN.left + 2, SCREEN.wide - 4];
  const middle = SCREEN.top + SCREEN.tall / 2;
  const across = SCREEN.wide + 4;
  const batch = (which, pressed) => () => times(4, (j) => drawnBy(() => line(which, j, from, room)).forEach(([x, y, w, h, color]) => put(x, mix(SCREEN.top + 1 + j * 3.5 + y, middle, 0.92 * pressed), w, h, color)));
  if (p < LANDS) return belt(batch(n, ease(p, 8.5, 10.5)), 0);
  const gone = isLast === true ? 0 : ease(p, ...SLIDES);
  const settled = ease(p, ...SPRINGS);
  const [long, thick] = [mix(room, 14, settled), mix(6, 2, settled)];
  belt(() => put(half2(from + (room - long) / 2), middle - thick / 2, half2(long), thick, CLAY), -across * gone);
  if (gone > 0) belt(batch(n + 1, 0), across * (1 - gone));
};
var compacting = (press2, line, isCalled) => {
  const { p, up, sat, isLast = false, isGlad = false, isLeaving = false } = press2;
  const isOn = up >= 1 && !isLeaving;
  const u = (p - 1.5) / 7;
  const arc2 = isOn && u > 0 && u < 1 ? 22 * u * (1 - u) : 0;
  const air = Math.max(0, arc2 - 3);
  const free = Math.min(1, air / 2);
  const settling = isLeaving ? 0 : 0.12 * bump(up, 0.6, 1) + 0.1 * bump(sat, 0, 1);
  const [upFrom, upTo] = SPRINGS;
  const flat = settling + (ease(p, 7.5, 10.5) + 0.06 * bump(p, 10, 13)) * (1 - ease(p, upFrom, upTo)) - 0.06 * bump(p, upTo - 1.5, upTo + 4) - 0.04 * free;
  const drop = LAPTOP_HEIGHT * (1 - ease(up, 0, 1));
  if (up > 0) softLaptop(flat, mix(HOLLOW, 4, Math.max(0, Math.min(1, flat))) * (1 - free), drop, () => batches(press2, line));
  const isBreath = isOn && !isLast && (isIn(p, 24, 27.5) || isIn(p, 31, 34.5));
  const isSmiling = isGlad && isLast && p > upFrom + 1;
  const [ex, ey] = isCalled ? [-3, 0] : !isLeaving && !isOn ? [0, 3] : isLeaving || isLast ? [0, 0] : [isIn(p, 25, 30.5) ? -3 : 0, isIn(p, 18, RESTS) ? 2 : 0];
  const arms = arc2 > 2 || !isLeaving && isIn(up, 0.3, 1) ? 2 : 0;
  const give = isBreath || isOn && sat >= 1 && p < 1.5 && p > 0 ? 1 : 0;
  perched(Math.min(48, seatOn(flat) + drop), 3 * ease(sat, 0, 1) - Math.min(3, arc2), air, isSmiling ? "happy" : isOn && isIn(p, 7.5, upFrom + 1) ? "shut" : "open", ex, ey, arms, give);
};

// ../busy-clawd/hooks/mail.ts
var isIn2 = (t, from, to) => t >= from && t < to;
var mix2 = (from, to, p) => from + (to - from) * p;
var during2 = (t, from, to, soft2) => ease(t, from, from + soft2) - ease(t, to - soft2, to);
var isNodding = (t, from) => isIn2(t, from, from + 1.3) || isIn2(t, from + 2.6, from + 3.9);
var WALL = "#33443c";
var half3 = (n) => Math.round(n * 2) / 2;
var picture2 = (x, y, rows, inks) => rows.forEach((row, j) => {
  for (const run of row.matchAll(/([^.])\1*/g)) put(half3(x) + run.index, half3(y) + j, run[0].length, 1, inks[run[1] ?? ""] ?? INK);
});
var LEVEL = ["........##", ".....####.", "..#######.", "########..", "..lllllll.", ".....llll.", "........ll"];
var CLIMB = ["##........", ".####.....", ".l######..", "..l#######", "..ll####..", "..llll....", "...ll.....", "...ll.....", "....l....."];
var DIVE = ["....#.....", "...##.....", "...##.....", "..####....", "..####ll..", "..##llllll", ".###llll..", ".####.....", "##........"];
var plane = (x, y, rows) => {
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/[^.]+/g)) edge(half3(x) + run.index, half3(y) + j, run[0].length, 1);
  });
  picture2(x, y, rows, { "#": PAPER, l: LINE });
};
var LETS_GO = 4;
var fliesFor = (place) => 7.5 + place * 1.2;
var landsAt = ({ flies }) => LETS_GO + flies;
var opensAt = (one) => landsAt(one) + (one.isDiving ? 2 : 1.5);
var STUBS = [[8, 35], [2, 28], [8, 32], [6, 36], [3, 28]];
var thrownFrom = (computer, isRight) => {
  const [x, y] = STUBS[computer] ?? STUBS[0];
  return [x + (isRight ? 8 : 0) - 9, y - 5];
};
var flying = (one, place, room) => {
  const { t, from, isDiving, fallen = 0 } = one;
  const his = room * HELPER_WIDTH + LEFT;
  const start = [his + from[0], from[1]];
  const its = (room - 1 - place) * HELPER_WIDTH;
  const end = isDiving ? [its + INSET + 12, 50] : [its + INSET + 19, 25];
  const down = HEIGHT * fallen ** 2;
  if (t < LETS_GO) return plane(start[0] + ease(t, 2.6, 3.4), mix2(HEIGHT, start[1], ease(t, 0, 2.6)) + down, LEVEL);
  if (t >= landsAt(one)) return isDiving ? void 0 : plane(end[0], end[1] + down, LEVEL);
  const far = start[0] - end[0];
  const bend2 = Math.min(far / 2, 26);
  const drop = isDiving ? 24 : bend2;
  const spot = (p) => {
    const gone = p * far;
    const lift2 = 15 * ease(gone, 0, bend2) * ease(far - gone, 0, drop);
    return [start[0] - gone + (1 - ease(p, 0, 0.1)), start[1] + (end[1] - start[1]) * (far > 60 ? ease(gone, far - drop, far) : p) - lift2];
  };
  const s = (t - LETS_GO) / one.flies;
  const [x, y] = spot(s);
  const slope = (spot(Math.min(1, s + 0.06))[1] - y) / (0.06 * far);
  plane(x, Math.max(0.5, y) + down, fallen > 0 || slope > 0.7 ? DIVE : slope < -0.7 ? CLIMB : LEVEL);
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
  const x = half3(19 - 5 * open);
  const y = half3(27 + 2 * open + 18 * ease(t, PUTS_AWAY, 12));
  edge(x, y, 10, high);
  put(x, y, 10, high, PAPER);
  if (open > 0.6) times(3, (i) => put(x + 2, y + 2 + i * 2.5, i === 2 ? 4 : 6, 1, LINE));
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
var NEXT = { plane: 7, call: 12.5 };
var ARRIVES = 11.5;
var TYPED = 9;
var PUSHED = 10.5;
var POPS = 17;
var TAKEN = 15;
var SENT = 16.5;
var GOT = 21.5;
var isLetter = ({ way }) => way === "jelly" || way === "walk";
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
var COMES = 4.2;
var lastsFor = (show2) => show2.way === "plane" ? 9 : show2.way === "call" ? 15 : opens(show2) + GONE;
var stillAt = ({ way, isGetting }) => way === "plane" ? 0 : way === "call" ? 8 : isGetting ? GOT : way === "jelly" ? 5.6 : 5.4;
var holdsWork = ({ way, t, isOver, over }) => way === "plane" ? 1 - ease(t, 7, 9) : isOver === true ? over : 1;
var PLACES = [
  { glass: [48, 14, 32, 25], middle: 24, eyes: 31, side: [37, 25], pass: [31, 35], hands: [void 0, [39, 35]] },
  { glass: [46, 8, 34, 28], middle: 18, eyes: 24, side: [33, 21], pass: [29, 29], hands: [void 0, void 0] },
  { glass: [48, 6, 32, 26], middle: 24, eyes: 27, side: [37, 20], pass: [35, 22], hands: [[8, 36], [36, 36]] },
  { glass: [48, 6, 32, 26], middle: 22, eyes: 32, side: [36, 21], pass: [34, 22], hands: [void 0, [36, 37]] },
  { glass: [44, 6, 36, 24], middle: 22, eyes: 24, side: [35, 18], pass: [31, 20], hands: [[2, 41], [38, 41]] }
];
var placeAt = (computer, isRight) => {
  const place = PLACES[computer] ?? PLACES[0];
  return isRight ? { ...place, middle: place.middle + 8, side: [37, place.side[1]] } : place;
};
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
  edge(half3(x), half3(y), 15, 9);
  picture2(x, y, LETTERS[3], REAL);
};
var behind = ([x, y, w, h], draw) => within(x, y, x + w, y + h, draw);
var letterAt = (cx, cy, near2, [x, y, w, h]) => {
  const rows = LETTERS[near2 < 0.2 ? 0 : near2 < 0.5 ? 1 : near2 < 0.8 ? 2 : 3] ?? LETTERS[3];
  const [wide, high] = [rows[0]?.length ?? 0, rows.length];
  const [left, top] = [half3(cx - wide / 2), half3(cy - high / 2)];
  if (near2 >= 0.8) return letter(left, top);
  within(-LEFT, 0, x - 2, HEIGHT, () => {
    edge(left, top, wide, high);
    picture2(left, top, rows, REAL);
  });
  within(x - 2, 0, x + w, y + h, () => picture2(left, top, rows, SEEN));
};
var page = (x, y, wide, high) => {
  const [left, top, across, tall] = [half3(x), half3(y), Math.round(wide), Math.round(high)];
  edge(left, top, across, tall);
  put(left, top, across, tall, PAPER);
  put(left, top + tall - 1, across, 1, LINE);
  times(Math.floor((tall - 4) / 3), (i) => put(left + 2, top + 2 + i * 3, across - (i % 2 === 0 ? 6 : 8), 1, LINE));
  if (tall > 9) put(left + across - 6, top + tall - 5, 3, 3, CLAY);
};
var SMALL = { wide: 16, body: 11, high: 14 };
var other = ([gx, gy, , gh], { x, down = 0, ex = 0, ey = 0, look = "open", step: step2 = -1, wave: wave2 = 0, busy = 0 }) => {
  const left = Math.round(gx + x);
  const top = Math.round(gy + gh - SMALL.high + down);
  [1, 4, 10, 13].forEach((q, i) => r(left + q, top + SMALL.body, 2, 3 - (step2 === i % 2 ? 1 : 0), CLAY));
  if (busy < 1) r(left - 3, top + 5, 3, 3, CLAY);
  if (busy < 2) r(left + SMALL.wide, top + 5 - wave2, 3, 3, CLAY);
  r(left, top, SMALL.wide, SMALL.body, CLAY);
  [3, 12].forEach((q) => {
    const at = left + q + ex;
    if (look === "open") return r(at, top + 3 + ey, 1, 3, INK);
    if (look === "shut") return r(at - 1, top + 4, 3, 1, INK);
    r(at - 1, top + 4, 1, 1, INK);
    r(at, top + 3, 1, 1, INK);
    r(at + 1, top + 4, 1, 1, INK);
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
var isShut = (read) => BLINKS.some((at) => isIn2(read % 187, at, at + 2));
var waiting = (read) => {
  const p = read % 187;
  return { ex: -1, ey: isIn2(p, 64, 78) || isIn2(p, 140, 150) ? 1 : 0, look: isShut(read) ? "shut" : "open", step: stepping(p, [108, 112.8]) };
};
var studying = (read, g) => {
  const { along: along2, down, up } = following(read, 2, 2);
  const stays = 1 - ease(g, 0, 1);
  return { ex: mix2(along2 - 1, -2, up) * stays, ey: down * (1 - up) * stays, look: g > 0 ? "happy" : isShut(read) ? "shut" : "open", busy: 2 };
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
var lowOf = (one) => typeof one === "number" ? one : OUT_OF_SIGHT;
var goesAway = (away) => ({
  drops: OUT_OF_SIGHT * Math.min(1, away / 0.55) ** 2,
  leaves: ease(away, 0, 0.6),
  slackens: 1 - ease(away, 0, 0.45),
  returns: ease(away, 0.5, 1)
});
var letsGo = (one, away) => {
  const { drops, returns } = goesAway(away);
  if (away === 0) return one;
  if (typeof one === "number") return one * (1 - returns);
  return drops < OUT_OF_SIGHT ? [one[0], one[1] + drops] : OUT_OF_SIGHT * (1 - returns);
};
var rounded = (i, tall) => Math.sqrt(Math.max(0, 1 - ((i + 0.5) / (tall / 2) - 1) ** 2));
var TALL = 17;
var bulge = ([x], y, far) => times(TALL, (i) => {
  const e = Math.round(far * rounded(i, TALL));
  if (e < 1) return;
  r(x - 2 - e, y - TALL / 2 + i, 2, 1, GRAY);
  r(x - e, y - TALL / 2 + i, e, 1, WALL);
});
var GIVES = "#50685c";
var SHINES = "#a9beb3";
var pocket = ([x], y, far) => times(TALL, (i) => {
  const e = Math.round(far * rounded(i, TALL));
  if (e < 1) return;
  const top = y - TALL / 2 + i;
  r(x - 2, top, e + 1, 1, GIVES);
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
        const takes = ease(u, PUSHED + 0.5, PUSHED + 3);
        const brings = ease(u, PUSHED + 3, TAKEN);
        const [hx, hy] = heldBy(glass, x, down);
        if (u < TAKEN) behind(glass, () => letterAt(mix2(mix2(gx + 5, hx, takes), gx + x + 7.5, brings), mix2(cy, hy, takes) + 3 * brings + 30 * leaves, 0.75 * (1 - takes), glass));
      }
      holds(letsGo(right, away));
    }
  };
};
var holds = (one) => {
  if (typeof one !== "number") hand(one[0], one[1]);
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
  const hop = ease(u, POPS, POPS + 1.8);
  const at = mix2(gx - 9, side[0], hop);
  const { along: along2, down: line, up } = following(read, 2, 3);
  const y = side[1] - 3 * Math.sin(hop * Math.PI) + 2 * up + tucked(g);
  const right = g < TUCKED ? towards(hands[1], [at - 2, y + 3], ease(u, POPS - 2.5, POPS)) : comesUp(g);
  const starts = ease(u, POPS + 3, GOT) * (1 - ease(g, 0, 1));
  return {
    ex: (ease(u, 8.6, 9.4) + ease(u, 11.2, 12)) * (1 - ease(g, GOES, GONE)) - (2 - along2) * (1 - up) * starts,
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
        if (open === 0) letter(at, y + drops);
        else if (g < TUCKED) page(at, y - 3 * open + drops, 15, 9 + 6 * open);
      }
      holds(letsGo(right, away));
    }
  };
};
var lapOf = ({ middle, eyes: high }) => [middle - 8, high + 5];
var reach2 = ([gx, , gw], x, at, y) => within(-LEFT, 0, gx + gw, HEIGHT, () => {
  r(at, y, Math.max(0, gx + x - at), 3, CLAY);
  r(at, y, 3, 3, HAND);
});
var frontOf = ({ glass, pass }) => Math.max(2, pass[0] + 17 - glass[0]);
var walking = (glass, u, from, g) => mix2(glass[2] + (g === 0 ? 10 : 4), middleOf(glass), ease(u, from, from + 3.4) - ease(g, GOES, GONE + 0.5));
var isTaken = ({ u, read, g, away }, place) => {
  const { glass, pass, hands } = place;
  const [gx, gy, gw, gh] = glass;
  const { drops, leaves } = goesAway(away);
  const near2 = ease(u, 5.6, 8) - ease(u, PUSHED + 0.5, PUSHED + 4);
  const x = walking(glass, u, 0, g) + (frontOf(place) - middleOf(glass)) * near2 + (gw + 12) * leaves;
  const isReaching = isIn2(u, 7.4, PUSHED + 2.6);
  const [lx, ly] = lapOf(place);
  const offer = ease(u, 5.5, 8);
  const at = mix2(lx, pass[0], offer);
  const y = mix2(ly, pass[1], offer) + (HEIGHT - ly) * (1 - ease(u, 3.4, 5.4));
  const stub2 = Math.min(gy + gh - 6, pass[1] + 1);
  const fetches = OUT_OF_SIGHT * ease(u, 1.6, 3.4);
  const left = u < 3.4 ? fetches : towards(hands[0], [at - 2, y + 3], 1 - ease(u, PUSHED, PUSHED + 2.5));
  const right = u < 3.4 ? fetches : towards(hands[1], [Math.min(at, lx + 2) + 13, y + 3], 1 - ease(u, 6, 8.4));
  return {
    ...watching(u, 5.4, g),
    ey: isIn2(u, 3.6, 5.4) ? 1 : 0,
    thought: thoughtOf(read, g, away),
    low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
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
      if (isIn2(u, 3.4, PUSHED)) letter(at, y + drops);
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
  const x = walking(glass, u, 5.4, g) + (frontOf(place) - middleOf(glass)) * near2 + (gw + 12) * leaves;
  const out = ease(u, 12.6, 15.8);
  const isReaching = isIn2(u, 12.6, POPS + 2);
  const [lx, ly] = lapOf(place);
  const open = ease(u, POPS + 2.5, POPS + 4.5);
  const at = mix2(pass[0], lx, ease(u, POPS + 0.4, POPS + 2)) - open;
  const { along: along2, down: line, up } = following(read, 3, 2);
  const y = mix2(pass[1], ly, ease(u, POPS, POPS + 1)) + up + tucked(g);
  const wide = 15 + 2 * open;
  const takes = ease(u, POPS - 2.5, POPS);
  const [left, right] = g >= TUCKED ? [comesUp(g), comesUp(g)] : [towards(hands[0], [at - 2, y + 2], takes), towards(hands[1], [at + wide - 2, y + 2], takes)];
  const stub2 = Math.min(gy + gh - 6, pass[1] + 1);
  const starts = ease(u, POPS + 0.5, POPS + 1.5) * (1 - up) * (1 - ease(g, 0, 1));
  return {
    ex: mix2((ease(u, 8, 9) + ease(u, 11.2, 12)) * (1 - ease(g, GOES, GONE)), along2 - 2, starts),
    ey: line * starts,
    isAside: false,
    look: isIn2(u, 9.4, 11.2) ? "happy" : void 0,
    lift: 0,
    thought: thoughtOf(read, g, away),
    low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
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
        if (open === 0) letter(at, y + drops);
        else if (g < TUCKED) page(at, y + drops, wide, 9 + 2 * open);
      }
      holds(letsGo(left, away));
      holds(letsGo(right, away));
    }
  };
};
var portrait = (x, floor, { color, worn: worn2 }, isShut2) => {
  r(x - 6, floor - 8, 12, 8, CLAY);
  if (worn2 === void 0) ownHat(x - 6, floor - 8, color);
  worn2?.body(x - 6, floor - 8, floor);
  worn2?.face(x - 4, floor - 6);
  [x - 4, x + 3].forEach((q) => r(q, floor - (isShut2 ? 5 : 6), 1, isShut2 ? 1 : 2, INK));
};
var calls = ({ to = 0, was, isSeen }, u, away, { glass }, known) => {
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
      const comes = was === void 0 ? ease(u, 0, 2) : ease(u, 1, 2.5);
      if (was !== void 0 && comes === 0) portrait(x + 9, y + h - 1 + 14 * ease(u, 0, 1), known(was), false);
      else portrait(x + 9, y + h - 1 + 14 * Math.max(1 - comes, leaves), known(to), isSeen !== true && isNodding(u, ARRIVES - 0.5));
      const go = Math.max(ease(u, TYPED, ARRIVES), leaves);
      const left = x + 13 - go * 13;
      const wide = Math.round((w - 15) * (1 - go) * comes);
      if (wide < 2) return;
      r(left + 1, y + 2, wide, 8, PAPER);
      r(left + 1, y + 10, 2, 2, PAPER);
      r(left + 3, y + 4, Math.min(wide - 4, u * 2), 2, CLAY);
      r(left + 3, y + 7, Math.min(wide - 7, Math.max(0, u - 5) * 2.4), 1, LINE);
    }
  };
};
var stage = (show2, computer, isRight, known) => {
  const { way, isGetting, t, away = 0 } = show2;
  const place = placeAt(computer, isRight);
  if (way === "plane") return { ex: 0, ey: 0, isAside: isIn2(t, 1, 9) && away === 0, lift: 5 * during2(t, 0.5, 7, 2.5) * (1 - ease(away, 0, 1)), low: [0, 0] };
  if (way === "call") return calls(show2, t, away, place, known);
  const moment = { u: Math.min(t, opens(show2)), read: show2.line ?? 0, g: Math.max(0, t - opens(show2)), away };
  return (way === "jelly" ? isGetting ? comesThrough : pushesIn : isGetting ? leansOut : isTaken)(moment, place);
};

// ../busy-clawd/hooks/scenes.ts
var rowsIn = (h) => Math.floor((h - 1) / 4);
var BLACK2 = "#0c0c0c";
var TERM_GREEN2 = "#5fd38a";
var TERM_GRAY2 = "#8b9691";
var COMMANDS = [[3, 4, 6], [4, 2, 7], [3, 3, 3, 5], [5, 8]];
var OUTPUT = [[4, 7, 3, 6], [2, 5, 9, 4], [6, 3, 5], [3, 8, 2, 7], [5, 4, 4, 8], [2, 11, 3], [7, 5, 6]];
var words = (x, y, room, lengths, first, rest) => {
  let at = 0;
  lengths.forEach((length, i) => {
    if (at < room) r(x + at, y, Math.min(length, room - at), 2, i === 0 ? first : rest);
    at += length + 1;
  });
  return x + Math.max(0, Math.min(at, room));
};
var prompt = (x, y) => {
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
var hatOf2 = (id) => pick(HATS2, id);
var knownBy = ({ helpers }, id) => ({ color: hatOf2(id), worn: worn(helpers.find((one) => one.id === id)?.wears) });
var isCut = ({ cut, leaving = -1, reads: reads2 }) => cut !== void 0 && leaving >= 0 && reads2 === void 0;
var isLit = (t) => t % 10 < 6;
var page2 = (x, y, w, rows, first, short, line) => within(x, y + 1, x + w, y + 1 + rows * 4, () => times(rows + 1, (j) => {
  const i = first - Math.ceil(short / 4) + j;
  line(i, y + 2 + (i - first) * 4 + short);
}));
var sweep = (x, y, w, by, before, after) => {
  const edge2 = x + Math.round(w * Math.max(0, Math.min(1, by)));
  within(x, y, edge2, y + 4, after);
  within(edge2, y, x + w, y + 4, before);
};
var SCREENS = {
  /** A terminal: a command is typed at the prompt, then its output prints line by line. */
  command(x, y, w, h, t, _, pause) {
    r(x, y, w, h, BLACK2);
    const rows = rowsIn(h);
    const p = t % 60;
    const isTyping = p < 32;
    const last = Math.floor(t / 60) * 5 + (isTyping ? 1 : 1 + Math.min(4, Math.floor((p - 32) / 4))) + 40;
    times(rows, (j) => {
      const i = last - rows + j;
      const top = y + 2 + j * 4;
      const room = w - 4;
      if (i % 5 !== 0) return words(x + 2, top, room, pick(OUTPUT, i), i % 5 === 4 ? TERM_GREEN2 : i % 3 === 0 ? GOLD : TERM_GRAY2, TERM_GRAY2);
      const isNow = i === last - 1;
      const typed = isNow && isTyping ? Math.floor(p * 0.75) : room - 4;
      prompt(x + 2, top);
      const end = words(x + 6, top, Math.min(room - 7, typed), pick(COMMANDS, i / 5), PAPER, PAPER);
      if (isNow && (pause === void 0 ? p < 26 || p % 6 < 3 : isLit(pause))) r(typed > 0 ? end + 1 : end, top - 1, 2, 3, TERM_GREEN2);
    });
  },
  /** A page filling with lines of writing. */
  reply(x, y, w, h, t, _, pause) {
    r(x, y, w, h, PAPER);
    const rows = rowsIn(h);
    const p = t % 12;
    const last = Math.floor(t / 12) + 1 + rows * 5;
    times(rows, (j) => {
      const i = last - rows + j;
      const isNow = j === rows - 1;
      const length = pick([0.5, 1, 0.9, 1, 0.6], i) * (w - 5);
      const typed = isNow ? Math.min(length, (p + 1) * length / 9) : length;
      r(x + 2, y + 2 + j * 4, typed, 2, i % 5 === 0 ? CLAY : LINE);
      if (isNow && (pause === void 0 || isLit(pause))) r(x + 3 + typed, y + 2 + j * 4, 1, 2, INK);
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
      const plain = (long) => {
        r(x + 2 + indent, top, long * 0.35, 2, pick([BLUE, GOLD, MINT], i));
        r(x + 3 + indent + long * 0.35, top, long * 0.6, 2, PALE);
      };
      const marked = (long, back, ink2) => {
        r(x + 1, top - 1, w - 2, 4, back);
        r(x + 2 + indent, top, long, 2, ink2);
      };
      const change2 = (by, before, after) => sweep(x + 1, top - 1, w - 2, by, before, after);
      const rewritten = () => plain((length * 1.1 - 1) / 0.95);
      const struck = () => marked(length * Math.min(1, (23 - p) / 7), "#5a2a2e", "#e0676f");
      const typed = Math.max(0, Math.min(length * 1.1, (p - 23) * 1.2));
      if (i > round + 1 || i < 1) return plain(length);
      if (i <= round) return rewritten();
      if (p < 23) return change2((p - 4) / 3, () => plain(length), struck);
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
      r(x + 2, top, pick([0.9, 1, 0.7, 0.95, 0.5, 1, 0.8], i) * (w - 5), 2, i === now ? INK : LINE);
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
  /** A bar for every agent, those with no room beside him too. In a very narrow window, a call with up to two instead. */
  team(x, y, w, h, t, crew) {
    const { helpers, room } = crew;
    if (helpers.length === 0) return blank(x, y, w, h, t);
    r(x, y, w, h, INK);
    if (room > 0) {
      const most = Math.floor((h - 1) / 4);
      const across = Math.min(3, Math.ceil(helpers.length / most));
      const down = Math.min(most, Math.ceil(helpers.length / across));
      const gap2 = Math.min(8, Math.floor((h - 1) / down));
      const thick = gap2 > 5 ? 3 : 2;
      const wide = Math.floor((w - 3) / across);
      const first = y + Math.floor((h - down * gap2 + gap2 - thick) / 2);
      return helpers.slice(0, across * down).forEach((helper, i) => {
        const left = x + 2 + Math.floor(i / down) * wide;
        const top = first + i % down * gap2;
        const from = across === 1 ? 5 : across === 2 ? 3 : 0;
        const long = wide - from - 1;
        const soFar = Math.min(0.92, 1 - 1 / (1 + helper.age / 300));
        const filled = helper.cut === void 0 ? soFar + (1 - soFar) * ease(helper.leaving ?? 0, 0, 5) : soFar;
        const ink2 = isCut(helper) ? GRAY : hatOf2(helper.id);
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
  stuck: signal
};
var RESTS2 = {
  command: (t) => Math.ceil(t / 60) * 60,
  reply: (t) => Math.max(t, t - t % 12 + 8),
  code: (t) => Math.max(t, t - t % 56 + 46) + (t % 56 > 52 ? 102 - t % 56 : 0),
  read: (t) => t - t % 7 + 6,
  web: (t) => Math.max(t, t - t % 60 + 30),
  team: (t) => t,
  stuck: signalRest
};
var restOf = ({ act, t }) => RESTS2[act](t);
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
var HOPPER = 1;
var HOPS = { type: [48, 60], scroll: [16, 64], try: [16, TRY] };
var isFromRight = (beat) => Math.floor(beat / 8) % 2 === 1;
var handsFor = (scene) => scene === "command" || scene === "reply" || scene === "code" ? "type" : scene === "stuck" ? "try" : "scroll";
var handsRest = (scene, computer, beat) => {
  const hands = handsFor(scene);
  if (computer !== HOPPER && hands === "try") return beat % TRY < 3 ? void 0 : 0;
  if (computer !== HOPPER) return hands === "type" ? beat % 30 < 24 && beat % 2 === 1 ? void 0 : 0 : beat % 14 === 1 ? void 0 : 0;
  const [lasts, again] = HOPS[hands];
  const p = beat % again;
  if (p >= lasts) return 0;
  if (p % 8 > 0 && p % 8 < 6) return void 0;
  return isFromRight(p + 2) ? 8 : 0;
};
var watch = (left, y, pose) => eyes(left + paint.lean + (pose.aside ? -3 : pose.ex ?? 0), y + (pose.ey ?? 0) - (pose.isThinking === true ? 1 : 0), pose.look ?? "open");
var risesFrom = (x) => {
  const { hat: hat3 } = dressed;
  let at = x + 22;
  while (hat3 !== void 0 && (hat3.over(at - hat3.x - 1, at - hat3.x + 3) > 2 || hat3.over(at - hat3.x + 1, at - hat3.x + 6) > 5)) at -= 1;
  return at;
};
var thought = (x, y, t, size) => {
  const top = y - 20;
  if (size > 0.45) {
    const across = Math.round(12 * ease(size, 0, 1)) * 2;
    const tall = Math.round(10 * ease(size, 0, 1));
    const left = x + 6 + Math.round((24 - across) * 0.6);
    r(left, top + 11 - tall, across, tall - 2, PALE);
    r(left + 2, top + 10 - tall, across - 4, tall, PALE);
  }
  const from = risesFrom(x);
  if (size > 0.3) r(from + 2, top + 12, 3, 3, PALE);
  if (size > 0) r(from, top + 16, 2, 2, PALE);
  if (size >= 1) times(pick([1, 2, 3, 2], Math.floor(t / 8)), (i) => r(x + 11 + i * 5, top + 4, 3, 3, INK));
};
var monitor = (pose) => {
  r(61, 33, 6, 12, GRAY);
  r(46, 4, 36, 30, GRAY);
  pose.screen(48, 6, 32, 26);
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
var AT_COMPUTER = [
  // Right up against a laptop, one stub on the keys.
  (pose) => {
    const down = tapOf(pose) === 1 ? 1 : 0;
    const { lift: lift2 = 0, low } = pose;
    r(46, 12, 36, 30, GRAY);
    pose.screen(48, 14, 32, 25);
    r(40, 41, 44, 4, PALE);
    r(40, 45, 44, 3, GRAY);
    keys(43, 42, 10, 4);
    legs(12, 44);
    stub(8, 35 + down - lift2);
    stub(35, 35 + down, true);
    body(12, 27 + down, 17 - down);
    hand(39, (down ? 38 : 35) + (low?.[1] ?? 0));
    watch(19, 31 + down, pose);
  },
  // Too small to reach, so he hops from key to key.
  (pose) => {
    const [lasts, again] = pose.hands === "still" ? [0, Infinity] : HOPS[pose.hands];
    const beat = pose.beat % again;
    const isHopping = beat < lasts;
    const u = isHopping ? beat % 8 / 8 : 0;
    const isLeft = isFromRight(beat) && (isHopping || pose.hands === "still");
    const height = u < 0.75 ? Math.round(Math.sin(u / 0.75 * Math.PI) * 5) : 0;
    const across = 8 * Math.min(1, u / 0.75);
    const x = isLeft ? 14 - across : 6 + across;
    const lift2 = height > 0 ? 2 : 0;
    r(44, 6, 38, 34, GRAY);
    pose.screen(46, 8, 34, 28);
    r(60, 40, 6, 5, GRAY);
    r(53, 45, 20, 3, PALE);
    r(2, 40, 39, 4, PALE);
    r(2, 44, 39, 4, GRAY);
    keys(5, 41, 9, 4);
    if (u >= 0.75) r((isLeft ? 6 : 14) + 2, 40, 20, 2, GOLD);
    legs(x, 36 - height);
    stub(x - 4, 28 - height - lift2 - (pose.lift ?? 0));
    stub(x + 23, 28 - height - lift2, true);
    body(x, 20 - height);
    watch(x + 7, 24 - height, pose);
  },
  // Behind a keyboard, both stubs going, glancing across at the monitor.
  (pose) => {
    const tap = tapOf(pose);
    const down = tap === 1 ? 1 : 0;
    const { lift: lift2 = 0, low } = pose;
    monitor(pose);
    stub(8, 32 + down - lift2);
    stub(35, 32 + down, true);
    body(12, 23 + down, 20);
    watch(19, 27 + down, pose);
    r(4, 42, 40, 4, PALE);
    r(4, 46, 40, 2, GRAY);
    keys(7, 43, 9, 4);
    hand(8 - lift2 / 3, (tap === 0 ? 39 : 36) - lift2 * 2 + (low?.[0] ?? 0));
    hand(36, (tap === 1 ? 39 : 36) + (low?.[1] ?? 0));
  },
  // Sitting on the floor with just his toes out, the keyboard pulled in close.
  (pose) => {
    const down = tapOf(pose) === 1 ? 1 : 0;
    monitor(pose);
    stub(6, 36 + down - (pose.lift ?? 0));
    stub(33, 36 + down, true);
    body(10, 28 + down, 18 - down);
    r(12, 46, 5, 2, HAND);
    r(27, 46, 5, 2, HAND);
    watch(17, 32 + down, pose);
    r(34, 44, 16, 4, PALE);
    keys(36, 45, 5, 3);
    hand(36, (down ? 40 : 37) + (pose.low?.[1] ?? 0));
  },
  // Facing out behind a laptop, his work in a window beside him.
  (pose) => {
    const tap = tapOf(pose);
    const down = tap === 1 ? 1 : 0;
    const { lift: lift2 = 0, low } = pose;
    const look = pose.hands === "still" || pose.hands === "try" ? 0 : pick([0, 1, 1, 0], Math.floor(pose.t / 9));
    r(42, 2, 40, 30, GRAY);
    r(42, 2, 40, 4, PALE);
    r(44, 3, 2, 2, RED);
    r(47, 3, 2, 2, GOLD);
    r(50, 3, 2, 2, GREEN);
    pose.screen(44, 6, 36, 24);
    paint.lid = 32;
    body(10, 20 + down, 14);
    delete paint.lid;
    watch(15 + look, 24 + down, pose);
    r(6, 32, 32, 14, PALE);
    put(20, 36, 4.5, 5.5, CLAY);
    put(19.5, 36.5, 5.5, 4.5, CLAY);
    stamp(20, 36.5, SPARK, { "#": PAPER });
    r(2, 45, 40, 3, GRAY);
    hand(2 + lift2 * 0.8, (tap === 0 ? 38 : 41) - lift2 * 2.6 + (low?.[0] ?? 0));
    hand(38, (tap === 1 ? 38 : 41) + (low?.[1] ?? 0));
  }
];
var HEADS = [27, 20, 23, 28, 20];
var JUMP = 13;
var SPARKS = [3, 11];
var jumpAt = (t, high) => {
  const arc2 = (from, to) => t <= from || t >= to ? 0 : (t - from) / (to - from);
  const hop = (p) => 4 * p * (1 - p);
  const give = (p) => Math.sin(p * Math.PI);
  return {
    up: high * (hop(arc2(1.5, 7)) + 0.5 * hop(arc2(8, 11.7))),
    squash: high * (0.22 * give(arc2(0, 1.5)) + 0.22 * give(arc2(7, 8)) + 0.15 * give(arc2(11.7, JUMP)))
  };
};
var stand = (look, glance = 0, arms = 0, squash2 = 0) => {
  legs(12, 44);
  stub(8, 36 - arms + squash2);
  stub(35, 36 - arms + squash2, true);
  body(12, 28 + squash2, 16 - squash2);
  eyes(16 + glance, 32 + squash2, look, 14);
};
var letterZ = (x, y, isBig, first, last) => {
  const rows = isBig ? ["####", "..#.", ".#..", "####"] : ["###", ".#.", "###"];
  rows.forEach((row, j) => {
    if (j < first || j > last) return;
    const from = row.indexOf("#");
    r(x + from * 2, y + j * 2, (row.lastIndexOf("#") - from + 1) * 2, 2, LINE);
  });
};
var littleScreen = (x, y, kind, t) => {
  r(x, y, 14, 11, kind === 0 ? BLACK2 : kind === 1 ? PAPER : "#26343c");
  const last = Math.floor(t / 14);
  times(4, (j) => {
    const i = last + j;
    const isPrompt = kind === 0 && i % 3 === 0;
    const indent = isPrompt ? 2 : kind === 2 ? pick([0, 2, 2, 4, 2], i) : 0;
    const whole = Math.min(12 - indent, pick([9, 6, 11, 4, 8, 10, 5], i));
    const typed = j === 3 ? Math.min(whole, t % 14 * 1.1) : whole;
    const color = kind === 0 ? TERM_GREEN2 : kind === 1 ? i % 4 === 0 ? CLAY : LINE : pick([BLUE, PALE, GOLD, MINT, PALE], i);
    if (isPrompt) r(x + 1, y + 1 + j * 2.5, 1, 1, GOLD);
    r(x + 1 + indent, y + 1 + j * 2.5, typed, 1, color);
  });
};
var helperAt = (left, helper, { color, worn: on }) => {
  const { id, age, cut, drop: down = 0, stride = 0, isBlinking, reads: reads2 } = helper;
  const leaving = cut === void 0 && reads2 === void 0 ? helper.leaving : void 0;
  const { ey, isNodding: isNodding2 } = reads2 === void 0 ? { ey: 0, isNodding: false } : attends(reads2);
  const holds2 = reads2 !== void 0 && isHolding(reads2);
  paint.origin = left + INSET;
  paint.drop = down;
  if (isCut(helper)) return gaveOut(helper.leaving ?? 0, cut === "failed", color, isBlinking === true, on);
  const t = age + id * 13;
  const isDone = leaving !== void 0;
  const isDown = !isDone && reads2 === void 0 && t % 26 < 19 && Math.floor(t / 2) % 2 === 1;
  const { up, squash: squash2 } = jumpAt(leaving ?? 0, 4);
  const give = Math.round(squash2);
  const top = 37 + (isDown || isNodding2 ? 1 : 0) + give;
  r(17, 32, 16, 13, on === void 0 ? GRAY : color);
  littleScreen(18, 33, id % 3, t);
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
  [2, 4, 9, 11].forEach((q, i) => r(q, 45, 1, 3 - (stride > 0 && i % 2 === stride - 1 ? 1 : 0), CLAY));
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
  [4, 11].forEach((q) => {
    if (isDone) {
      r(q - 1, top + 3, 1, 1, INK);
      r(q, top + 2, 1, 1, INK);
      r(q + 1, top + 3, 1, 1, INK);
    } else if (isBlinking === true || isNodding2) r(q - 1, top + 3, 2, 1, INK);
    else r(q, top + 2 + ey, 1, 2, INK);
  });
};
var isScreenAct = (scene) => Object.hasOwn(SCREENS, scene);
var ALONE = { helpers: [], room: 0 };
var frame = (scene, t, computer, shown, crew = ALONE, down = 0, idle, isBlinking = false, between2 = {}) => {
  paint.isBlinking = isBlinking;
  paint.parts = [];
  const { helpers, room } = crew;
  const { cover, aloft = 1, isResting = false, leaving = 0, off = 0, cap = 1, cocoa = 1, show: show2, planes = [] } = between2;
  const his = room * HELPER_WIDTH;
  helpers.filter(({ place, isHidden }) => place <= room - 1 && isHidden !== true).forEach((helper) => helperAt(his - (helper.place + 1) * HELPER_WIDTH, helper, knownBy(crew, helper.id)));
  paint.origin = his + LEFT;
  paint.drop = down;
  dress(between2.outfit, between2.cap);
  const resting = (x, y, w, h, what) => what === void 0 ? blank(x, y, w, h, t) : SCREENS[what.act](x, y, w, h, restOf(what), crew, t);
  const covering = (now) => (x, y, w, h) => {
    if (cover === void 0) now(x, y, w, h);
    else {
      const edge2 = y + Math.round(h * cover.by);
      within(x, edge2, x + w, y + h, () => resting(x, y, w, h, cover.from));
      within(x, y, x + w, edge2, () => now(x, y, w, h));
    }
    if (show2 !== void 0 && staged?.screen !== void 0) {
      const edge2 = y + Math.round(h * (show2.isOver === true ? 1 - show2.over : show2.over));
      within(x, show2.isOver === true ? edge2 : y, x + w, show2.isOver === true ? y + h : edge2, staged.screen);
    }
    if (off > 0) goesOff(x, y, w, h, off);
  };
  const hisBeat = show2?.keys ?? between2.beat;
  const staged = show2 && stage(show2, computer, computer === HOPPER && isFromRight(hisBeat ?? 0), (id) => knownBy(crew, id));
  const attending = ({ ex, ey, isAside: aside, look, lift: lift2, low }) => ({ ex, ey, aside, look, lift: lift2, low, hands: show2?.keys === void 0 ? "still" : "type" });
  const isCalled = helpers.some((helper) => isCut(helper) && helper.place <= room - 1 && helper.isHidden !== true && isIn(helper.leaving ?? 0, ...NOTICED));
  const thoughtAt = (beat, at, size) => thought(computer === HOPPER && isFromRight(beat) ? 8 : 0, pick(HEADS, computer), at, size);
  if (scene === "think" || scene === "pause" || scene === "lost") {
    const beat = hisBeat ?? 0;
    pick(AT_COMPUTER, computer)({
      t,
      beat,
      hands: "still",
      aside: isCalled,
      isPressing: off > 0 && off < 0.4,
      isThinking: scene === "think",
      screen: covering((x, y, w, h) => resting(x, y, w, h, shown)),
      ...staged && attending(staged)
    });
    if (scene === "think") thoughtAt(beat, t, aloft);
  } else if (isScreenAct(scene)) {
    const tries = scene === "stuck" ? trying(t, shown?.t ?? t, leaving) : void 0;
    paint.lean = tries?.lean ?? 0;
    paint.shrug = tries?.shrug ?? 0;
    pick(AT_COMPUTER, computer)({
      t,
      beat: hisBeat ?? t,
      hands: isResting ? "still" : handsFor(scene),
      isPressing: off > 0 && off < 0.4,
      ex: tries?.ex,
      look: tries?.look,
      aside: isCalled || scene === "team" && room > 0 && helpers.length > 0 && t % 70 > 44,
      screen: covering((x, y, w, h) => SCREENS[scene](x, y, w, h, shown?.t ?? t, crew)),
      ...staged && attending(staged)
    });
    paint.lean = 0;
    paint.shrug = 0;
  } else if (scene === "ponder") {
    legs(12, 44);
    stub(8, 36);
    stub(35, 36, true);
    body(12, 28);
    eyes(16 + (t % 60 < 34 ? 2 : -1), 31, "open", 14);
    thought(0, 28, t, aloft);
  } else if (scene === "done") {
    const { up, squash: squash2 } = jumpAt(t, 7);
    if (t >= SPARKS[0] && t < SPARKS[1]) {
      const u = (t - SPARKS[0]) / (SPARKS[1] - SPARKS[0]);
      const spread = 1 - (1 - u) ** 2;
      const sparks = [[-20, -8, GOLD], [-11, -15, GREEN], [0, -18, PALE], [11, -15, RED], [20, -8, GOLD]];
      sparks.forEach(([dx, dy, color]) => r(23 + dx * spread, 28 + dy * spread, u > 0.7 ? 1 : 2, u > 0.7 ? 1 : 2, color));
    }
    paint.drop = down - up;
    stand(t < 23 ? "happy" : "open", 0, Math.min(4, up), Math.round(squash2));
  } else if (scene === "sleep") {
    const breath = t % 30 < 15 ? 0 : 1;
    legs(12, 44);
    stub(8, 36);
    stub(35, 36, true);
    body(12, 28 + breath, 16 - breath);
    eyes(16, 32 + breath, "shut", 14);
    nightcap(28 + breath, between2.cap ?? 0);
    [0, 20, 40].forEach((offset) => {
      const u = (t + offset) % 60;
      const rows = u < 18 ? 3 : 4;
      if (u < 46 && u <= t) letterZ(42 + u * 0.46, 20 - u * 0.42, u >= 18, rows - Math.min(46 - u, Math.ceil(rows * aloft)), u);
    });
  } else if (scene === "spent") goodnight(t, cap, cocoa, leaving);
  else if (between2.arriving !== void 0) arrive(between2.arriving.which, between2.arriving.t);
  else if (scene === "compact") compacting(between2.press ?? { n: Math.floor(t / ROUND), p: t % ROUND, up: 1, sat: 1 }, batchLine, isCalled);
  else {
    const passing = idle === void 0 ? void 0 : IDLES[idle.which];
    const { over, how } = between2.leftOn ?? {};
    const isGlad = over !== void 0 && over > 5 && how === "completed";
    if (passing === void 0 || idle === void 0) stand(isGlad ? "happy" : "open", isCalled ? -3 : isGlad ? 1 : over !== void 0 ? 3 : 0);
    else {
      paint.into = idle.into ?? 1;
      passing.draw(idle.t);
      paint.into = 1;
    }
  }
  if (staged?.thought !== void 0) thoughtAt(hisBeat ?? 0, staged.thought.t, staged.thought.size);
  sew();
  if (between2.leftOn !== void 0) leftOn(between2.leftOn);
  staged?.front?.();
  if (planes.length > 0) {
    paint.origin = paint.drop = 0;
    within(0, 0, his + WIDTH, HEIGHT, () => planes.forEach((plane2) => flying(plane2, plane2.place ?? helpers.find(({ id }) => id === plane2.to)?.place ?? 0, room)));
  }
  return paint.parts;
};

// ../busy-clawd/hooks/motion.ts
var FRAME_MS = 33;
var FRAMES_PER_TICK = 3;
var LEAST_THINKING = 8;
var LEAST_WORKING = 15;
var LEAST_DONE = 12;
var DONE_FOR = 28;
var LINGER = 10;
var PAUSE_FOR = 300;
var ASLEEP_AFTER = 3e3;
var FIRST_IDLE = 40;
var IDLE_GAP = 400;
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
var SLOWLY = 0.55;
var STAGGER = 2;
var GETS_THROUGH = 24;
var GOES_OFF = 15;
var DON = 18;
var DOFF = 14;
var TERMINAL_HEIGHT = 26;
var LEAVES_ON = 7;
var COMES_UP = 26;
var SINKS = 30;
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
var LOOKS = 5;
var nextLook = (stays, leaves = [], had) => {
  const many = Array.from({ length: LOOKS }, (_, look) => [...stays, ...stays, ...leaves].filter((one) => one === look).length);
  const fewest = Math.min(...many);
  return had !== void 0 && many[had] === fewest ? had : many.indexOf(fewest);
};
var newMini = ({ doing, helpers, wants }, id) => {
  const place = helpers.length;
  const look = doing.looks?.find((one) => one.id === id)?.look ?? nextLook(helpers.filter(({ leaving }) => leaving === void 0).map(({ look: look2 }) => look2), helpers.filter(({ leaving }) => leaving !== void 0).map(({ look: look2 }) => look2));
  return { id, age: 0, place, from: place, to: place, risen: 0, walked: WALK, ducked: 0, isHidden: true, lids: lids(), look, wears: wants.minis[look] ?? NOTHING };
};
var popUp = (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
var duck = (p) => p * p;
var downAt = (frames) => frames < DUCK ? duck(frames / DUCK) : 1 - popUp((frames - DUCK) / RISE);
var stroll = (p) => (1 - Math.cos(p * Math.PI)) / 2;
var leastFor = (scene) => {
  if (scene === "think" || scene === "ponder") return LEAST_THINKING;
  if (scene === "done") return LEAST_DONE;
  return isScreenAct(scene) ? LEAST_WORKING : 0;
};
var hasAloft = (scene) => scene === "think" || scene === "ponder" || scene === "sleep";
var fullAloft = (scene) => hasAloft(scene) ? ALOFT : 0;
var seatOf = (scene, computer) => scene === "think" || scene === "pause" || scene === "lost" || isScreenAct(scene) ? computer : -1;
var isSameSeat = (live) => seatOf(live.scene, live.computer) === seatOf(live.wanted, live.doing.computer);
var isDressing = (live) => live.isChanging === true && live.wanted === live.scene && isSameSeat(live);
var isOnFeet = (live) => seatOf(live.scene, 0) === -1 && (live.swap === void 0 || live.swap >= DUCK || isDressing(live));
var isShowingEnd = ({ leftOn: leftOn2, scene, wanted }) => leftOn2?.over !== void 0 && leftOn2.over < showsEnd(leftOn2.how) && seatOf(scene, 0) === -1 && seatOf(wanted, 0) !== -1;
var isHeld = (live) => live.since + live.mailed < leastFor(live.scene) || live.isMinding === true || live.lingered > 0 && live.lingered < LINGER || isShowingEnd(live) || live.off !== void 0 && live.wanted !== "spent";
var isThrough = ({ scene, wanted }) => scene === "stuck" && wanted !== "stuck" && (wanted === "think" || isScreenAct(wanted));
var isUnhurried = ({ wanted }) => wanted === "idle" || wanted === "spent" || wanted === "pause" || wanted === "lost";
var isOffLaptop = (live) => {
  const { press: press2, wanted } = live;
  if (press2 === void 0 || press2.up < 1) return press2 === void 0 || seatOf(wanted, 0) !== -1 || press2.up === 0 && press2.sat === 0;
  return seatOf(wanted, 0) !== -1 && (isUnhurried(live) ? press2.isLast === true && press2.p >= LAST_PRESS : canGetOff(press2.p));
};
var isSeated = ({ scene, swap, finishing, press: press2 }) => scene === "compact" && swap === void 0 && finishing === void 0 && press2 !== void 0 && press2.up === 1 && press2.sat === 1;
var hasMoment = (live) => isSeated(live) && canLookUp(live.press?.p ?? 0);
var isFinished = (live) => {
  if (live.cover !== void 0 || live.idle !== void 0 || live.cocoa > 0 || live.cap > 0 && live.wanted !== "sleep") return false;
  if (hasAloft(live.scene)) return live.aloft === 0;
  if (live.scene === "done") return live.since >= JUMP;
  return !isScreenAct(live.scene) || live.isResting === true && (live.shown === void 0 || restOf(live.shown) === live.shown.t);
};
var show = (live, shown) => {
  live.cover = { from: live.shown, for: 0 };
  if (shown === void 0) delete live.shown;
  else live.shown = shown;
};
var recall = (live) => {
  const { task } = live.doing;
  if (live.shown?.act !== (task ?? void 0)) show(live, task === null ? void 0 : { act: task, t: 100 });
  if (live.shown !== void 0) live.shown.t = restOf(live.shown);
};
var change = (live) => {
  const took = live.scene === "compact" ? 0 : Math.round((live.finishing ?? 0) / FRAMES_PER_TICK);
  live.untilIdle = Math.max(0, FIRST_IDLE - (live.scene === "done" ? WINDING_DOWN : took));
  live.beat = live.computer === live.doing.computer ? handsRest(live.scene, live.computer, live.beat) ?? 0 : 0;
  live.scene = live.wanted;
  live.computer = live.doing.computer;
  live.since = live.scene === "pause" || live.scene === "lost" || live.scene === "idle" ? took : 0;
  live.aloft = live.mailed = 0;
  delete live.idle;
  delete live.finishing;
  delete live.isResting;
  delete live.cover;
  delete live.off;
  if (isScreenAct(live.scene) && live.shown?.act !== live.scene) show(live, { act: live.scene, t: 0 });
  if (live.scene === "lost" && live.shown?.act !== "stuck") show(live, { act: "stuck", t: 0 });
  if (live.scene === "compact") live.press = { n: (live.press?.n ?? -1) + 1, ...live.swap === void 0 ? { p: 0, up: 0, sat: 0 } : { p: FROM_DESK, up: 1, sat: 1 } };
  if (live.scene === "stuck" && live.shown !== void 0) live.shown.t = live.beat;
  if (live.scene === "think" || live.scene === "pause") recall(live);
  if (live.swap !== void 0 || seatOf(live.scene, 0) === -1) delete live.cover;
};
var begin = (doing, everyone = NOBODY, arrives) => {
  const wanted = doing.act === "done" ? "idle" : doing.act;
  const isArriving = arrives !== void 0 && ARRIVALS[arrives] !== void 0;
  const scene = isArriving ? "idle" : wanted;
  const seen = doing.mail?.at(-1)?.id ?? 0;
  const post = { waiting: [], seen, turns: { plane: seen % 2 === 0, jelly: seen % 2 === 0 } };
  const live = { doing, wanted: scene, scene, since: 0, part: 0, beat: 0, aloft: 0, cap: 0, cocoa: 0, lingered: 0, computer: doing.computer, helpers: [], lids: lids(), outfit: everyone.him, wants: everyone, post, mailed: 0, planes: [], untilIdle: FIRST_IDLE, lately: [] };
  change(live);
  live.wanted = wanted;
  if (isArriving) live.arriving = { which: arrives, t: 0, held: 0 };
  delete live.cover;
  live.aloft = fullAloft(scene);
  if (scene === "spent") live.cap = live.cocoa = 1;
  if (live.press !== void 0) live.press.up = live.press.sat = 1;
  if (doing.shell === "running" && isOnFeet(live)) live.leftOn = { risen: RISE, ducked: 0, age: 0, how: doing.shell };
  doing.helpers.forEach((id) => live.helpers.push({ ...newMini(live, id), risen: RISE, isHidden: false }));
  return live;
};
var hear = (live, doing) => {
  if (live.doing.act !== doing.act) live.wanted = doing.act;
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
  if (live.leftOn !== void 0 && live.leftOn.ducked === 0) {
    const { leftOn: leftOn2 } = live;
    leftOn2.how = doing.shell ?? "stopped";
    if (leftOn2.how === "running") delete leftOn2.over;
    else leftOn2.over ??= 0;
  }
  doing.helpers.forEach((id) => {
    if (!live.helpers.some((helper) => helper.id === id)) live.helpers.push(newMini(live, id));
  });
};
var wake = (live) => {
  live.wanted = live.cap > 0 ? "spent" : "idle";
  change(live);
  live.untilIdle = IDLE_GAP;
};
var passTime = (live, isWatched) => {
  if (live.idle !== void 0) {
    if (live.idle.away !== void 0) return;
    live.idle.t += 1;
    if (live.idle.t < (IDLES[live.idle.which]?.lasts ?? 0)) return;
    delete live.idle;
    live.untilIdle = IDLE_GAP;
  } else if (live.untilIdle > 0) live.untilIdle -= 1;
  else if (isWatched) {
    const fresh = IDLES.map((_, i) => i).filter((i) => !live.lately.includes(i));
    const which = fresh[Math.floor(Math.random() * fresh.length)] ?? 0;
    live.idle = { which, t: 0 };
    live.lately = [which, ...live.lately].slice(0, REMEMBERS);
  }
};
var isHoldingStill = ({ isLookingUp: isLookingUp2, isChanging }) => isLookingUp2 === true || isChanging === true;
var moveHands = (live, isWorking) => {
  if (isWorking && live.isResting !== true) live.beat += 1;
  const rest = live.finishing === void 0 && live.stop === void 0 && !isHoldingStill(live) ? void 0 : handsRest(live.scene, live.computer, live.beat);
  if (rest === void 0 || live.isResting === true) return;
  live.beat = rest;
  live.isResting = true;
};
var moveOn = (live) => {
  if (live.stop !== void 0) return;
  if (live.wanted === live.scene && isSameSeat(live)) {
    delete live.finishing;
    if (!isHoldingStill(live)) delete live.isResting;
    if (live.scene === "stuck" && live.shown !== void 0 && live.shown.t >= THROUGH) live.shown.t = live.beat;
    if (live.scene === "think" && live.cover === void 0) recall(live);
    return;
  }
  const early = isScreenAct(live.scene) ? FINISH : hasAloft(live.scene) ? ALOFT : 0;
  if (live.finishing === void 0) {
    if (live.since + live.mailed < leastFor(live.scene) - early / FRAMES_PER_TICK) return;
    live.finishing = 0;
    if (isThrough(live) && live.shown !== void 0) live.shown.t = THROUGH;
    if (live.idle !== void 0 && live.idle.away === void 0) Object.assign(live.idle, { t: live.idle.t + 1, away: 0 });
    moveHands(live, false);
  }
  if (isHeld(live) || (live.scene === "compact" ? !isOffLaptop(live) : isThrough(live) ? live.finishing < GETS_THROUGH : live.finishing < FINISH && !isFinished(live))) return;
  if (isSameSeat(live)) change(live);
  else if (live.wanted === "spent" && (live.off ?? 0) < GOES_OFF) live.off ??= 0;
  else live.swap = 0;
};
var isExpecting = ({ post, planes, show: show2 }, id) => post.waiting.some(({ mail }) => mail.to === id) || planes.some(({ to, fallen }) => to === id && fallen === void 0) || show2?.to === id && show2.isSent !== true && show2.away === void 0;
var isWithMessage = ({ awaits, reads: reads2 }) => awaits === true || reads2 !== void 0;
var tick = (live, isWatched = true) => {
  live.helpers.forEach((helper) => {
    if ((helper.cut === void 0 || (helper.leaving ?? 0) < 0) && !isWithMessage(helper)) helper.age += 1;
    blink(helper.lids);
    helper.isBlinking = helper.lids.shut > 0;
  });
  blink(live.lids);
  if (live.leftOn !== void 0) live.leftOn.age += 1;
  if (live.swap !== void 0 || live.arriving !== void 0) return;
  if (live.show === void 0) live.since += 1;
  else live.mailed += 1;
  live.part = 0;
  live.isTicked = true;
  const isWorking = isScreenAct(live.scene);
  if (isWorking && live.finishing === void 0 && live.stop === void 0 && live.shown !== void 0) live.shown.t += 1;
  moveHands(live, isWorking && live.show === void 0);
  if (live.scene === "done" && live.wanted === "done" && live.since >= DONE_FOR) live.wanted = "idle";
  if ((live.scene === "pause" || live.scene === "lost") && live.wanted === live.scene && live.since >= PAUSE_FOR) live.wanted = "idle";
  if (live.scene === "spent" && live.wanted === "spent" && live.since >= ASLEEP_AFTER) live.wanted = "sleep";
  if (live.scene === "idle" && live.wanted === "idle") {
    passTime(live, isWatched);
    if (live.since >= ASLEEP_AFTER && live.idle === void 0) live.wanted = "sleep";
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
      live.untilIdle = IDLE_GAP;
    }
  }
  const so = live.finishing ?? live.stop;
  if (so === void 0) return;
  const left = FINISH - so;
  if (live.finishing === void 0) live.stop = so + 1;
  else live.finishing += 1;
  if (left <= 0 || !isScreenAct(live.scene) || live.shown === void 0) return;
  const togo = restOf(live.shown) - live.shown.t;
  if (togo > 0) live.shown.t += Math.ceil(togo / left);
};
var passOver = (live) => {
  const isThere = hasAloft(live.scene) && live.finishing === void 0 && live.stop === void 0 && (live.swap === void 0 || live.swap > DUCK + RISE - ALOFT);
  live.aloft = Math.max(0, Math.min(ALOFT, live.aloft + (isThere ? 1 : -1)));
  if (live.cover !== void 0 && ++live.cover.for >= COVER) delete live.cover;
};
var knockOff = (live, isStill) => {
  if (live.off !== void 0 && live.wanted === "spent") live.off = Math.min(GOES_OFF, live.off + 1);
  else if (live.off !== void 0 && --live.off <= 0) delete live.off;
  const isKept = (scene) => live.scene === scene && (live.wanted === scene || live.wanted === "sleep");
  const towards2 = (at, isWanted) => isStill ? Number(isWanted) : Math.max(0, Math.min(1, at + (isWanted ? 1 / DON : -1 / DOFF)));
  const hasCap = (live.swap === void 0 || isDressing(live)) && (isKept("spent") || live.cap > 0 && isKept("sleep"));
  live.cap = towards2(live.cap, hasCap);
  live.cocoa = towards2(live.cocoa, hasCap && live.cap === 1 && live.isLookingUp !== true && live.scene === "spent" && live.wanted === "spent");
};
var near = (at, to, frames) => at < to ? Math.min(to, at + 1 / frames) : Math.max(to, at - 1 / frames);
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
    press2.up = near(press2.up, 0, isHurried ? SINKS_FAST : SINKS);
    if (press2.up < 0.4) press2.sat = near(press2.sat, 0, SITS_DOWN);
    if (press2.isLast !== true && press2.p > LAST_PRESS) press2.p = Math.min(ROUND - 1, press2.p + 1 / FRAMES_PER_TICK);
  } else {
    press2.up = near(press2.up, 1, COMES_UP);
    if (press2.up > 0.9) press2.sat = near(press2.sat, 1, SITS_DOWN);
    if (press2.up < 1 || press2.sat < 1 || isPressed) return;
    press2.p += (isHurried ? HURRIES : 1) / FRAMES_PER_TICK;
  }
  if (press2.p >= ROUND) Object.assign(press2, { n: press2.n + 1, p: press2.p - ROUND });
};
var leaveOn = (live, isStill) => {
  const { leftOn: leftOn2, doing, scene, since, swap } = live;
  if (leftOn2 === void 0) {
    if (doing.shell === "running" && isOnFeet(live) && swap === void 0 && scene !== "ponder" && scene !== "compact" && since >= LEAVES_ON) live.leftOn = { risen: isStill ? RISE : 0, ducked: 0, age: 0, how: doing.shell };
    return;
  }
  if (leftOn2.risen < RISE) leftOn2.risen += 1;
  if (leftOn2.over !== void 0) leftOn2.over += 1 / FRAMES_PER_TICK;
  if (leftOn2.ducked > 0 || !isOnFeet(live) || (leftOn2.over ?? 0) >= showsEnd(leftOn2.how)) leftOn2.ducked += 1;
  if (leftOn2.ducked >= DUCK || isStill && leftOn2.ducked > 0) delete live.leftOn;
};
var getDressed = (live) => {
  if (isSameLook(live.outfit, live.wants.him)) return void delete live.isChanging;
  live.isChanging = true;
  const { scene, finishing, stop, show: show2, isResting } = live;
  const isWithLetter = show2 !== void 0 && isReading(show2);
  if (finishing !== void 0 || !isWithLetter && (show2 !== void 0 || stop !== void 0) || isJumping(live)) return;
  if (isWithLetter || (scene === "compact" ? hasMoment(live) : !isScreenAct(scene) || isResting === true)) live.swap = 0;
};
var goOn = (live) => {
  delete live.finishing;
  delete live.isResting;
  if (live.idle !== void 0) {
    delete live.idle;
    live.untilIdle = IDLE_GAP;
  }
  if (live.scene === "stuck" && live.shown !== void 0) {
    live.shown.t = live.beat;
    live.since = Math.ceil(live.since / TRY) * TRY + live.beat % TRY;
  }
};
var leavesIn = ({ cut }) => cut === void 0 ? JUMP : GIVES_OUT;
var dressMini = (live, helper, isStill) => {
  const wants = live.wants.minis[helper.look] ?? NOTHING;
  if (isStill || helper.risen === 0) {
    helper.wears = wants;
    delete helper.changing;
    return;
  }
  if (helper.changing === void 0 && isSameLook(helper.wears, wants)) return;
  const isBusy = isWithMessage(helper) || isExpecting(live, helper.id);
  if (helper.changing === void 0) {
    if (helper.risen < RISE || helper.leaving !== void 0 || isBusy) return;
    helper.changing = 0;
  }
  helper.changing += 1;
  if (helper.changing === DUCK) {
    helper.wears = wants;
    if (helper.leaving !== void 0 && !isBusy) Object.assign(helper, { leaving: leavesIn(helper), ducked: DUCK });
  }
  if (helper.changing >= DUCK + RISE) delete helper.changing;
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
    live.outfit = live.wants.him;
    live.aloft = fullAloft(live.scene);
  } else {
    if (live.arriving !== void 0) {
      live.arriving.t += 1;
      if (live.arriving.t >= (ARRIVALS[live.arriving.which]?.lasts ?? 0)) delete live.arriving;
    } else if (live.swap !== void 0) {
      live.swap += 1;
      if (live.swap === DUCK) {
        if (isDressing(live)) goOn(live);
        else {
          change(live);
          delete live.isChanging;
        }
        live.outfit = live.wants.him;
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
  knockOff(live, isStill);
  leaveOn(live, isStill);
  pressOn(live, isStill);
  live.helpers = live.helpers.filter((helper) => (helper.leaving ?? 0) < leavesIn(helper) || helper.risen > 0 && helper.ducked < DUCK && !isStill);
  live.helpers.forEach((helper, i) => {
    const before = live.helpers[i - 1];
    if (helper.place > room - 1) helper.risen = 0;
    dressMini(live, helper, isStill);
    if (isStill) Object.assign(helper, { place: i, from: i, to: i, walked: WALK, risen: i < room ? RISE : 0 });
    else if (helper.risen === 0) {
      Object.assign(helper, { place: i, from: i, to: i });
      if (i < room && (helper.leaving === void 0 || helper.reads !== void 0) && helper.awaits !== true && (before === void 0 || before.place <= i - 1 && before.risen >= APART2)) helper.risen = 1;
    } else {
      if (helper.risen < RISE) helper.risen += 1;
      if (helper.to !== i) Object.assign(helper, { from: helper.place, to: i, walked: 0 });
      if (helper.walked < WALK) {
        helper.walked += 1;
        helper.place = helper.walked === WALK ? i : helper.from + (i - helper.from) * stroll(helper.walked / WALK);
      }
      if ((helper.leaving ?? 0) >= leavesIn(helper)) helper.ducked += helper.cut === void 0 ? 1 : SLOWLY;
    }
    helper.isHidden = helper.risen === 0;
    const height = isSameLook(helper.wears, NOTHING) ? HELPER_HEIGHT : DRESSED_HEIGHT;
    helper.drop = height * (helper.ducked > 0 ? duck(Math.min(1, helper.ducked / DUCK)) : helper.changing !== void 0 ? downAt(helper.changing) : 1 - popUp(helper.risen / RISE));
    helper.stride = helper.walked < WALK ? 1 + Math.floor(helper.walked / 3) % 2 : 0;
  });
};
var isJumping = ({ scene, since }) => scene === "done" && since <= JUMP;
var isMoving = (live) => live.swap !== void 0 || live.arriving !== void 0 || live.finishing !== void 0 || live.cover !== void 0 || live.aloft !== fullAloft(live.scene) || isJumping(live) || live.off !== void 0 || live.scene === "spent" && live.cocoa < 1 || live.scene === "compact" || live.stop !== void 0 || live.planes.length > 0 || isGesturing(live.scene, live.since) || live.leftOn !== void 0 && (live.leftOn.risen < RISE || live.leftOn.ducked > 0 || live.leftOn.over !== void 0) || live.idle !== void 0 || live.helpers.some(({ risen, walked, leaving, reads: reads2, changing }) => risen > 0 && risen < RISE || walked < WALK || leaving !== void 0 || reads2 !== void 0 || changing !== void 0);
var idleOf = ({ idle, part }) => idle && (idle.away === void 0 ? { which: idle.which, t: idle.t + part } : { which: idle.which, t: idle.t, into: 1 - stroll(idle.away / PUT_AWAY) });
var timeOf = (live) => live.since + (isJumping(live) || isGesturing(live.scene, live.since) ? live.part : 0);
var terminalOf = ({ leftOn: leftOn2 }) => leftOn2 && { t: leftOn2.age, over: leftOn2.over, how: leftOn2.how, drop: TERMINAL_HEIGHT * (leftOn2.ducked > 0 ? duck(leftOn2.ducked / DUCK) : 1 - popUp(leftOn2.risen / RISE)) };
var betweenOf = (live) => {
  const { beat, isResting, cover, aloft, finishing, stop = 0, show: show2, planes, off = 0, cap, cocoa } = live;
  return {
    beat,
    isResting: isResting === true,
    cover: cover && { from: cover.from, by: cover.for / COVER },
    aloft: aloft / ALOFT,
    leaving: show2 === void 0 ? Math.min(1, (finishing ?? stop) / PUT_AWAY) : holdsWork(show2),
    off: off / GOES_OFF,
    cap,
    cocoa,
    leftOn: terminalOf(live),
    press: live.press,
    show: show2,
    planes,
    outfit: live.outfit,
    arriving: live.arriving
  };
};
var stillOf = (live) => {
  const { cap, cocoa, leftOn: leftOn2, show: show2, outfit } = betweenOf(live);
  return { beat: 0, isResting: true, show: show2, cap, cocoa, outfit, press: { n: 0, p: 0, up: 1, sat: 1 }, leftOn: leftOn2 && { ...leftOn2, t: 18, ...leftOn2.over !== void 0 && { over: 5 } } };
};
var dropOf = ({ swap }) => swap === void 0 ? 0 : HEIGHT * downAt(swap);

// ../busy-clawd/hooks/clicks.ts
var LONGEST_WAIT = 15;
var TURN = 3;
var SMILE = 30;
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
  pose.pieces = frame("idle", 0, 0, void 0, void 0, 0, idle).filter(([, , , , color]) => color === CLAY || color === HAND);
  delete clicked.him;
  return pose;
};
var soon = (now, isIt) => Array.from({ length: LONGEST_WAIT + 1 }, (_, i) => now + i / FRAMES_PER_TICK).find(isIt);
var restInIdle = ({ which }, now) => {
  const pose = (t) => poseAt({ which, t });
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
var greetHim = (live, parts, his) => {
  const { him: him3 } = of(live);
  if (him3.hello !== void 0 || live.arriving !== void 0 || live.swap !== void 0 || live.finishing !== void 0 || live.scene === "done") return;
  const isAsleep = live.scene === "sleep";
  if (isAsleep && live.wanted !== "sleep") return;
  if (isAsleep) wake(live);
  const { scene, computer, idle } = live;
  const now = timeOf(live);
  const isStanding = (scene === "idle" || scene === "ponder" || isAsleep) && idle === void 0;
  if (isScreenAct(scene) || isAsleep) live.isLookingUp = true;
  const at = idle === void 0 ? now : restInIdle(idle, idle.t + live.part);
  him3.hello = { age: 0, lasts: isStanding ? WAVE : SMILE, isWaving: isStanding, at, scene, computer, idle };
  if (isAsleep) him3.hello.zs = parts.filter(([x, , , , color]) => x >= his + LEFT + 42 && color === LINE).sort(([, a], [, b]) => a - b);
};
var greetMini = (live, helper) => {
  const { minis } = of(live);
  const mini = minis.get(helper.id) ?? { rested: 0 };
  if (mini.hello !== void 0 || helper.leaving !== void 0 || helper.reads !== void 0 || (helper.drop ?? 0) !== 0) return;
  const at = restOfMini(helper.id, helper.age - mini.rested);
  minis.set(helper.id, { ...mini, hello: { age: 0, lasts: WAVE, isWaving: true, at, isStopping: true } });
};
var press = (live, room, event, draw, open = () => void 0) => {
  if (event.type !== "down" || event.button !== "left" && event.button !== "right") return;
  const parts = draw();
  const x = (event.fine?.x ?? event.x + 0.5) * PER_COLUMN;
  const y = (event.fine?.y ?? event.y + 0.5) * PER_ROW;
  if (!parts.some(([left, top, w, h]) => x >= left && x < left + w && y >= top && y < top + h)) return;
  const his = room * HELPER_WIDTH;
  if (event.button === "right") return x >= his ? open() : void 0;
  if (x >= his) return greetHim(live, parts, his);
  const helper = live.helpers.find(({ place, isHidden }) => isHidden !== true && x >= his - (place + 1) * HELPER_WIDTH);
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
var advance = (one, now, isReady, mustGo2, isStill) => {
  const { hello } = one;
  if (hello === void 0) return;
  hello.age += 1;
  if (hello.letGo !== void 0) hello.letGo.since += 1;
  const isOver = hello.letGo?.isAll === true ? hello.letGo.since >= LET_GO : (hello.frames ?? 0) + 1 >= (isStill ? SMILE : hello.lasts);
  if (isOver || mustGo2 && hello.letGo?.isAll !== true) {
    if (isPaused(hello)) one.rested = now - hello.at;
    if (isOver || hello.frames === void 0) delete one.hello;
    else hello.letGo = { arm: armOf(hello), turn: turnOf(hello), since: 1, isAll: true };
  } else if (hello.frames !== void 0) hello.frames += 1;
  else if (isReady || isStill) hello.frames = hello.zs === void 0 ? 0 : -WAKING;
};
var step = (live, isStill) => {
  const { him: him3, minis } = of(live);
  const { hello } = him3;
  if (hello !== void 0) {
    const { scene, computer, idle, at, age } = hello;
    if (live.idle !== void 0 && live.idle !== idle) {
      const { frames = 0 } = hello;
      Object.assign(hello, { idle: live.idle, at: 0, isWaving: false, lasts: Math.max(SMILE, frames + TURN), letGo: { arm: armOf(hello), turn: 1, since: 0, isAll: false } });
    }
    const own = idle === void 0 ? timeOf(live) : live.idle === void 0 ? Number.POSITIVE_INFINITY : live.idle.t + live.part;
    const isReady = own >= at && live.stop === void 0 && (!isScreenAct(scene ?? "idle") || live.isResting === true) && (scene !== "compact" || hasMoment(live)) && (live.lids.shut === 0 || age >= LONGEST_WAIT);
    const isOff = live.finishing !== void 0 || live.swap !== void 0 || live.scene !== scene || live.computer !== computer;
    advance(him3, timeOf(live), isReady, isOff, isStill);
    if (him3.hello === void 0 || isOff) delete live.isLookingUp;
  }
  minis.forEach((mini, id) => {
    const helper = live.helpers.find((one) => one.id === id);
    if (helper === void 0) return void minis.delete(id);
    const isCalm = helper.isBlinking !== true && (helper.stride ?? 0) === 0;
    const isReady = helper.age - mini.rested >= (mini.hello?.at ?? 0) && (isCalm || (mini.hello?.age ?? 0) >= LONGEST_WAIT);
    advance(mini, helper.age, isReady, helper.leaving !== void 0 || helper.reads !== void 0 || helper.changing !== void 0, isStill);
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
var half4 = (n) => Math.round(n * 2) / 2;
var isMiniBody = ([, , w, , color]) => w === 12 && color === CLAY;
var lift = (w, h, color, by) => {
  const at = paint.parts.findLastIndex((part) => part[2] === w && part[3] === h && part[4] === color);
  if (at === -1) return;
  const has = 1 + (w === 5 ? dressed.sleeve ?? 0 : 0);
  paint.parts.slice(at, at + has).forEach(([x, y, ...rest], i) => paint.parts[at + i] = [x, y - by, ...rest]);
};
var drawHim = (hello, isStill, left, y, gap2) => {
  const { frames = -1, letGo, zs = [], age } = hello;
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
  const isThere = turn === 1 || left === to.left && y === to.y;
  const mix3 = (from, end) => from + (end - from) * turn;
  eyes(mix3(left, to.left), mix3(y, to.y), isThere && letGo?.isAll !== true ? "happy" : "open", mix3(gap2, to.gap));
  return true;
};
var drawMini = (hello, isStill) => {
  const { frames = -1, letGo } = hello;
  const top = (paint.parts.findLast(isMiniBody)?.[1] ?? 0) - paint.drop;
  const turn = isStill ? 0 : turnOf(hello);
  const smile = (from) => [from, from + 7].forEach((q) => {
    put(q - 1, top + 3, 1, 1, INK);
    put(q, top + 2, 1, 1, INK);
    put(q + 1, top + 3, 1, 1, INK);
  });
  if (isStill && frames >= 0) {
    clicked.face?.(4, top + 2);
    smile(4);
  }
  if (isStill) return frames >= 0;
  const by = half4(armOf(hello) / 2);
  clicked.arm?.forEach((at) => {
    const piece = paint.parts[at];
    if (piece !== void 0) paint.parts[at] = [piece[0], piece[1] - by, piece[2], piece[3], piece[4]];
  });
  clicked.sew?.(by);
  if (turn === 0 || letGo?.isAll === true) return false;
  clicked.face?.(half4(4 - turn), top + 2);
  if (turn === 1) smile(3);
  else [4, 11].forEach((q) => put(half4(q - turn), top + 2, 1, 2, INK));
  return true;
};
var greet = (live, isStill) => {
  const { him: him3, minis } = of(live);
  delete clicked.him;
  delete clicked.mini;
  if (!isGreeting(live)) return;
  const { hello } = him3;
  const his = (left, y, gap2) => {
    if (hello === void 0) return false;
    delete clicked.him;
    const isDrawn = drawHim(hello, isStill, left, y, gap2);
    clicked.him = his;
    return isDrawn;
  };
  clicked.him = his;
  clicked.mini = (id) => {
    const mini = minis.get(id)?.hello;
    return mini !== void 0 && drawMini(mini, isStill);
  };
};

// ../busy-clawd/hooks/post.ts
var FRAME = 1 / FRAMES_PER_TICK;
var STALE = 60;
var LATE = 8;
var AWAY = 14;
var FALL = 9;
var GLIDE = 0.12;
var STILL = 20;
var setMoment = (show2, isStill) => {
  show2.t = isStill ? stillAt(show2) : show2.age;
  if (show2.read !== void 0) show2.line = isStill ? 0 : show2.read;
};
var mustGo = (live) => seatOf(live.wanted, 0) === -1 || !isSameSeat(live) || live.wanted === "pause" || live.wanted === "lost";
var isForSession = (mail) => mail.to === void 0;
var helperOf = (live, id) => live.helpers.find((helper) => helper.id === id);
var canSee = (live, room, id) => {
  const at = live.helpers.findIndex((helper) => helper.id === id);
  return at >= 0 && at < room;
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
    const isPlaying = mail.to === void 0 ? post.waiting.some((one) => isForSession(one.mail)) || show2 !== void 0 && isLetter(show2) : isExpecting(live, mail.to) || helperOf(live, mail.to)?.reads !== void 0;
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
  reads2.age += FRAME;
  reads2.t = isStill ? READING_STILL : reads2.age;
  if (reads2.age >= (isStill ? STILL : READS[reads2.how])) delete helper.reads;
});
var flyOn = (live, room) => {
  live.planes = live.planes.filter((plane2) => {
    plane2.t += FRAME;
    const at = helperOf(live, plane2.to)?.place ?? plane2.place ?? 0;
    plane2.place = plane2.place === void 0 ? at : plane2.place + Math.max(-GLIDE, Math.min(GLIDE, at - plane2.place));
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
  const { computer, beat } = live;
  const helper = helperOf(live, to);
  live.post.waiting.shift();
  show2.age = 0;
  live.planes.push({ to, t: 0, flies: fliesFor(helper?.place ?? 0), from: thrownFrom(computer, computer === HOPPER && isFromRight(beat)), isDiving: helper?.awaits === true || (helper?.ducked ?? 0) > 0 });
};
var callOne = (live, room, show2, to) => {
  live.post.waiting.shift();
  Object.assign(show2, { age: 0, t: 0, to, isSeen: canSee(live, room, to), isSent: false, keys: live.beat });
};
var beginShow = (live, room, isStill, isComingUp) => {
  const { waiting: waiting2, turns } = live.post;
  const mail = waiting2[0]?.mail;
  if (mail === void 0) return;
  const isGetting = mail.way === "in";
  const age = isGetting ? COMES - (isComingUp ? 0 : 0.4) : isForSession(mail) ? -1.5 : 0;
  const show2 = { way: "call", isGetting, age, t: age, over: isStill || isComingUp ? 1 : 0 };
  live.show = show2;
  live.stop = FINISH;
  if (mail.to === void 0) {
    show2.way = turns.jelly ? "jelly" : "walk";
    turns.jelly = !turns.jelly;
    setMoment(show2, isStill);
    waiting2.shift();
    return;
  }
  const isPlane = turns.plane && canSee(live, room, mail.to);
  if (isPlane || !turns.plane) turns.plane = !turns.plane;
  if (isPlane) show2.way = "plane";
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
  if (!isLetter(show2) || age > opens(show2)) show2.age += FRAME;
  else if (age < opens(show2)) show2.age = Math.min(opens(show2), age + FRAME);
  else if (read < LEAST_READ || isAtLetter(live, show2)) show2.read = read + FRAME;
  else show2.age += FRAME;
};
var playOn = (live, room, show2, isStill) => {
  if (!isStill && isLetter(show2) && live.post.letter?.isBehind === true && show2.age < changesHands(show2)) show2.away ??= 0;
  if (show2.away === void 0) goOn2(live, show2);
  setMoment(show2, isStill);
  if (isStill) {
    const lasted = show2.age + (show2.read ?? 0) - (show2.isGetting ? COMES : 0);
    if (isLetter(show2)) show2.over = 1;
    if (show2.away !== void 0 || (isLetter(show2) ? lasted >= LEAST_READ && !isAtLetter(live, show2) : lasted >= STILL)) endShow(live);
    return;
  }
  if (show2.away !== void 0) {
    show2.away += 1 / AWAY;
    type(live, show2, 2 * FRAME);
    const isBack2 = show2.away > 0.5;
    if (isBack2 && show2.isOver !== true && !mustGo(live)) bringBack(live);
    show2.isOver = isBack2;
    show2.over = show2.isOver ? 2 - 2 * show2.away : Math.min(1, show2.over + 1 / COVER);
    return show2.away >= 1 ? endShow(live) : void 0;
  }
  const next = live.post.waiting[0]?.mail.to;
  if (show2.way === "plane") {
    if (show2.age >= NEXT.plane && next !== void 0 && canSee(live, room, next)) throwOne(live, show2, next);
    else if (show2.age >= lastsFor(show2)) endShow(live);
    return;
  }
  if (show2.isOver === true) {
    show2.over -= 1 / COVER;
    return show2.over <= 0.01 ? endShow(live) : void 0;
  }
  show2.over = Math.min(1, show2.over + 1 / COVER);
  if (show2.way === "call") {
    type(live, show2, FRAME);
    if (show2.isSent !== true && show2.age >= ARRIVES) {
      show2.isSent = true;
      arrive2(live, room, show2.to, "face");
    }
    if (show2.age >= NEXT.call && next !== void 0) {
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
  const spare = LATE + (isDone ? Math.max(0, LINGER - lingered) : 0);
  if (show2 !== void 0 && show2.isOver !== true) {
    const lasts = isDone && show2.way === "call" && show2.isSeen === true && show2.isSent !== true ? ARRIVES + READS.face : lastsFor(show2) + (show2.way === "plane" ? 0 : COVER * FRAME);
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
  post.waiting = post.waiting.filter((one) => {
    one.age += FRAME;
    if (isForSession(one.mail) && post.letter?.isBehind === true) return false;
    if (one.age <= STALE && (willSit || one.mail.way === "in")) return true;
    arrive2(live, room, one.mail.to, "nod");
    return false;
  });
  if (isStill && isGoing && live.show !== void 0) endShow(live);
  if (isStill) live.planes = [];
  readOn(live, isStill);
  flyOn(live, room);
  if (live.show !== void 0) playOn(live, room, live.show, isStill);
  else if (post.waiting.length === 0) delete live.stop;
  else if (live.swap === DUCK && seatOf(live.scene, 0) !== -1 && post.waiting[0]?.mail.way === "in") beginShow(live, room, isStill, true);
  else if (live.swap !== void 0 || live.finishing !== void 0 || isGoing || seatOf(live.scene, 0) === -1 || live.off !== void 0 || isLookingUp(live)) delete live.stop;
  else {
    if (live.stop === void 0) {
      live.stop = 0;
      moveHands(live, false);
    }
    if (isStill || live.stop >= FINISH || isFinished(live)) beginShow(live, room, isStill, false);
  }
  live.isMinding = live.wanted === "done" && (live.planes.length > 0 || live.helpers.some(({ reads: reads2 }) => reads2 !== void 0));
};

// stand.ts
var STANDS = ["left", "centre", "right"];
var ARMS = [20, 52];
var MIDDLE = 36;
var NEXT2 = { stands: 64, sleeps: 88, sits: WIDTH + 6 };
var FROM = 17;
var GAP = 52;
var EDGE = 4;
var FREE = 10;
var BESIDE = 3;
var FURTHEST = 72;
var TALL2 = 27;
var LEFTMOST = 3;
var inARow = (room) => ({ stand: "right", left: 0, wide: WIDTH + room * HELPER_WIDTH, base: room * HELPER_WIDTH, aside: 0, shift: 0, lefts: Array.from({ length: room }, (_, i) => -(i + 1) * HELPER_WIDTH), rights: [], room });
var clash = (from, to, spots) => spots.find(([a, b]) => a < to && b > from);
var places = (from, way, end, most, spots) => {
  const found = [];
  let at = from;
  while (found.length < most) {
    const x = way === 1 ? at : at - HELPER_WIDTH;
    if (way === 1 ? x + HELPER_WIDTH > end : x < end) break;
    const spot = clash(x, x + HELPER_WIDTH, spots);
    if (spot === void 0) found.push(x);
    at = spot === void 0 ? at + way * HELPER_WIDTH : way === 1 ? spot[1] : spot[0];
  }
  return found;
};
var planFor = ({ stand: stand2, width, unit, normal, isAtDesk, spots = [], greeting = null }) => {
  const [gap2, edge2] = [GAP * normal / unit, EDGE * normal / unit];
  const wide = width / unit;
  const last = wide - WIDTH - (isAtDesk ? edge2 : -(WIDTH - ARMS[1]) + edge2);
  const [mine, sits] = { left: [gap2 - ARMS[0], wide - WIDTH - edge2], centre: [wide / 2 - MIDDLE, wide - WIDTH - edge2], right: [wide - gap2 - ARMS[1], wide - WIDTH - Math.max(gap2 - (WIDTH - ARMS[1]), edge2)] }[stand2];
  const own = stand2 === "right" ? isAtDesk ? sits : mine : Math.max(-ARMS[0] + edge2, Math.min(mine, last));
  let at = own;
  if (stand2 !== "right" && greeting && greeting[2] < TALL2 * unit && greeting[0] / unit - BESIDE < own + ARMS[1] && greeting[1] / unit + BESIDE > own + ARMS[0]) at = stand2 === "left" ? Math.max(-ARMS[0] + edge2, greeting[0] / unit - BESIDE - ARMS[1]) : Math.min(wide - edge2 - (isAtDesk ? WIDTH : ARMS[1]), greeting[1] / unit + BESIDE - ARMS[0]);
  const near2 = spots.map(([a, b]) => [a / unit - at - BESIDE, b / unit - at + BESIDE]);
  let aside = 0;
  if (stand2 !== "right") {
    for (let spot = clash(FROM, WIDTH, near2); spot !== void 0; spot = clash(FROM + aside, WIDTH + aside, near2)) aside = Math.ceil(spot[1] - FROM);
    if (at !== own || at + aside + WIDTH + edge2 > wide || (stand2 === "left" ? at + aside + MIDDLE > wide / 2 : aside > FURTHEST)) aside = 0;
  }
  const [toLeft, toRight] = [(stand2 === "right" ? sits - FREE : at - FREE) * -1, wide - at - FREE];
  const lefts = stand2 === "left" ? [] : places(0, -1, toLeft, MOST_HELPERS, near2);
  const rights = stand2 === "right" ? [] : places(aside + NEXT2.sits, 1, toRight, MOST_HELPERS, near2);
  if (stand2 === "centre") {
    rights.length = Math.min(rights.length, Math.max(MOST_HELPERS - LEFTMOST, MOST_HELPERS - lefts.length));
    lefts.length = Math.min(lefts.length, MOST_HELPERS - rights.length);
  }
  const base = Math.max(0, -Math.min(0, ...lefts));
  return { stand: stand2, left: (at - base) * unit, wide: base + Math.max(aside + WIDTH, ...rights.map((x) => x + HELPER_WIDTH)), base, aside, shift: at - own, lefts, rights, room: lefts.length + rights.length };
};
var closer = (isAtDesk, isAsleep) => NEXT2.sits - (isAtDesk ? NEXT2.sits : isAsleep ? NEXT2.sleeps : NEXT2.stands);
var isStand = (stand2) => STANDS.includes(stand2);

// ../busy-clawd/hooks/crews.ts
var CREWS = {
  gentlemen: {
    name: "Gentlemen",
    him: { hat: "top", clothes: "suit", accessory: "monocleGlass" },
    minis: [
      { hat: "bowler", clothes: "suit", accessory: "moustache" },
      { hat: "top", clothes: "waistcoat" },
      { hat: "bowler", clothes: "tuxedo", accessory: "monoclePlain" },
      { hat: "straw", clothes: "waistcoat", accessory: "moustache" },
      { hat: "top", clothes: "tuxedo" }
    ]
  },
  pirates: {
    name: "Pirates",
    him: { hat: "pirate", clothes: "breton", accessory: "patch" },
    minis: [
      { hat: "sailor", clothes: "breton" },
      { hat: "headscarf", clothes: "breton", accessory: "patch" },
      { hat: "sailor", clothes: "breton", accessory: "bandana" },
      { hat: "headscarf", clothes: "dungarees", accessory: "bird" },
      { hat: "sailor", clothes: "breton", accessory: "moustache" }
    ]
  },
  hospital: {
    name: "Dr Clawd",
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
    name: "Kitchen",
    him: { hat: "chef", clothes: "chef", accessory: "moustache" },
    minis: [
      { hat: "chef", clothes: "apron" },
      { hat: "egg", clothes: "chef" },
      { hat: "chef", clothes: "chef", accessory: "bandana" },
      { clothes: "tuxedo", accessory: "moustache" },
      { hat: "mushroom", clothes: "apron" }
    ]
  },
  site: {
    name: "Building site",
    him: { hat: "hard", clothes: "hivis", accessory: "pencil" },
    minis: [
      { hat: "hard", clothes: "dungarees" },
      { hat: "cone", clothes: "hivis" },
      { hat: "hard", clothes: "hivis", accessory: "shades" },
      { hat: "cap", clothes: "dungarees" },
      { hat: "hard", clothes: "dungarees", accessory: "moustache" }
    ]
  },
  court: {
    name: "Royal court",
    him: { hat: "crown", clothes: "robe", accessory: "monocleChain" },
    minis: [
      { hat: "jester", accessory: "bell" },
      { hat: "bow", clothes: "robe" },
      { clothes: "tuxedo", accessory: "monoclePlain" },
      { hat: "crown", accessory: "medal" },
      { hat: "beret", clothes: "waistcoat" }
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
  }
};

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
var CREWS2 = { ...CREWS, ...MORE };

// brain.ts
var LEAST2 = 3800;
var TASK_HELPERS = 3;
var APART3 = 450;
var HICCUP = 1500;
var CUTS_IN = 2500;
var DRESSED_FOR = 9e4;
var READY_FOR_BED = 12e4;
var PYJAMAS = { ...NOBODY, him: { clothes: "pyjamas" } };
var isWork = (kind) => kind !== "think" && kind !== "reply" && kind !== "wait" && kind !== "compact";
var Brain = class {
  act = "idle";
  task = null;
  computer = Math.floor(Math.random() * COMPUTERS);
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
  lastAll = 0;
  topic = null;
  topicUntil = 0;
  news = { turn: false, n: 0, act: null, wrote: false, steps: [], all: 0, trouble: null, topic: null };
  hear(news) {
    this.news = news;
  }
  /** Works out what he does now. Called a few times a second, since some of it only takes time to pass. */
  now(at, isOnline, wishes, isLate = false) {
    const { news } = this;
    if (news.turn && (!this.isInTurn || news.n !== this.turn)) this.start(at);
    else if (!news.turn && this.isInTurn) this.end(at, isOnline);
    if (isOnline) delete this.offlineSince;
    else this.offlineSince ??= at;
    if (this.isInTurn) {
      const isStuck = news.trouble === "offline" || this.offlineSince !== void 0 && at - this.offlineSince > HICCUP;
      this.act = isStuck ? "stuck" : this.actFor(news);
      if (isScreenAct(this.act)) {
        this.isAtDesk = true;
        if (this.act !== "team" && this.act !== "stuck") this.task = this.act;
      }
      if (news.topic !== null) this.topic = news.topic;
      this.topicUntil = at + DRESSED_FOR;
    } else if (news.trouble === "limit") this.act = "spent";
    else if (this.act === "spent") this.act = "idle";
    this.count(at, wishes);
    const isPicked = wishes.topicsOver !== true && !isSameEveryone(wishes.outfit, NOBODY);
    const isSleepy = isLate && wishes.topics && !this.isInTurn && this.act === "idle" && at - Math.max(this.endedAt, this.since ??= at) > READY_FOR_BED;
    const isBare = isSameEveryone(wishes.outfit, NOBODY);
    const crew = !isPicked && wishes.topics && this.topic !== null && at < this.topicUntil ? CREWS2[this.topic] : void 0;
    return {
      doing: {
        act: this.act,
        task: this.task,
        computer: this.computer,
        helpers: this.minis.filter(({ until }) => until === void 0 || at < until).map(({ id }) => id),
        born: this.born,
        ...this.cut.length > 0 && { cut: this.cut },
        ...this.hasTidied && { isCompacted: this.news.trouble === null }
      },
      everyone: crew === void 0 ? isSleepy && isBare ? PYJAMAS : wishes.outfit : { him: crew.him, minis: crew.minis },
      // Claude can't go on until you have answered, so he comes out to you.
      isAsking: this.isInTurn && this.act === "idle" && news.act === "wait"
    };
  }
  /** Another conversation has come up in the window. */
  startOver() {
    if (!this.isInTurn && this.act !== "spent") this.act = "idle";
    this.topicUntil = 0;
  }
  actFor({ act, steps, all: all2 }) {
    if (act === "wait") return "idle";
    if (act === "compact") this.hasTidied = true;
    if (act === "research" || act === "tasks") return "team";
    if (act === null || act === "think") return steps.some(({ kind, on }) => kind === "research" && on) ? "team" : this.isAtDesk || all2 > 0 && steps.some(({ kind }) => isWork(kind)) ? "think" : "ponder";
    return act;
  }
  start(at) {
    const isSameJob = this.isAtDesk && this.wasCutShort && at - this.endedAt < CUTS_IN;
    if (!isSameJob) {
      this.isAtDesk = false;
      this.computer = (this.computer + 1 + Math.floor(Math.random() * (COMPUTERS - 1))) % COMPUTERS;
    }
    this.isInTurn = true;
    this.turn = this.news.n;
    this.next = this.shown = this.past = 0;
    this.topic = null;
    this.hasTidied = false;
    this.minis.forEach((mini) => mini.until ??= at);
  }
  end(at, isOnline) {
    const { trouble, status } = this.news;
    const wrote = this.news.wrote || status === true && this.lastAll > 0;
    const hasFailed = trouble === "error" || trouble === "offline" || !isOnline && this.act === "stuck";
    this.wasCutShort = hasFailed || trouble === "stopped" || !wrote;
    this.act = trouble === "limit" ? "spent" : hasFailed ? this.isAtDesk ? "lost" : "idle" : this.wasCutShort ? this.isAtDesk ? "pause" : "idle" : "done";
    this.isInTurn = false;
    this.endedAt = at;
    const how = hasFailed ? "failed" : this.wasCutShort ? "stopped" : void 0;
    this.minis.filter(({ until }) => until === void 0 || until > at).forEach((mini, i) => {
      mini.until = at + (how === void 0 ? i * 120 : 0);
      if (how !== void 0) this.cut.push({ id: mini.id, how });
    });
    this.cut = this.cut.slice(-24);
  }
  join(step2, at) {
    this.minis.push({ id: this.born++, step: step2, since: at });
  }
  /** Who is there to help: one for each step once there is more than one, and a full team while Claude does research. */
  count(at, { minis: isWanted, company }) {
    this.minis = this.minis.filter(({ until }) => until === void 0 || at < until + 4e3);
    const here = () => this.minis.filter(({ until }) => until === void 0);
    if (!isWanted) return here().forEach((mini) => mini.until = at);
    if (!this.isInTurn) {
      const isIdle = this.act === "idle" || this.act === "done";
      if (company && isIdle && at - this.endedAt > 5e3) while (here().length < MOST_HELPERS) this.join(-1, at);
      else if (!company || !isIdle) here().filter(({ step: step2 }) => step2 === -1).forEach((mini) => mini.until = at);
      return;
    }
    const { steps, all: all2, act, fails = 0, past = 0 } = this.news;
    this.lastAll = all2;
    const first = all2 - steps.length;
    const work = steps.map((step2, i) => ({ ...step2, at: first + i })).filter(({ kind }) => isWork(kind));
    const isTasks = act === "tasks";
    const isResearch = isTasks || work.some(({ kind, on }) => kind === "research" && on) || act === "research";
    const isWriting = act === "reply" || act === "code";
    here().filter(({ step: step2 }) => step2 === -1).forEach((mini, i) => {
      mini.step = isResearch ? -2 : work[i]?.at ?? -3;
    });
    if (isResearch) {
      while (here().length < (isTasks ? TASK_HELPERS : MOST_HELPERS)) this.join(-2, at);
      const fresh = work.filter((step2) => step2.at >= this.next && step2.kind !== "research").length;
      this.next = Math.max(this.next, all2);
      here().filter(({ since }) => at - since > LEAST2).slice(0, Math.min(fresh, 2)).forEach((mini, i) => mini.until = at + i * APART3);
    } else if (work.length > 1) {
      const waiting2 = work.filter((step2) => step2.at >= this.next);
      for (const step2 of waiting2) {
        if (isWriting) break;
        if (here().length >= MOST_HELPERS) {
          const oldest = here().find(({ since }) => at - since >= LEAST2);
          if (oldest !== void 0) oldest.until = at;
          break;
        }
        this.join(step2.at, at);
        this.next = step2.at + 1;
      }
    }
    if (past !== this.past) [this.past, this.shown] = [past, 0];
    if (fails > this.shown) {
      here().slice(0, fails - this.shown).forEach((mini, i) => {
        mini.until = at + i * APART3;
        this.cut.push({ id: mini.id, how: "failed" });
      });
      this.cut = this.cut.slice(-24);
      this.shown = fails;
    }
    if (isWriting && !isResearch) this.next = Math.max(this.next, all2);
    let leaving = 0;
    for (const mini of here()) {
      if (isResearch && mini.step === -2) continue;
      const step2 = work.find((one) => one.at === mini.step);
      const isOver = isWriting || step2 === void 0 || !step2.on;
      if (isOver && at - mini.since >= LEAST2) mini.until = at + APART3 * leaving++;
    }
  }
};

// figures.ts
var RACKS = WARDROBE;
var SLOTS2 = ["hat", "clothes", "accessory"];
var partsOf = (look) => SLOTS2.flatMap((slot) => {
  const id = look[slot] ?? "";
  const thing2 = Object.hasOwn(RACKS[slot], id) ? RACKS[slot][id] : void 0;
  return thing2 === void 0 ? [] : [{ slot, id, name: thing2.name }];
});
var namesOf = (look) => partsOf(look).map(({ name }) => name);
var idOf = (look) => SLOTS2.map((slot) => look[slot] ?? "").join(".");
var idOfAll = ({ him: him3, minis }) => [him3, ...minis].map(idOf).join("/");
var NOTHING2 = idOf({});
var lookOf = ({ him: him3, minis }, who) => who === 0 ? him3 : minis[who - 1] ?? {};
var SEATS = [0, 1, 2, 3, 4, 5];
var titleOf = (who) => who === 0 ? "Clawd" : `Mini ${who}`;
var withLook = ({ him: him3, minis }, who, look) => {
  const [a, b, c, d, e] = minis.map((one, i) => i === who - 1 ? look : one);
  return { him: who === 0 ? look : him3, minis: [a ?? {}, b ?? {}, c ?? {}, d ?? {}, e ?? {}] };
};
var withThis = (look, slot, id) => {
  const { [slot]: before, ...rest } = look;
  return before === id ? rest : { ...rest, [slot]: id };
};
var standing = (look, { isGlad = false, gaze = 0 } = {}) => {
  Object.assign(paint, { parts: [], origin: LEFT, drop: 0, isBlinking: false, window: void 0, into: 1, lean: 0, shrug: 0, turned: 0 });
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
var himIn = (look, face) => figureOf(standing(look, face));
var miniIn = (look, who, { isGlad = false, gaze = 0 } = {}) => {
  Object.assign(paint, { parts: [], origin: 0, drop: 0, isBlinking: false, window: void 0, into: 1, lean: 0, shrug: 0, turned: 0 });
  const has = worn(look);
  [2, 4, 9, 11].forEach((x) => r(x, 45, 1, 3, CLAY));
  [0, 12].forEach((x) => {
    r(x, 41, 2, 2, CLAY);
    has?.arm(x, 41, x > 0);
  });
  r(1, 37, 12, 9, CLAY);
  if (has === void 0) ownHat(1, 37, pick([GOLD, GREEN, BLUE, RED, "#ee8fb4"], who - 1));
  else has.body(1, 37, 46);
  has?.face(4, 39);
  [4, 11].forEach((x) => {
    const at = x + Math.sign(gaze) * (Math.abs(gaze) > 1 ? 1 : 0);
    if (!isGlad) return r(at, 39, 1, 2, INK);
    r(at - 1, 40, 1, 1, INK);
    r(at, 39, 1, 1, INK);
    r(at + 1, 40, 1, 1, INK);
  });
  return figureOf(paint.parts, 7);
};
var pictureOf = (parts, [x, y, w, h], size) => ({
  parts: parts.map(([left, top, wide, high, color]) => [(left - x) * size, (top - y) * size, wide * size, high * size, color]),
  width: Math.round(w * size),
  height: Math.round(h * size)
});
var HEAD = [-18, -31, 36, 24];
var REST = [-18, -21, 36, 21];
var ALL = [-18, -31.5, 36, 31.5];
var WIDE = [-22, -31.5, 44, 31.5];
var FURTHER = 4 / 3;
var alone = (who, look, size, [x, top, w, down] = who === 0 ? WIDE : ALL, face) => {
  const { parts, wide, high } = who === 0 ? himIn(look, face) : miniIn(look, who, face);
  const [scale, more] = who === 0 ? [1, 0] : [2, 2];
  const [y, h] = [top - more, down + more];
  const by = (wide * scale > w / 2 || high * scale > -y ? FURTHER : 1) / scale;
  return pictureOf(parts, [x * by, y * by, w * by, h * by], size / by);
};
var ROOM = 17;
var PHOTO = [-44, -31.5, 88, 47.5];
var photoOf = ({ him: him3, minis }, size) => pictureOf([...himIn(him3).parts, ...minis.flatMap((look, i) => miniIn(look, i + 1).parts.map(([x, y, w, h, color]) => [x + (i - 2) * ROOM, y + 16, w, h, color]))], PHOTO, size);
var TABS = [
  ["favourites", "Favourites"],
  ["crews", "Teams"],
  ["sets", "Sets"],
  ["hat", "Hats"],
  ["clothes", "Clothes"],
  ["accessory", "Accessories"]
];
var PARTS = [
  ["everyone", "Everyone"],
  ["him", "Clawd"],
  ["minis", "The minis"]
];
var isDressed = ({ him: him3, minis }) => [him3, ...minis].some((one) => idOf(one) !== NOTHING2);
var nameOf = (everyone) => Object.values(CREWS2).find((crew) => idOfAll(crew) === idOfAll(everyone))?.name ?? (namesOf(everyone.him).slice(0, 2).join(", ") || "Just the minis");
var setsFor = (who) => {
  const seen = /* @__PURE__ */ new Set();
  return Object.entries(CREWS2).flatMap(([id, { name, him: him3, minis }]) => {
    const looks = (who === 0 ? [him3] : minis).filter((look) => !seen.has(idOf(look)) && seen.add(idOf(look)));
    return looks.map((look, i) => ({ key: `set-${id}-${i}`, name: looks.length > 1 ? `${name} ${i + 1}` : name, look }));
  });
};
var crewCard = (key, name, crew, now, part) => ({
  key,
  name,
  isOn: idOfAll(crew) === idOfAll(now),
  wornBy: idOfAll(crew) === idOfAll(now) ? "everyone" : isDressed({ ...NOBODY, him: crew.him }) && idOf(crew.him) === idOf(now.him) ? "him" : isDressed({ ...NOBODY, minis: crew.minis }) && crew.minis.every((look, i) => idOf(look) === idOf(now.minis[i] ?? {})) ? "minis" : void 0,
  picture: () => photoOf(crew, 2),
  wear: (before) => ({ him: part === "minis" ? before.him : crew.him, minis: part === "him" ? before.minis : crew.minis })
});
var CARD_SIZE = 3;
var cardsOf = (now, favourites, { tab, who, part }) => {
  if (tab === "favourites") return favourites.map((one) => crewCard(`saved-${idOfAll(one)}`, nameOf(one), one, now, part));
  if (tab === "crews") return Object.entries(CREWS2).map(([id, crew]) => crewCard(`crew-${id}`, crew.name, crew, now, part));
  const look = lookOf(now, who);
  if (tab === "sets")
    return setsFor(who).map(({ key, name, look: set }) => ({ key, name, isOn: idOf(set) === idOf(look), picture: () => alone(who, set, CARD_SIZE, ALL), wear: (before) => withLook(before, who, set) }));
  return Object.entries(RACKS[tab]).map(([id, { name }]) => ({
    key: `${tab}-${id}`,
    name,
    isOn: look[tab] === id,
    picture: () => alone(who, { [tab]: id }, CARD_SIZE, tab === "hat" ? HEAD : REST),
    wear: (before) => withLook(before, who, withThis(lookOf(before, who), tab, id))
  }));
};
var surprise = () => {
  const any = (slot, chance) => {
    const ids = Object.keys(RACKS[slot]);
    return Math.random() < chance ? { [slot]: ids[Math.floor(Math.random() * ids.length)] } : {};
  };
  const look = () => ({ ...any("hat", 0.9), ...any("clothes", 0.9), ...any("accessory", 0.45) });
  return { him: look(), minis: [look(), look(), look(), look(), look()] };
};

// engine.ts
var WALK2 = 21;
var HOP = { lasts: 11, high: 5, far: 34 };
var [DUCK2, RISE2, TALL3] = [8, 13, 30];
var stroll2 = (p) => (1 - Math.cos(p * Math.PI)) / 2;
var WAVES = 130;
var LOOKS_UP2 = 24;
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
  /** How far the minis are ducked behind the message box, in frames, whether they are going down, and he with them. */
  ducked = { by: 0, isDown: false, isHimToo: false };
  /** `plan` is where everyone stands, or for how many minis there is room to his left. */
  constructor(doing, everyone, plan, arrives) {
    this.plan = typeof plan === "number" ? inARow(plan) : plan;
    this.aside = this.plan.aside;
    this.live = begin(doing, everyone, arrives);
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
    this.live.wants = everyone;
    if (isAsking2 !== this.isAsking) this.asked = 0;
    this.isAsking = isAsking2;
    hear(this.live, doing);
  }
  /** Waves at you now and then, the way he does when he is clicked, and does nothing else meanwhile. */
  ask() {
    const { live } = this;
    if (live.scene !== "idle" || live.swap !== void 0 || live.arriving !== void 0) return;
    live.untilIdle = Math.max(live.untilIdle, 100);
    if (this.asked++ % WAVES !== LOOKS_UP2) return;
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
    return !this.isAtDesk && live.swap === void 0 && live.arriving === void 0 && !["done", "compact", "spent", "sleep"].includes(live.scene);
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
        const rights = taken.filter((one) => one.isRight).length;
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
  get isDucking() {
    const { by, isDown } = this.ducked;
    return isDown ? by < DUCK2 : by > 0;
  }
  /** One frame of all of that. Answers whether anything moved. */
  go(isStill) {
    const { way, trip, ducked, isDucking } = this;
    if (isDucking) ducked.by = Math.max(0, Math.min(DUCK2, ducked.by + (ducked.isDown ? 1 : -DUCK2 / RISE2)));
    if (trip !== void 0 && ++trip.t >= trip.lasts) this.trip = void 0;
    if (way !== void 0) {
      way.t += 1;
      const isThere = isStill || way.t >= way.lasts;
      this.aside = isThere ? way.to : Math.round((way.from + (way.to - way.from) * stroll2(way.t / way.lasts)) * 2) / 2;
      if (isThere) this.way = void 0;
    }
    const isWalking = [...this.seats.values()].some(({ walked }) => walked < WALK2);
    this.seat(isStill);
    return isDucking || trip !== void 0 || way !== void 0 || isWalking || [...this.seats.values()].some(({ walked }) => walked < WALK2);
  }
  get isOnTheMove() {
    return this.way !== void 0 || [...this.seats.values()].some(({ walked }) => walked < WALK2);
  }
  /** How high he is off his feet, on his way somewhere. */
  get height() {
    const { way, trip } = this;
    const { t, lasts, hops: hops2 } = trip ?? way ?? { t: 0, lasts: 1, hops: 0 };
    return Math.round(Math.abs(Math.sin(t / lasts * hops2 * Math.PI)) * (trip === void 0 ? HOP.high : HOP.high + 2) * 2) / 2;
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
    const { live, plan, trip } = this;
    if (trip !== void 0) return trip.to;
    if (plan.rights.length === 0) return 0;
    const called = live.helpers.find((helper) => helper.cut !== void 0 && helper.leaving !== void 0 && helper.isHidden !== true);
    if (called !== void 0) return this.seats.get(called.id)?.isRight === true ? 1 : 0;
    if (live.scene !== "team") return 0;
    return plan.lefts.length === 0 || Math.floor(live.since / 70) % 2 === 1 ? 1 : 0;
  }
  /** The picture, in the original's own places. */
  draw(isStill) {
    const { live, room, ducked } = this;
    const shown = isStill && live.shown !== void 0 ? { act: live.shown.act, t: 18 } : live.shown;
    const all2 = isStill ? live.helpers.map((helper) => ({ ...helper, age: 60, isBlinking: false, ...helper.leaving !== void 0 && { leaving: helper.cut === void 0 ? JUMP : 3 } })) : typing(live);
    const down = (ducked.by / DUCK2) ** 2;
    const helpers = all2.map((helper) => {
      const walked = this.seats.get(helper.id)?.walked ?? WALK2;
      return { ...helper, place: this.placeOf(helper), stride: walked < WALK2 && !isStill ? 1 + Math.floor(walked / 3) % 2 : 0, ...down > 0 && { drop: Math.max(helper.drop ?? 0, down * TALL3) } };
    });
    greet(live, isStill);
    const glance = this.glance();
    if (glance !== 0) this.lookOver(glance);
    const between2 = isStill ? stillOf(live) : betweenOf(live);
    const drop = (ducked.isHimToo && down > 0 ? Math.max(dropOf(live), down * HEIGHT) : dropOf(live)) - this.height;
    const parts = frame(live.scene, isStill ? 18 : timeOf(live), live.computer, shown, { helpers, room }, drop, isStill ? void 0 : idleOf(live), !isStill && live.lids.shut > 0, between2);
    if (glance !== 0) delete clicked.him;
    return parts;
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
  /** One thirtieth of a second. Answers whether there is anything new to paint. */
  step(isWatched, isStill) {
    const { live, room } = this;
    this.frames = (this.frames + 1) % FRAMES_PER_TICK;
    if (this.isAsking && !isStill) this.ask();
    if (this.frames === 0) tick(live, isWatched && !isStill);
    deliver(live, room, isStill);
    move(live, room, isStill);
    step(live, isStill);
    const isGoing = this.go(isStill);
    if (this.frames !== 0 && !isGoing && !isMoving(live) && !isGreeting(live)) return false;
    return this.redraw(isStill);
  }
  /** A click at this place in his picture, in his own pixels. */
  press(x, y, button, isStill, open) {
    const { live, room, shift } = this;
    const isOn = ([left, top, w, h]) => x >= left && x < left + w && y >= top && y < top + h;
    if (!this.parts.some(isOn)) return;
    const his = room * HELPER_WIDTH;
    const at = x - shift;
    const from = (mini2) => his - (this.placeOf(mini2) + 1) * HELPER_WIDTH;
    const mini = live.helpers.find((one) => one.isHidden !== true && this.seats.has(one.id) && at >= from(one) && at < from(one) + HELPER_WIDTH);
    const told = mini === void 0 ? at : his - (mini.place + 0.5) * HELPER_WIDTH;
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
  FRAME_MS,
  HEIGHT,
  HELPER_WIDTH,
  MOST_HELPERS,
  NOBODY,
  PARTS,
  RACKS,
  SEATS,
  STANDS,
  TABS,
  WIDTH,
  alone,
  cardsOf,
  everyoneFrom,
  favouritesFrom,
  idOfAll,
  isDressed,
  isSameEveryone,
  isStand,
  lookOf,
  nameOf,
  namesOf,
  nextArrival,
  photoOf,
  planFor,
  surprise,
  titleOf,
  withLook
};
