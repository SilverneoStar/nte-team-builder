// Light or dark colours for the export cards. The cards are drawn in dark
// colours; for the light version, cardContext() returns a canvas context that
// swaps each colour as it's set: dark panels become cream, light text becomes
// ink, and accents become the site's own light-theme ones, or are deepened so
// they stay readable. Art, icon discs
// and QR codes are drawn inside keepColors(), which leaves their colours alone.

/** The two versions, for the export dialog. */
export const CARD_THEMES = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
];

const cache = new Map();
const parse = (s) => {
  let m = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (m) {
    let h = m[1];
    if (h.length < 6) h = [...h].map((x) => x + x).join('');
    const n = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2), 16));
    return [n[0], n[1], n[2], h.length === 8 ? n[3] / 255 : 1];
  }
  m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)$/i.exec(s);
  return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null;
};
const toHsl = (r, g, b) => {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const h = max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
};
const lerp = (a, b, t) => a + (b - a) * t;
// The site's light --surface and --fg.
const PAPER = [253, 248, 238];
const INK = [21, 26, 40];

// Card colours with a counterpart in the site's light theme (styles.css), so the
// light cards and the site match: cream ground, teal, orange, deep blue stat names.
const GROUND = '#f4ead8';
const ORANGE = '#c2440e'; // --accent, deep enough for small text on cream
const NUM = '#a34a00'; // --hl-num
const KEY = '#2a3bbd'; // --hl-key
const EXACT = {
  '#121318': GROUND,
  '#121624': GROUND,
  '#0d0c0f': GROUND,
  '#0e1018': GROUND,
  '#26272e': '#f0e5d1',
  'rgba(29, 30, 36, 0.94)': 'rgba(253, 248, 238, 0.94)',
  'rgba(22, 26, 37, 0.9)': 'rgba(253, 248, 238, 0.92)',
  '#1b1c22': '#f7efe0',
  '#1f2432': '#f0e5d1',
  '#2b3242': '#c9b896',
  '#3b3120': '#f3e3c4',
  '#2a3150': '#dde1fa',
  '#ff5f9e': '#e8622a',
  '#ff8dbb': ORANGE,
  '#34353e': '#c9b896',
  '#e8488c': ORANGE,
  '#ff8fbe': ORANGE,
  '#ff7eb6': ORANGE,
  '#ff9cc6': ORANGE,
  '#ffc061': NUM,
  '#f2c14e': NUM,
  '#f8c27a': NUM,
  '#b9c3ff': KEY,
  '#8e9cff': KEY,
  '#7fd6a4': '#1d8a5b',
  '#4fc58f': '#1d8a5b',
  // Elements, as text and outlines.
  '#dfe4ee': '#5f6a85',
  '#e6eaf2': '#5f6a85',
  '#3fd3ad': '#0f8068',
  '#f0576b': '#c33246',
  '#ad93f7': '#6f4fd4',
  '#4fbcf3': '#1678b3',
  '#f3d03e': '#8f7000',
};
// How far a grey goes from paper to ink: dark surfaces stay close to paper, and
// anything meant as text is dark enough to read.
const CURVE = [
  [0.07, 0],
  [0.17, 0.09],
  [0.24, 0.17],
  [0.32, 0.3],
  [0.45, 0.68],
  [0.7, 0.8],
  [0.9, 1],
  [1, 1],
];
const inkFor = (l) => {
  if (l <= CURVE[0][0]) return 0;
  const i = CURVE.findIndex(([x]) => l <= x);
  const [[x0, y0], [x1, y1]] = [CURVE[i - 1], CURVE[i]];
  return lerp(y0, y1, (l - x0) / (x1 - x0));
};

/** A dark-card colour as its light-card counterpart. */
export function lightColor(value) {
  if (typeof value !== 'string') return value;
  if (cache.has(value)) return cache.get(value);
  const c = parse(value.trim());
  let out = value;
  const exact = EXACT[value.trim().toLowerCase()];
  if (exact) out = exact;
  // Pink tints (pill backgrounds, soft lines) become orange ones.
  else if (c && c[3] < 1 && c[0] === 232 && c[1] === 72 && c[2] === 140) out = `rgba(232, 98, 42, ${c[3]})`;
  else if (c) {
    const [r, g, b, a] = c;
    const [h, s, l] = toHsl(r, g, b);
    if (Math.max(r, g, b) - Math.min(r, g, b) < 40) {
      // Greys: turned over, from paper (dark panels) to ink (light text).
      const t = inkFor(l);
      const [x, y, z] = PAPER.map((p, i) => Math.round(lerp(p, INK[i], t)));
      out = `rgba(${x}, ${y}, ${z}, ${a})`;
    } else if (h > 30 && h < 52 && l > 0.42) {
      // Golds: the site's burnt orange, never olive.
      out = `rgba(163, 74, 0, ${a})`;
    } else {
      // Accents: bright ones get deeper, dark tints get pale.
      // Oranges and yellows need to go further than the rest to read on cream.
      const gold = h > 20 && h < 75 ? 0.8 : 1;
      const L = l > 0.42 ? lerp(0.42, 0.33, (l - 0.42) / 0.58) : l < 0.3 ? 0.88 : l;
      out = `hsla(${h.toFixed(1)}, ${Math.round(Math.min(s, 0.85) * 100)}%, ${Math.round((L < 0.5 ? L * gold : L) * 100)}%, ${a})`;
    }
  }
  cache.set(value, out);
  return out;
}

/** The canvas context for a card in the chosen colours. */
export function cardContext(canvas, theme = 'dark') {
  const ctx = canvas.getContext('2d');
  if (theme !== 'light') return ctx;
  ctx.cardTheme = 'light';
  ctx.keep = 0;
  const map = (v) => (ctx.keep ? v : lightColor(v));
  for (const prop of ['fillStyle', 'strokeStyle']) {
    const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, prop);
    // Gradients come wrapped (below), so they're unwrapped when used.
    Object.defineProperty(ctx, prop, { get: () => d.get.call(ctx), set: (v) => d.set.call(ctx, v?.raw ?? map(v)) });
  }
  // Shadows stay dark but soften on the pale background.
  const sh = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowColor');
  Object.defineProperty(ctx, 'shadowColor', {
    get: () => sh.get.call(ctx),
    set: (v) => {
      const c = !ctx.keep && typeof v === 'string' ? parse(v) : null;
      sh.set.call(ctx, c ? `rgba(90, 70, 40, ${c[3] * 0.4})` : v);
    },
  });
  for (const make of ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) {
    const base = CanvasRenderingContext2D.prototype[make];
    if (!base) continue;
    ctx[make] = (...args) => {
      const g = base.apply(ctx, args);
      const kept = ctx.keep;
      return new Proxy(g, {
        get: (t, k) =>
          k === 'raw' ? t : k === 'addColorStop' ? (o, v) => t.addColorStop(o, kept ? v : lightColor(v)) : t[k],
      });
    };
  }
  return ctx;
}

/** Draw something (art, an icon disc, a QR code) with its colours as they are. */
export function keepColors(ctx, draw) {
  if (ctx.cardTheme !== 'light') return draw();
  ctx.keep += 1;
  try {
    return draw();
  } finally {
    ctx.keep -= 1;
  }
}

/** A drawing function (ctx first) that always keeps its own colours. */
export const kept =
  (draw) =>
  (ctx, ...args) =>
    keepColors(ctx, () => draw(ctx, ...args));
