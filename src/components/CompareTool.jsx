// Tools: Compare (#compare). Two teams, two Espers or two builds side by side,
// with a short verdict and what makes the difference (as on the ZZZ builder).
// Team scores come from lib/synergy.js, build numbers from lib/gearCompare.js.
import { useMemo, useState } from 'react';
import { ARC_BY_ID } from '../data/arcs.js';
import { CARTRIDGE_BY_ID, cartridgesFor } from '../data/gear.js';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters.js';
import { CHARACTER_CONSOLE } from '../data/console.js';
import { CRUCIBLE } from '../data/crucible.js';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { PRESETS, presetLoadouts } from '../data/presets.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { synergyScore } from '../lib/synergy.js';
import { teamChecks } from '../lib/checks.js';
import { areNeighbours } from '../lib/analyze.js';
import { availability } from '../lib/availability.js';
import { cartPurpose, gearSide, rankedArcs } from '../lib/gearCompare.js';
import { loadMyBuilds } from '../lib/myBuilds.js';
import { loadState } from '../lib/storage.js';
import { loadoutOf } from '../lib/teamsReducer.js';
import { HowItWorks } from './GearCompare.jsx';
import Carousel from './Carousel.jsx';
import Portrait from './Portrait.jsx';
import RankBadge from './RankBadge.jsx';
import ElementGlyph from './ElementGlyph.jsx';
import RoleList from './RoleList.jsx';

const MODE_KEY = 'nte-team-builder:compareMode';
const MODES = [
  { id: 'teams', label: 'Two teams' },
  { id: 'espers', label: 'Two Espers' },
  { id: 'builds', label: 'Two builds' },
];
const SIZE = 4;
const first = (c) => c?.name.split(' ')[0] ?? '';
const names = (ids) => ids.map((id) => first(CHARACTER_BY_ID[id])).join(', ');

// Numbers as the Attributes screen shows them.
const fmt = (k, v) => {
  if (v == null || !Number.isFinite(v)) return '—';
  return k === 'ATK' || k === 'HP' ? Math.round(v).toLocaleString('en') : `${Math.round(v * 10) / 10}%`;
};

