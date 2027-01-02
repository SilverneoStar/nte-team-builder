// The Arcs page: filters, the Arc cards list and the selected Arc's details.
import MatchaPeek from './MatchaPeek.jsx';
import { useMemo, useState } from 'react';
import { ARCS, ARC_BY_ID, FIELD_EFFECTS, RECOMMENDED } from '../data/arcs.js';
import { ARC_PASSIVES } from '../data/arcPassives.js';
import { navigate } from '../lib/route.js';
import ArcDetail from './ArcDetail.jsx';
import { ARC_TYPES, CHARACTERS, CHARACTER_BY_ID } from '../data/characters.js';
import Portrait from './Portrait.jsx';
import { FoldGroups } from './Fold.jsx';
import MoreList from './MoreList.jsx';
import RankBadge from './RankBadge.jsx';
import ArcTypeIcon from './ArcTypeIcon.jsx';
import { BETA_ARCS, useShowBeta } from '../lib/betaInfo.js';
import ArcPlayer from './ArcPlayer.jsx';
import StatText from './StatText.jsx';
import { BuildViewPick, CompactList, few, useBuildView } from './BuildView.jsx';

const RANKS = ['S', 'A', 'B'];
const RANK_ORDER = { S: 0, A: 1, B: 2 };

// Who uses each Arc: its signature character and characters it's recommended for.
const RECOMMENDED_FOR = {};
for (const [cid, ids] of Object.entries(RECOMMENDED)) {
  for (const id of ids) (RECOMMENDED_FOR[id] ||= []).push(cid);
}

