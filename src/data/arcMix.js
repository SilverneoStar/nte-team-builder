// What each number in an Arc's passive becomes fully mixed (T5), in the order it appears in
// data/arcPassives.js: [at T1, at T5]. The tiers between go up in even steps (Fluff of
// Fearlessness: 25 / 30 / 35 / 40 / 45%). Same sources as the `max` lines there (GameWith's
// max mixing, Icy Veins, TopUpLive), and AllThings.how for the even steps; see SOURCES.md.
// Only the stats the gear comparison reads are here.
export const ARC_MIX = {
  'blow-up-the-crowd': [[10, 14], [2, 3.2], [12, 20], [2, 3.2]],
  'blushing-mirage': [[16, 32], [30, 60], [12, 24]],
  'camellia-society': [[12, 20]],
  'contemplative-cat': [[2.5, 4.5]],
  'day-off': [[30, 50]],
  'dotted-horizon': [[28, 56], [2, 4]],
  'e8-q': [[10, 20], [16, 32], [16, 32], [48, 96]],
  'echoes-on-hold': [[15, 30], [12, 20], [10, 20], [8, 20]],
  'eternal-waltz': [[20, 32], [10, 18]],
  'fluff-of-fearlessness': [[25, 45]],
  'fluff-of-ferocity': [[4, 7.2]],
  'fluff-of-finesse': [[8, 14.4]],
  'fluff-of-fleetness': [[5, 9]],
  'fluff-of-fortitude': [[22, 38], [28, 52]],
  'good-boys-grand-adventure': [[18, 30], [10, 16], [6, 10]],
  'hethereaus-keeper': [[15, 25]],
  'marching-beyond-time': [[16, 32], [24, 48], [8, 16], [12, 24]],
  'raging-flames': [[15, 25], [10, 20], [5, 9]],
  'ready-ready': [[15, 30]],
  'reality-refuge': [[15, 25], [10, 15], [20, 30]],
  'song-of-the-whale': [[12, 20]],
  'stellar-veil': [[12, 21], [2, 3.6]],
  'the-last-rose': [[14, 28], [6, 12]],
  'the-rain-that-shook-the-world': [[30, 42], [36, 72]],
  'the-wrong-gate': [[16, 32], [15, 30], [30, 60]],
  'whats-desired': [[25, 50], [40, 80]],
  'your-happiness-is-priceless': [[24, 40]],
  'youthful-fantasy': [[60, 88], [20, 36]],
  'a-time-will-come': [[10, 18]],
  'call-of-the-twisted-city': [[12, 20]],
  'clear-skies': [[20, 35]],
  'cosmos-daze-wild-reverie': [[18, 30]],
  'failing-you-heavy-in-my-heart': [[1, 1.6], [2, 3.2]],
  oraora: [[2, 3.6]],
  'shiny-days': [[48, 84], [10, 18]],
  'the-fools-spring': [[18, 30]],
  'the-forgotten': [[20, 36]],
  umbrella: [[10, 18]],
  'watch-your-heads': [[10, 18]],
  'first-step-to-success': [[12, 16]],
  'real-music': [[12, 16]],
  us: [[12, 16]],
};

const tier = (mix) => (Math.min(5, Math.max(1, Math.round(mix) || 1)) - 1) / 4;

/**
 * An Arc's passive text at a Mixing tier (1–5), with its numbers for that tier.
 * Null when its fully mixed values aren't published yet.
 */
export function arcTextAt(id, text, mix = 1) {
  const t = tier(mix);
  if (!t) return text;
  const rows = ARC_MIX[id];
  if (!rows) return null;
  const at = new Map(rows.map(([a, b]) => [String(a), Math.round((a + (b - a) * t) * 100) / 100]));
  // Bonuses only ("+15%", "ignores 12%"), so durations, stack limits and HP thresholds stay.
  return text.map((x) => x.replace(/(\+|ignores? (?:another )?|another )(\d+(?:\.\d+)?)(?!s\b)/g, (all, pre, n) => (at.has(n) ? pre + at.get(n) : all)));
}

/** For Arcs without published values: limited Arcs double by T5. */
export const mixFallback = (mix) => 1 + tier(mix);
