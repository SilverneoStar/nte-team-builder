// How each number in an Arc's passive grows with Mixing (T1 to T5), in the order the numbers
// appear in data/arcPassives.js. [T1, T5] goes up in even steps; five numbers are listed when
// the steps aren't even. All of it checked against the community sheet's Arcs tab, which gives
// every tier (Dec 27, 2026); first gathered from GameWith, Icy Veins, TopUpLive and
// AllThings.how. See SOURCES.md.
export const ARC_MIX = {
  'blow-up-the-crowd': [[10, 14], [2, 3.2], [12, 20], [2, 3.2]],
  'blushing-mirage': [[20, 32], [32, 51.2], [12, 19.2]],
  'camellia-society': [[12, 20], [24, 40], [18, 30]],
  'contemplative-cat': [[2.5, 4.5]],
  'crime-and-punishment': [[72, 144], [20, 40], [16, 32], [32, 64]],
  'day-off': [[30, 50], [6, 10]],
  'dotted-horizon': [[28, 40], [28, 56], [2, 4]],
  'e8-q': [[10, 20], [16, 32], [16, 32], [48, 96]],
  'echoes-on-hold': [[15, 30], [12, 20], [10, 20], [8, 20]],
  'eternal-waltz': [[20, 32], [10, 18]],
  'far-side-of-the-moon': [[15, 27], [28, 56], [28, 56], [20, 40]],
  'fluff-of-fearlessness': [[25, 45]],
  'fluff-of-ferocity': [[4, 7.2]],
  'fluff-of-finesse': [[8, 14.4]],
  'fluff-of-fleetness': [[5, 9]],
  'fluff-of-fortitude': [[22, 38], [28, 52]],
  'good-boys-grand-adventure': [[18, 30], [10, 16], [6, 10]],
  'hethereaus-keeper': [[15, 25], [15, 25], [100, 200]],
  'marching-beyond-time': [[16, 32], [24, 48], [8, 16], [12, 24]],
  'raging-flames': [[15, 25], [10, 20], [5, 9]],
  'ravenous-blade': [[16, 32], [9, 18]],
  'ready-ready': [[15, 30], [15, 30], [10, 20]],
  'reality-refuge': [[15, 25], [10, 15], [20, 30]],
  'song-of-the-whale': [[12, 20], [12, 20]],
  'stellar-veil': [[12, 14.5, 17, 19.5, 21], [2, 3.6]],
  'tears-beneath-the-mask': [[18, 30]],
  'the-flower-theater': [[30, 60], [0.3, 0.6], [1, 2], [15, 30], [50, 100]],
  'the-last-rose': [[14, 28], [6, 12]],
  'the-rain-that-shook-the-world': [[30, 42], [36, 72]],
  'the-wrong-gate': [[16, 32], [15, 30], [30, 60]],
  'voice-of-the-voyager': [[24, 48], [66, 132], [22, 44]],
  'whats-desired': [[20, 40], [40, 80]],
  'your-happiness-is-priceless': [[24, 40], [20, 40], [20, 40], [10, 20]],
  'youthful-fantasy': [[60, 88], [20, 36], [200, 320]],
  'a-time-will-come': [[10, 18], [10, 18], [10, 18]],
  'be-happy': [[12, 20]],
  'call-of-the-twisted-city': [[12, 20]],
  'clear-skies': [[20, 35]],
  'cosmos-daze-wild-reverie': [[18, 30]],
  'dangerous-game': [[60, 84]],
  'drawn-blade': [[200, 320]],
  'failing-you-heavy-in-my-heart': [[1, 1.6], [2, 3.2]],
  'first-step-to-success': [[12, 16]],
  'mind-royale': [[10, 18]],
  oraora: [[2, 3.6]],
  'real-music': [[12, 16]],
  'shiny-days': [[48, 84], [10, 18]],
  'the-fools-spring': [[18, 30]],
  'the-forgotten': [[20, 36], [20, 36]],
  'the-good-the-bad-the-bitter': [[26, 46]],
  'the-great-thief': [[70, 126]],
  'time-bandit': [[90, 162]],
  umbrella: [[10, 18], [10, 18]],
  us: [[12, 16]],
  'watch-your-heads': [[10, 18], [10, 18]],
};

const clampMix = (mix) => Math.min(5, Math.max(1, Math.round(mix) || 1));
const at = (row, mix) =>
  Math.round((row.length === 5 ? row[mix - 1] : row[0] + ((row[1] - row[0]) * (mix - 1)) / 4) * 100) / 100;

/**
 * An Arc's passive text at a Mixing tier (1–5), with its numbers for that tier.
 * Null when its values at higher tiers aren't known.
 */
export function arcTextAt(id, text, mix = 1) {
  const m = clampMix(mix);
  if (m === 1) return text;
  const rows = ARC_MIX[id];
  if (!rows) return null;
  // Walk the text once: the next number that grows is the next one equal to its T1 value.
  // Durations ("10s") and stack counts ("1 stack") never grow.
  let i = 0;
  return text.map((x) =>
    x.replace(/\d[\d,]*(?:\.\d+)?(?!s\b| stack)/g, (n, pos) => {
      const inside = /[\d.,]/.test(x[pos + n.length] ?? '') && /\d/.test(x[pos + n.length + 1] ?? '');
      if (i >= rows.length || inside || Number(n) !== rows[i][0]) return n;
      i += 1;
      return String(at(rows[i - 1], m));
    }),
  );
}

/** For Arcs without published values: limited Arcs double by T5. */
export const mixFallback = (mix) => 1 + (clampMix(mix) - 1) / 4;
