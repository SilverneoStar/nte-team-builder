// How strong and flexible each Esper is, for pull values (Worth pulling), as
// on the ZZZ builder:
//   meta: how high the community guides rank the teams they're in (presets are
//     listed best first) and how many current Hunter's Crucible bosses are weak
//     to their element, 0–1.
//   versatility: how many recommended teams they're in and how many different
//     Espers they team with, 0–1.
// New Espers are on few lists yet, so their versatility isn't held against them.
import { CHARACTERS } from '../data/characters.js';
import { CRUCIBLE } from '../data/crucible.js';
import { PRESETS } from '../data/presets.js';

let cache = null;

function normalise(counts) {
  const vals = [...counts.values()].sort((a, b) => a - b);
  const top = vals[Math.floor(vals.length * 0.9)] || 1;
  return new Map([...counts].map(([k, v]) => [k, Math.min(1, v / top)]));
}

function scores() {
  if (cache) return cache;
  const ranked = new Map();
  const teams = new Map();
  const partners = new Map();
  PRESETS.forEach((p, i) => {
    for (const m of p.members) {
      ranked.set(m, (ranked.get(m) ?? 0) + 1 / (1 + i * 0.08));
      teams.set(m, (teams.get(m) ?? 0) + 1);
      const s = partners.get(m) ?? new Set();
      p.members.forEach((x) => x !== m && s.add(x));
      partners.set(m, s);
    }
  });
  const stages = CRUCIBLE.stages.filter((s) => s.weakness);
  const weak = new Map(
    CHARACTERS.map((c) => [c.id, stages.filter((s) => s.weakness === c.element).length / Math.max(1, stages.length)]),
  );
  const rankN = normalise(ranked);
  const meta = new Map(
    CHARACTERS.map((c) => [
      c.id,
      Math.min(1, 0.75 * (rankN.get(c.id) ?? 0) + 0.25 * Math.min(1, (weak.get(c.id) ?? 0) * 3)),
    ]),
  );
  const vers = normalise(
    new Map(CHARACTERS.map((c) => [c.id, (teams.get(c.id) ?? 0) + 0.5 * (partners.get(c.id)?.size ?? 0)])),
  );
  cache = { meta, vers };
  return cache;
}

const vnum = (v) => v.split('.').reduce((n, x, i) => n + Number(x) / 100 ** i, 0);
const NEWEST = Math.max(...CHARACTERS.filter((c) => !c.upcoming && c.version).map((c) => vnum(c.version)));

/** { meta: 0–1 or null, versatility: 0–1, isNew } for an Esper. */
export function strengthOf(c) {
  const { meta, vers } = scores();
  const isNew = Boolean(c.upcoming || (c.version && vnum(c.version) >= NEWEST));
  const v = vers.get(c.id) ?? 0;
  return { meta: c.upcoming ? null : (meta.get(c.id) ?? 0), versatility: isNew ? Math.max(v, 0.4) : v, isNew };
}