// Pick an Esper.
function EsperSelect({ value, onChange, label, list, allowEmpty = false }) {
  return (
    <label className="setcmp__field">
      <span>{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
        {allowEmpty && <option value="">Empty</option>}
        {list.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}

// Two columns of plain rows: label, A's value, B's value; the better one marked.
function Table({ rows }) {
  return (
    <div className="cmp__table" role="table">
      <div className="cmp__tr cmp__head" role="row">
        <span role="columnheader" />
        <span role="columnheader">
          <span className="setcmp__badge">A</span>
        </span>
        <span role="columnheader">
          <span className="setcmp__badge cmp__badge-b">B</span>
        </span>
      </div>
      {rows.map((r) => (
        <div key={r.label} className="cmp__tr" role="row">
          <span role="rowheader">{r.label}</span>
          <span role="cell" className={r.win === 'A' ? 'is-win' : undefined}>
            {r.a ?? '—'}
          </span>
          <span role="cell" className={r.win === 'B' ? 'is-win' : undefined}>
            {r.b ?? '—'}
          </span>
        </div>
      ))}
    </div>
  );
}

// Numbers as table rows, the higher one marked.
const numRows = (rows) =>
  rows.map((r) => {
    const a = r.a ?? 0;
    const b = r.b ?? 0;
    const show = (v) => (r.fmt ? r.fmt(v) : fmt(r.k, v));
    return {
      label: r.label ?? r.k,
      a: show(r.a),
      b: show(r.b),
      win: Math.abs(a - b) < 1e-6 ? null : a > b ? 'A' : 'B',
    };
  });

// One card of the results carousel, with its title.
function Slide({ title, children }) {
  return (
    <div className="cmp__slide">
      <h5 className="setcmp__chart-title">{title}</h5>
      {children}
    </div>
  );
}

// The results as a carousel: one card at a time on phones, two side by side on wide screens.
function Results({ label, children }) {
  return (
    <Carousel label={label} perView={1} perViewWide={2}>
      {children}
    </Carousel>
  );
}

// The verdict box: which side wins and why.
function Verdict({ win, text, sub }) {
  return (
    <div className={`setcmp__verdict${win ? ` is-${win}` : ''}`} role="status">
      <b>{text}</b>
      {sub && <span>{sub}</span>}
    </div>
  );
}

// How a stage's boss takes an element: its weakness, a resistance, or neither.
const stageText = (stage, el) => (stage.weakness === el ? 2 : (stage.resists ?? []).includes(el) ? -1 : 0);

// ---------- Two teams ----------

// The teams to load from: the reader's saved teams, then the community teams.
function teamSources() {
  const mine = (loadState()?.teams ?? []).map((t) => ({
    id: `mine:${t.id}`,
    label: t.name,
    group: 'Your teams',
    members: t.members,
    loadouts: Object.fromEntries(t.members.filter(Boolean).map((id) => [id, loadoutOf(t, id)])),
  }));
  const presets = PRESETS.map((p, i) => ({ id: `preset:${i}`, label: p.name, group: 'Community teams', ...p }));
  return [...mine, ...presets];
}

const fromSource = (s) => ({
  from: s.id,
  members: Array.from({ length: SIZE }, (_, i) => s.members[i] ?? null),
  loadouts: s.loadouts ?? null,
});

// One team's pickers: load a team, or pick four Espers.
function TeamSide({ k, side, onChange, list, sources }) {
  const set = (i, id) =>
    onChange({ ...side, from: null, loadouts: null, members: side.members.map((m, j) => (j === i ? id : m)) });
  const groups = [...new Set(sources.map((s) => s.group))];
  return (
    <div className="setcmp__side" data-side={k}>
      <span className="setcmp__badge">{k}</span>
      <div className="setcmp__art">
        {side.members.map((id, i) =>
          id && CHARACTER_BY_ID[id] ? <Portrait key={i} character={CHARACTER_BY_ID[id]} size="sm" /> : null,
        )}
      </div>
      <label className="setcmp__field">
        <span>Load a team</span>
        <select
          value={side.from ?? ''}
          onChange={(e) => {
            const src = sources.find((s) => s.id === e.target.value);
            if (src) onChange(fromSource(src));
          }}
        >
          <option value="">Pick below or load one</option>
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {sources
                .filter((s) => s.group === g)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      {side.members.map((id, i) => (
        <EsperSelect key={i} label={`Esper ${i + 1}`} value={id} onChange={(v) => set(i, v)} list={list} allowEmpty />
      ))}
    </div>
  );
}

// Scores for one team: synergy, checks and the Crucible stages.
function teamReport(side) {
  const ids = side.members.filter(Boolean);
  if (!ids.length) return null;
  // Without a saved team's gear, each Esper wears their recommended kit, so checks aren't about missing gear.
  const loadouts = side.loadouts ?? presetLoadouts(ids);
  const syn = synergyScore(side.members, loadouts);
  const checks = teamChecks(side.members, loadouts);
  const els = ids.map((id) => CHARACTER_BY_ID[id]?.element);
  const stages = CRUCIBLE.stages.map((st) => {
    const weak = ids.filter((id) => CHARACTER_BY_ID[id]?.element === st.weakness);
    const resisted = ids.filter((id) => (st.resists ?? []).includes(CHARACTER_BY_ID[id]?.element));
    return { st, weak, resisted, score: els.reduce((t, el) => t + stageText(st, el), 0) };
  });
  return { ids, syn, checks, stages };
}

function CompareTeams({ list }) {
  const sources = useMemo(() => teamSources(), []);
  const [A, setA] = useState(() => fromSource(sources[0]));
  const [B, setB] = useState(() => {
    const same = (x) => x.members.every((id) => A.members.includes(id));
    return fromSource(sources.find((x) => x.group === 'Community teams' && !same(x)) ?? sources[1] ?? sources[0]);
  });
  const ra = useMemo(() => teamReport(A), [A]);
  const rb = useMemo(() => teamReport(B), [B]);
  const shared = ra && rb ? ra.ids.filter((id) => rb.ids.includes(id)) : [];

  let verdict = null;
  if (ra && rb) {
    const d = rb.syn.score - ra.syn.score;
    const sub = `Synergy ${ra.syn.score} vs ${rb.syn.score}.`;
    verdict =
      Math.abs(d) <= 3
        ? { text: 'About even on synergy', sub }
        : { win: d > 0 ? 'B' : 'A', text: `${d > 0 ? 'B' : 'A'} works together better`, sub };
  }

  return (
    <>
      <div className="setcmp__picks">
        <TeamSide k="A" side={A} onChange={setA} list={list} sources={sources} />
        <span className="setcmp__vs" aria-hidden="true">
          vs
        </span>
        <TeamSide k="B" side={B} onChange={setB} list={list} sources={sources} />
      </div>
      {(!ra || !rb) && <p className="muted small">Pick at least one Esper on both sides.</p>}
      {ra && rb && (
        <>
          <Verdict {...verdict} />
          {shared.length > 0 && <p className="muted small">Both teams use {names(shared)}.</p>}
          <Results label="Team results">
            <Slide key="syn" title="Synergy">
              <Table
                rows={numRows([
                  { k: 'Score', a: ra.syn.score, b: rb.syn.score, fmt: (v) => `${v} / 100` },
                  ...ra.syn.parts
                    .filter((p) => !p.bonus && !p.penalty && p.max > 0)
                    .map((p) => ({
                      k: p.id,
                      label: p.label,
                      a: p.points,
                      b: rb.syn.parts.find((q) => q.id === p.id)?.points ?? 0,
                      fmt: (v) => `${Math.round((v ?? 0) * 10) / 10} / ${p.max}`,
                    })),
                ])}
              />
            </Slide>
            <Slide key="stages" title="Crucible stages">
              <Table
                rows={ra.stages.map((x, i) => {
                  const y = rb.stages[i];
                  const txt = (s) =>
                    [
                      s.weak.length && `${s.weak.length} on weakness`,
                      s.resisted.length && `${s.resisted.length} resisted`,
                    ]
                      .filter(Boolean)
                      .join(', ') || 'Neutral';
                  return {
                    label: x.st.name,
                    a: txt(x),
                    b: txt(y),
                    win: x.score > y.score ? 'A' : y.score > x.score ? 'B' : null,
                  };
                })}
              />
            </Slide>
            {[
              ['A', ra],
              ['B', rb],
            ].map(([k, r]) => (
              <Slide key={`checks-${k}`} title={`Cortado’s checks · ${k}`}>
                <div className="setcmp__how-side">
                  <span className="setcmp__badge">{k}</span>
                  <ul className="setcmp__piece-fx">
                    {r.checks.length === 0 && <li className="muted">Nothing to flag.</li>}
                    {r.checks.map((c, i) => (
                      <li key={i} className={c.tone === 'ok' || c.tone === 'tip' ? 'is-on' : 'is-off'}>
                        <span aria-hidden="true">{c.tone === 'ok' ? '✓' : c.tone === 'tip' ? '•' : '!'}</span> {c.text}
                      </li>
                    ))}
                  </ul>
                </div>
              </Slide>
            ))}
          </Results>
        </>
      )}
    </>
  );
}

// ---------- Two Espers ----------

// A banner in a few words: "On now, 5 days left", "Last ran v1.2, 3 months ago".
function bannerShort(av) {
  if (!av?.state) return 'Standard or free';
  if (av.state === 'now') return `On now, ${av.days} day${av.days === 1 ? '' : 's'} left`;
  if (av.state === 'soon') return `Coming in v${av.banner.v}`;
  const m = Math.round(av.days / 30.4);
  return `Last ran v${av.banner.v}, ${m < 2 ? `${av.days} days` : `${m} months`} ago`;
}

// One Esper's numbers: Lv 80 stats with their best build.
function esperReport(id) {
  const c = CHARACTER_BY_ID[id];
  if (!c) return null;
  const arcs = rankedArcs(c);
  const sets = cartridgesFor(c);
  const side = CHARACTER_CONSOLE[id] ? gearSide(c, { arc: arcs[0], mix: 1, cartridge: sets[0] }) : null;
  const teams = PRESETS.filter((p) => p.members.includes(id));
  return { c, arcs, sets, side, teams, av: availability(id) };
}

function CompareEspers({ list }) {
  const [ids, setIds] = useState(() => list.slice(0, 2).map((c) => c.id));
  const A = esperReport(ids[0]);
  const B = esperReport(ids[1]);
  const most = Math.max(1, ...CHARACTERS.map((c) => PRESETS.filter((p) => p.members.includes(c.id)).length));
  const together = A && B ? PRESETS.filter((p) => p.members.includes(A.c.id) && p.members.includes(B.c.id)) : [];

  let verdict = null;
  if (A && B) {
    const ua = A.teams.length;
    const ub = B.teams.length;
    const sameRole = A.c.roles[0] === B.c.roles[0];
    verdict = sameRole
      ? Math.abs(ua - ub) <= 1
        ? {
            text: `Both are ${A.c.roles[0]} picks in about as many teams`,
            sub: 'Pick by your team and which one is on a banner.',
          }
        : {
            win: ua > ub ? 'A' : 'B',
            text: `${first(ua > ub ? A.c : B.c)} fits more teams right now`,
            sub: `In ${Math.max(ua, ub)} community teams, against ${Math.min(ua, ub)}.`,
          }
      : {
          text: `Different roles: ${A.c.roles[0]} and ${B.c.roles[0]}`,
          sub: together.length
            ? `They’re in ${together.length} community team${together.length > 1 ? 's' : ''} together.`
            : 'They can share a team, or fill different ones.',
        };
  }
  const gear = (r) =>
    r.arcs[0] || r.sets[0]
      ? `${ARC_BY_ID[r.arcs[0]]?.name ?? '—'} · ${CARTRIDGE_BY_ID[r.sets[0]]?.name ?? '—'}. ${cartPurpose(r.sets[0]) ?? ''}`
      : '—';

  return (
    <>
      <div className="setcmp__picks">
        {[0, 1].map((i) => {
          const r = i ? B : A;
          return (
            <div key={i} className="setcmp__side" data-side={i ? 'B' : 'A'}>
              <span className="setcmp__badge">{i ? 'B' : 'A'}</span>
              {r && (
                <div className="cmp__agent">
                  <Portrait character={r.c} size="md" />
                  <div className="cmp__agent-tags">
                    <RankBadge rank={r.c.rarity} size={20} />
                    <span>
                      <ElementGlyph element={r.c.element} size={14} /> {ELEMENT_BY_ID[r.c.element]?.name ?? '—'}
                    </span>
                    <RoleList roles={r.c.roles} />
                  </div>
                </div>
              )}
              <EsperSelect
                label="Esper"
                value={ids[i]}
                onChange={(id) => id && setIds(i ? [ids[0], id] : [id, ids[1]])}
                list={list}
              />
              {r && (
                <a className="small" href={`#character-${r.c.id}`}>
                  {first(r.c)}’s page →
                </a>
              )}
            </div>
          );
        })}
      </div>
      {A && B && (
        <>
          <Verdict {...verdict} />
          <Results label="Esper results">
            <Slide key="profile" title="Profile">
              <Table
                rows={[
                  { label: 'Arc type', a: A.c.arcType ?? '—', b: B.c.arcType ?? '—' },
                  { label: 'Faction', a: A.c.faction ?? '—', b: B.c.faction ?? '—' },
                  { label: 'Banner', a: bannerShort(A.av), b: bannerShort(B.av) },
                  {
                    label: 'Team usage',
                    a: `${Math.round((A.teams.length / most) * 100)}%`,
                    b: `${Math.round((B.teams.length / most) * 100)}%`,
                    win: A.teams.length > B.teams.length ? 'A' : B.teams.length > A.teams.length ? 'B' : null,
                  },
                  { label: 'Gear', a: gear(A), b: gear(B) },
                  {
                    label: 'Best team',
                    a: A.teams[0] ? names(A.teams[0].members.filter((x) => x !== A.c.id)) : '—',
                    b: B.teams[0] ? names(B.teams[0].members.filter((x) => x !== B.c.id)) : '—',
                  },
                ]}
              />
            </Slide>
            {A.side && B.side && (
              <Slide key="stats" title="Lv 80, best build, in combat">
                <Table
                  rows={numRows(
                    ['ATK', 'CRIT Rate', 'CRIT DMG', 'DMG%'].map((k) => ({
                      k,
                      label: k === 'DMG%' ? 'DMG bonus' : k,
                      a: A.side.inCombat[k],
                      b: B.side.inCombat[k],
                    })),
                  )}
                />
              </Slide>
            )}
            <Slide key="stages" title="Crucible stages">
              <Table
                rows={CRUCIBLE.stages.map((st) => {
                  const sa = stageText(st, A.c.element);
                  const sb = stageText(st, B.c.element);
                  const t = (v) => (v > 0 ? 'Hits its weakness' : v < 0 ? 'Resisted' : 'Neutral');
                  return { label: st.name, a: t(sa), b: t(sb), win: sa > sb ? 'A' : sb > sa ? 'B' : null };
                })}
              />
            </Slide>
            <Slide key="together" title="Together">
              <ul className="setcmp__piece-fx cmp__together">
                <li className={together.length ? 'is-on' : 'is-off'}>
                  <span aria-hidden="true">{together.length ? '✓' : '✕'}</span>{' '}
                  {together.length
                    ? `In ${together.length} community team${together.length > 1 ? 's' : ''} together`
                    : 'Not in a community team together'}
                </li>
                <li className={areNeighbours(A.c.element, B.c.element) ? 'is-on' : 'is-off'}>
                  <span aria-hidden="true">{areNeighbours(A.c.element, B.c.element) ? '✓' : '✕'}</span>{' '}
                  {areNeighbours(A.c.element, B.c.element)
                    ? 'Their elements sit side by side on the Esper Cycle, so they react'
                    : 'Their elements don’t react with each other'}
                </li>
                {A.c.faction && A.c.faction === B.c.faction && (
                  <li className="is-on">
                    <span aria-hidden="true">✓</span> Same faction: {A.c.faction}
                  </li>
                )}
              </ul>
            </Slide>
          </Results>
        </>
      )}
    </>
  );
}

// ---------- Two builds ----------

// The builds to pick from: the guides' first and second picks, and the reader's saved build.
function buildSources(c) {
  const arcs = rankedArcs(c);
  const sets = cartridgesFor(c);
  const out = [];
  if (arcs[0] && sets[0])
    out.push({ id: 'best', label: 'Best build', picks: { arc: arcs[0], mix: 1, cartridge: sets[0] } });
  const a2 = arcs[1] ?? arcs[0];
  const s2 = sets[1] ?? sets[0];
  if (a2 && s2 && (a2 !== arcs[0] || s2 !== sets[0]))
    out.push({ id: 'alt', label: 'Option 2', picks: { arc: a2, mix: 1, cartridge: s2 } });
  const mine = loadMyBuilds()[c.id];
  if (mine?.cartridge && mine?.arc)
    out.push({
      id: 'mine',
      label: 'Your build',
      picks: { arc: mine.arc, mix: Math.min(5, (mine.arcDupes ?? 0) + 1), cartridge: mine.cartridge },
      own: mine,
    });
  return out;
}

function CompareBuilds({ list }) {
  const withConsole = list.filter((c) => CHARACTER_CONSOLE[c.id]);
  const [id, setId] = useState(() => withConsole.find((c) => loadMyBuilds()[c.id])?.id ?? withConsole[0]?.id);
  const c = CHARACTER_BY_ID[id];
  const sources = useMemo(() => (c ? buildSources(c) : []), [c]);
  const [pick, setPick] = useState([null, null]);
  const p = [pick[0] ?? sources[0]?.id, pick[1] ?? (sources[1] ?? sources[0])?.id];
  const sides = p.map((pid) => {
    const src = sources.find((s) => s.id === pid);
    return src ? { src, side: gearSide(c, src.picks, [], src.own ?? null) } : null;
  });
  const [A, B] = sides;

  let verdict = null;
  if (A?.side && B?.side) {
    const g = (B.side.output / A.side.output - 1) * 100;
    verdict =
      Math.abs(g) < 1
        ? { text: 'About even', sub: 'Same Damage in combat. Pick by what you have.' }
        : {
            win: g > 0 ? 'B' : 'A',
            text: `${g > 0 ? 'B' : 'A'} hits harder`,
            sub: `Damage in combat: B is ${Math.abs(g).toFixed(1)}% ${g > 0 ? 'higher' : 'lower'} than A.`,
          };
  }

  return (
    <>
      <label className="tool__agent">
        {c && <Portrait character={c} size="sm" />}
        <EsperSelect
          label="Esper"
          value={id}
          onChange={(v) => {
            if (!v) return;
            setId(v);
            setPick([null, null]);
          }}
          list={withConsole}
        />
      </label>
      {!sources.some((s) => s.id === 'mine') && c && (
        <p className="muted small">Save {first(c)}’s build under My build to compare it with the guides’ picks.</p>
      )}
      <div className="setcmp__picks">
        {[0, 1].map((i) => (
          <div key={i} className="setcmp__side" data-side={i ? 'B' : 'A'}>
            <span className="setcmp__badge">{i ? 'B' : 'A'}</span>
            <label className="setcmp__field">
              <span>Build</span>
              <select value={p[i] ?? ''} onChange={(e) => setPick(i ? [p[0], e.target.value] : [e.target.value, p[1]])}>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            {sides[i] && (
              <dl className="cmp__gear">
                <div>
                  <dt>Arc</dt>
                  <dd>
                    {ARC_BY_ID[sides[i].src.picks.arc]?.name} M{sides[i].src.picks.mix}
                  </dd>
                </div>
                <div>
                  <dt>Cartridges</dt>
                  <dd>{CARTRIDGE_BY_ID[sides[i].src.picks.cartridge]?.name}</dd>
                </div>
              </dl>
            )}
          </div>
        ))}
      </div>
      {A?.side && B?.side && (
        <>
          <Verdict {...verdict} />
          <Results label="Build results">
            <Slide key="combat" title="In combat, at full stacks">
              <Table
                rows={numRows(
                  ['ATK', 'CRIT Rate', 'CRIT DMG', 'DMG%', 'DEF ignored', 'RES ignored'].map((k) => ({
                    k,
                    label: k === 'DMG%' ? 'DMG bonus' : k,
                    a: A.side.inCombat[k],
                    b: B.side.inCombat[k],
                  })),
                )}
              />
            </Slide>
            {[
              ['A', A],
              ['B', B],
            ].map(([k, x]) => (
              <Slide key={`gives-${k}`} title={`What build ${k} gives ${first(c)}`}>
                <HowItWorks
                  k={k}
                  s={{ ...x.side, mix: x.src.picks.mix, helped: x.side.squadList.map((e) => ({ ...e, who: [] })) }}
                />
              </Slide>
            ))}
          </Results>
          <p className="muted small">The guides’ builds use their best S-rank stats. Your build uses your own rolls.</p>
        </>
      )}
    </>
  );
}

// The Compare tool: a mode switch, then that comparison.
export default function CompareTool() {
  const showBeta = useShowBeta();
  const list = useMemo(
    () => CHARACTERS.filter((c) => !c.upcoming || showBeta).sort((x, y) => x.name.localeCompare(y.name)),
    [showBeta],
  );
  const [mode, setMode] = useState(() => {
    try {
      return MODES.some((m) => m.id === localStorage.getItem(MODE_KEY)) ? localStorage.getItem(MODE_KEY) : 'teams';
    } catch {
      return 'teams';
    }
  });
  const choose = (m) => {
    setMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* not remembered */
    }
  };
  return (
    <section className="tool setcmp cmp">
      <h3 className="mini-title">Compare</h3>
      <p className="muted small">Two teams, Espers or builds side by side.</p>
      <div className="cmp__modes" role="tablist" aria-label="What to compare">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            className="chip"
            aria-selected={mode === m.id}
            onClick={() => choose(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode === 'teams' && <CompareTeams list={list} />}
      {mode === 'espers' && <CompareEspers list={list} />}
      {mode === 'builds' && <CompareBuilds list={list} />}
      <p className="muted small">
        For one Esper with two gear picks, use <a href="#tools">Compare gear</a>.
      </p>
    </section>
  );
}
