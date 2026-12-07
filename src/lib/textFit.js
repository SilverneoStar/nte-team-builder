// Shortening card text so it fits, instead of cutting it with "…".
// Shared by the canvas cards (teamCard.wrap) and the stat-text painter.

// Game shorthand for squeezing a line.
const SHORTER = [
  [/\s*\([^)]*\)/g, ''],
  [/Universal DMG/g, 'Univ. DMG'],
  [/Ultimate/g, 'Ult'],
  [/\b(the |an |a )?(enemy|target)'s /gi, ''],
  [/\b(on|to|against) (the )?(enemy|enemies|target)\b/gi, ''],
  [/\bthe wearer\b/g, 'wearer'],
  [/\balso /g, ''],
  [/\s{2,}/g, ' '],
];
const compress = (t) => {
  let out = t;
  for (const [re, to] of SHORTER) out = out.replace(re, to);
  return out.trim().replace(/\s+([,.;])/g, '$1');
};

/** Shorter and shorter versions of a text: first sentence, shorthand, fewer clauses. */
export function shortCandidates(text) {
  const t = String(text ?? '').trim();
  const first = t.split(/(?<=[.!])\s+/)[0];
  const short = compress(first.replace(/\.$/, ''));
  const clauses = short.split(/,\s+|;\s+|:\s+|\s+and\s+/);
  const out = [first, compress(t), short];
  for (let k = clauses.length - 1; k >= 1; k -= 1) out.push(clauses.slice(0, k).join(', '));
  return out.filter((c, i) => c && c !== t && out.indexOf(c) === i);
}