// The Arcs page: list and details.
export default function ArcsPage({ arcType, arcId }) {
  const selected = arcId ? ARC_BY_ID[arcId] : null;
  const type = ARC_TYPES.map((t) => t.toLowerCase()).includes(arcType)
    ? ARC_TYPES.find((t) => t.toLowerCase() === arcType)
    : 'all';
  const [rank, setRank] = useState('all');
  const showBeta = useShowBeta();
  const [query, setQuery] = useState('');
  const [view, setView] = useBuildView('gear');

  const counts = useMemo(
    () => Object.fromEntries(ARC_TYPES.map((t) => [t, ARCS.filter((a) => a.type === t).length])),
    [],
  );

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARCS.filter(
      (a) =>
        (type === 'all' || a.type === type) &&
        (rank === 'all' || a.rarity === rank) &&
        (!q ||
          a.name.toLowerCase().includes(q) ||
          a.passive.toLowerCase().includes(q) ||
          (ARC_PASSIVES[a.id]?.text.join(' ').toLowerCase().includes(q) ?? false)),
    ).sort((a, b) => RANK_ORDER[a.rarity] - RANK_ORDER[b.rarity] || b.atk - a.atk || a.name.localeCompare(b.name));
  }, [type, rank, query]);

  const wielders = type === 'all' ? [] : CHARACTERS.filter((c) => c.arcType === type);

  // Simple: who each Arc is for.
  const rows = (arcs) => (
    <CompactList
      items={arcs.map((a) => {
        const names = (RECOMMENDED_FOR[a.id] ?? [])
          .filter((id) => id !== a.signature)
          .map((id) => CHARACTER_BY_ID[id].name);
        const sig = CHARACTER_BY_ID[a.signature]?.name;
        return {
          id: a.id,
          href: `#arc-${a.id}`,
          art: <ArcPlayer arc={a} />,
          name: a.name,
          rank: <RankBadge rank={a.rarity} size={16} />,
          sub:
            [sig && `${sig}’s signature`, names.length > 0 && `${sig ? 'also ' : ''}good on ${few(names)}`]
              .filter(Boolean)
              .join(', ')
              .replace(/^g/, 'G') || `${a.type} Arc`,
        };
      })}
    />
  );
  // The cards for some Arcs.
  const grid = (arcs) => (
    <ul className="arc-grid">
      {arcs.map((a) => {
        const sig = a.signature && CHARACTER_BY_ID[a.signature];
        const recs = (RECOMMENDED_FOR[a.id] || []).filter((id) => id !== a.signature).map((id) => CHARACTER_BY_ID[id]);
        return (
          <li
            key={a.id}
            className="arc-card arc-card--link"
            data-arc-type={a.type.toLowerCase()}
            aria-current={selected?.id === a.id ? 'true' : undefined}
            onClick={(e) => {
              if (!e.target.closest('a, button')) navigate(`arc-${a.id}`);
            }}
          >
            <div
              className="arc-card__top"
              style={{
                '--arc-pattern': `url(${import.meta.env.BASE_URL}arc-patterns/${a.type.toLowerCase()}.svg)`,
              }}
            >
              <RankBadge rank={a.rarity} size={22} />
              <h4 className="arc-card__name">
                <a href={`#arc-${a.id}`}>{a.name}</a>
              </h4>
              {a.upcoming && <span className="card__tag">Upcoming</span>}
              {type === 'all' && (
                <span className="arc-card__type">
                  <ArcTypeIcon type={a.type} size={16} />
                  {a.type}
                </span>
              )}
            </div>
            <div className="arc-card__body">
              <ArcPlayer arc={a} />
              <dl className="gear-stats">
                <div>
                  <dt>Base ATK</dt>
                  <dd>
                    {a.atk}{' '}
                    {a.estimated && (
                      <span className="est-tag" title="Estimated: usual value for a limited S-rank Arc">
                        est.
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Secondary</dt>
                  <dd>
                    {a.sub}{' '}
                    {a.estimated && (
                      <span className="est-tag" title="Estimated: usual value for a limited S-rank Arc">
                        est.
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
            <p className="arc-card__passive">
              {BETA_ARCS.has(a.id) && !showBeta ? (
                <span className="muted">Passive from beta info (hidden).</span>
              ) : (
                view !== 'detailed' && <StatText>{a.passive}</StatText>
              )}
            </p>
            {view === 'detailed' && !(BETA_ARCS.has(a.id) && !showBeta) && <FullPassive arc={a} />}
            {FIELD_EFFECTS[a.id] && <p className="arc-card__field">Outside combat: {FIELD_EFFECTS[a.id].name}</p>}
            {(sig || recs.length > 0) && (
              <div className="arc-card__users">
                {sig && (
                  <a href={`#character-${sig.id}`} className="arc-user" title={`Signature: ${sig.name}`}>
                    <span className="arc-tag arc-tag--sig">Sig</span>
                    <Portrait character={sig} size="sm" />
                    {sig.name}
                  </a>
                )}
                {recs.length > 0 && (
                  <span className="arc-user arc-user--recs">
                    <span className="arc-tag arc-tag--rec">Rec</span>
                    <MoreList items={recs}>
                      {(c) => (
                        <a key={c.id} href={`#character-${c.id}`} title={c.name}>
                          <Portrait character={c} size="sm" />
                        </a>
                      )}
                    </MoreList>
                  </span>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="page">
      <header className="page__head page__head--peek">
        <MatchaPeek />
        <h2 className="page__title">Arcs</h2>
        <p className="muted">
          {ARCS.length} Arcs. A character can equip any Arc of their Arc type. Select an Arc for its materials and who
          it suits.
        </p>
      </header>

      {selected && <ArcDetail key={selected.id} arc={selected} onClose={() => navigate('arcs')} />}

      <nav className="type-tabs" aria-label="Arc type">
        <a className="type-tab" aria-current={type === 'all' ? 'page' : undefined} href="#arcs">
          All <span>{ARCS.length}</span>
        </a>
        {ARC_TYPES.map((t) => (
          <a
            key={t}
            className="type-tab"
            aria-current={type === t ? 'page' : undefined}
            href={`#arcs-${t.toLowerCase()}`}
          >
            <ArcTypeIcon type={t} size={18} />
            {t} <span>{counts[t]}</span>
          </a>
        ))}
      </nav>

      {type !== 'all' && (
        <div className="wielders">
          <span className="mini-title">{type} characters</span>
          <ul>
            {wielders.map((c) => (
              <li key={c.id}>
                <a href={`#character-${c.id}`} className="wielder">
                  <Portrait character={c} size="sm" />
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="filters filters--page filters--row">
        <label className="sr-only" htmlFor="arc-search">
          Search Arcs
        </label>
        <input
          id="arc-search"
          className="search search--inline"
          type="search"
          placeholder="Search name or effect"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chips" role="group" aria-label="Filter by rank">
          <button className="chip" aria-pressed={rank === 'all'} onClick={() => setRank('all')}>
            Any rank
          </button>
          {RANKS.map((r) => (
            <button key={r} className="chip" aria-pressed={rank === r} onClick={() => setRank(rank === r ? 'all' : r)}>
              {r}-rank
            </button>
          ))}
        </div>
      </div>

      <BuildViewPick scope="gear" view={view} onChange={setView} />

      {list.length === 0 ? (
        <p className="empty">No Arcs match these filters.</p>
      ) : (
        <FoldGroups
          id="arcs"
          // Searching, or few enough to see at once: nothing folded away.
          force={!!query.trim() || list.length <= 12}
          groups={RANKS.map((r) => [r, list.filter((a) => a.rarity === r)])
            .filter(([, l]) => l.length)
            .map(([r, l]) => ({
              id: r,
              title: `${r}-rank Arcs`,
              count: l.length,
              body: () => (view === 'simple' ? rows(l) : grid(l)),
            }))}
        />
      )}
      <p className="muted small">
        {view === 'detailed'
          ? 'Base ATK and secondary stats at max level. Effects are with one copy of the Arc, then fully mixed.'
          : 'Base ATK and secondary stats at max level. Effects are summaries; the Detailed view has the full text.'}
      </p>
    </div>
  );
}

// Detailed: the whole passive with one copy, and what changes fully mixed.
function FullPassive({ arc: a }) {
  const p = ARC_PASSIVES[a.id];
  const text = p?.text ?? [a.passive];
  return (
    <div className="gdetail__text arc-card__full">
      {text.map((t) => (
        <p key={t}>
          <StatText>{t}</StatText>
        </p>
      ))}
      {p?.max && (
        <p className="muted">
          <span className="gdetail__k">Fully mixed</span>
          <StatText>{p.max}</StatText>
        </p>
      )}
      {FIELD_EFFECTS[a.id]?.text && (
        <p className="muted">
          <span className="gdetail__k">Outside combat</span>
          {FIELD_EFFECTS[a.id].text}
        </p>
      )}
    </div>
  );
}
