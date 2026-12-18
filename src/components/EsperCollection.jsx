// Tools: Esper collection and Worth pulling. Tick owned Espers, see which missing ones would add the most.
import PullTag, { TagStyleSwitch } from './PullTag.jsx';
import { useTagStyle } from '../lib/tagStyle.js';
import { useEffect, useMemo, useState } from 'react';
import AwakenLevel from './AwakenLevel.jsx';
import { awakenLevel, onAwakenLevels } from '../lib/awakenLevels.js';
import { CHARACTER_BY_ID } from '../data/characters.js';
import {
  COLLECTION,
  bannerVerdicts,
  loadOwned,
  loadWanted,
  saveOwned,
  saveWanted,
  shortName,
  worthPulling,
} from '../lib/collection.js';
import { allMyBuilds } from '../lib/myBuilds.js';
import Portrait from './Portrait.jsx';
import { EARNED_FROM } from '../data/characters.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { availabilityLine } from '../lib/availability.js';

const HOW = {
  now: 'On a banner now',
  soon: 'Banner announced',
  limited: 'Limited: wait for a rerun',
  standard: 'Standard banner, or the Warp Exchange shop',
  'a-rank': 'A-rank: from any banner',
  free: 'Free',
  upcoming: 'Upcoming',
};

// The total pull value, as a tier tag or a plain number.
function TotalNote({ value }) {
  const style = useTagStyle();
  return style === 'classic' ? (
    <>
      Total {value} out of 100: 70 or more is worth pulling, 45–69 your call, under 45 better saved for another. Bonuses
      can take it past the factors’ total, capped at 100.
    </>
  ) : (
    <>
      Total {value}%: 85% or more is highly recommended, 70–84% recommended, 55–69% worth considering, 45–54% optional,
      and under 45% better saved for another. Bonuses can take it past the factors’ total, capped at 100.
    </>
  );
}

// A banner's pull value tag.
function PullBadge({ pull }) {
  return <PullTag pull={pull} title="Pull value: how well this banner suits your account, out of 100%" />;
}

// The detail behind a verdict, folded away until asked for: the reasons, the
// teammates they work best with, and how the value is worked out.
function PullDetails({ pull, wait }) {
  if (!pull?.parts) return null;
  return (
    <details className="pullwhy">
      <summary>Why</summary>
      <div className="pullwhy__cols">
        <section className="pullwhy__col">
          <p className="pullwhy__h">Reasons</p>
          <ul className="pullwhy__reasons">
            {pull.why.map((w) => (
              <li key={w}>{w}</li>
            ))}
            {wait && <li>Worth saving for {shortName(wait.character)} instead.</li>}
            {pull.needs && (
              <li>
                Works best with {pull.needs.text}.{' '}
                {pull.needs.yours.length
                  ? `Yours: ${pull.needs.yours.slice(0, 4).map(shortName).join(', ')}${
                      pull.needs.yours.length > 4 ? ` and ${pull.needs.yours.length - 4} more` : ''
                    }.`
                  : 'You don’t have one yet.'}
              </li>
            )}
          </ul>
        </section>
        <section className="pullwhy__col">
          <p className="pullwhy__h">How it’s worked out</p>
          <ul>
            {pull.parts
              .filter((x) => x.bonus == null)
              .map((x) => (
                <li key={x.label}>
                  <span>{x.label}</span>
                  <span className="pullwhy__bar" aria-hidden="true">
                    <span style={{ width: `${(x.points / x.max) * 100}%` }} />
                  </span>
                  <b>
                    {Math.round(x.points)} / {x.max}
                  </b>
                </li>
              ))}
          </ul>
          {pull.parts.some((x) => x.bonus != null) && (
            <>
              <p className="pullwhy__h pullwhy__sub">Bonuses and penalties</p>
              <ul>
                {pull.parts
                  .filter((x) => x.bonus != null)
                  .map((x) => (
                    <li key={x.label} className={x.bonus < 0 ? 'is-bonus is-minus' : 'is-bonus'}>
                      <span>{x.label}</span>
                      <b>{x.bonus > 0 ? `+${x.bonus}` : `−${-x.bonus}`}</b>
                    </li>
                  ))}
              </ul>
            </>
          )}
          <p className="muted small pullwhy__total">
            <TotalNote value={pull.value} />
          </p>
        </section>
      </div>
    </details>
  );
}

// "Esper collection" under Tools (as on the ZZZ builder): tap Espers you've
// recruited or want, see who's missing, and which missing ones would complete the
// most recommended teams with the Espers you already have.
// mode 'pulls' is the Worth pulling tool (#worth-pulling): the same marks,
// showing only the pull advice.
export default function EsperCollection({ mode = 'collection' }) {
  const fromBuilds = useMemo(() => new Set(allMyBuilds().map((b) => b.characterId)), []);
  // First visit: start from the Espers you have builds for.
  const [owned, setOwned] = useState(() => loadOwned() ?? new Set(fromBuilds));
  const [wanted, setWanted] = useState(loadWanted);
  const [mark, setMark] = useState('owned');
  const pullsOnly = mode === 'pulls';
  const [view, setView] = useState(pullsOnly ? 'pulls' : 'all');
  const [note, setNote] = useState('');

  const update = (next) => {
    setOwned(next);
    if (!saveOwned(next)) setNote('Couldn’t save in this browser.');
  };
  const flip = (set, id) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };
  const toggleOwned = (id) => update(flip(owned, id));
  const toggleWanted = (id) => {
    const next = flip(wanted, id);
    setWanted(next);
    if (!saveWanted(next)) setNote('Couldn’t save in this browser.');
  };
  // Awakening levels: re-read when they change anywhere on the page.
  const [lv, setLv] = useState(0);
  useEffect(() => onAwakenLevels(() => setLv((x) => x + 1)), []);
  const [awakenFor, setAwakenFor] = useState(null);
  const toggle = (id) => {
    if (mark === 'awaken') {
      if (!owned.has(id)) toggleOwned(id);
      setAwakenFor(id);
    } else if (mark === 'wanted') toggleWanted(id);
    else toggleOwned(id);
  };

  // Upcoming Espers show only with beta info on, as on the other Tools pages.
  const beta = useShowBeta();
  const released = COLLECTION.filter((c) => !c.upcoming);
  const list = beta ? COLLECTION : released;
  const got = released.filter((c) => owned.has(c.id)).length;
  const picks = useMemo(
    () =>
      worthPulling(owned)
        .filter((x) => beta || !x.character.upcoming)
        .slice(0, 10),
    [owned, beta],
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const banners = useMemo(() => bannerVerdicts(owned, { beta }), [owned, beta, lv]);
  const shown =
    view === 'got'
      ? list.filter((c) => owned.has(c.id))
      : view === 'missing'
        ? list.filter((c) => !owned.has(c.id))
        : view === 'wanted'
          ? list.filter((c) => wanted.has(c.id))
          : list;
  const unsynced = [...fromBuilds].filter((id) => !owned.has(id));

  return (
    <section className="collection" aria-label={pullsOnly ? 'Worth pulling' : 'Esper collection'}>
      <div className="collection__head">
        <h3 className="mini-title">{pullsOnly ? 'Worth pulling' : 'Esper collection'}</h3>
        <span className="collection__count">
          <b>{got}</b> / {released.length} recruited
        </span>
      </div>
      {pullsOnly ? (
        <p className="muted small">
          Which banners suit your account and the missing Espers that fit best. It reads the Espers you’ve marked in the{' '}
          <a href="#collection">Esper collection</a>.
        </p>
      ) : (
        <p className="muted small">
          Tap the Espers you’ve recruited, or switch to Wanted and tap the ones you’d like to pull or build later (the
          Cartridge checker uses both). Kept in this browser only.
          {unsynced.length > 0 && (
            <>
              {' '}
              <button
                type="button"
                className="btn btn--quiet btn--small"
                onClick={() => update(new Set([...owned, ...fromBuilds]))}
              >
                Add {unsynced.length} from my builds
              </button>
            </>
          )}
        </p>
      )}
      {note && (
        <p className="small" role="status">
          {note}
        </p>
      )}
      {!pullsOnly && (
        <>
          <div className="chips collection__mark" role="group" aria-label="A tap marks">
            <span className="muted small">Tap marks</span>
            <button type="button" className="chip" aria-pressed={mark === 'owned'} onClick={() => setMark('owned')}>
              ✓ Recruited
            </button>
            <button type="button" className="chip" aria-pressed={mark === 'wanted'} onClick={() => setMark('wanted')}>
              ♥ Wanted
            </button>
            <button type="button" className="chip" aria-pressed={mark === 'awaken'} onClick={() => setMark('awaken')}>
              A0–A6 Awakenings
            </button>
          </div>
          {mark === 'awaken' &&
            (awakenFor && CHARACTER_BY_ID[awakenFor] ? (
              <div className="collection__awaken">
                <Portrait character={CHARACTER_BY_ID[awakenFor]} size="sm" />
                <div>
                  <b>{CHARACTER_BY_ID[awakenFor].name}</b>
                  <AwakenLevel id={awakenFor} name={CHARACTER_BY_ID[awakenFor].name} compact />
                </div>
              </div>
            ) : (
              <p className="small muted">Tap an Esper to set how many Awakenings they have.</p>
            ))}
          <div className="chips" role="group" aria-label="Show">
            {[
              ['all', 'All'],
              ['got', 'Recruited'],
              ['missing', 'Missing'],
              ['wanted', `Wanted${wanted.size ? ` (${wanted.size})` : ''}`],
            ].map(([id, label]) => (
              <button key={id} type="button" className="chip" aria-pressed={view === id} onClick={() => setView(id)}>
                {label}
              </button>
            ))}
          </div>
          <p className="small">
            Which to pull next? See <a href="#worth-pulling">Worth pulling</a>.
          </p>
        </>
      )}

      {view === 'pulls' && banners.length > 0 && (
        <section className="pullpanel" aria-labelledby="pullpanel-title">
          <p id="pullpanel-title" className="mini-title">
            Pull or skip <span>banners running now and announced</span>
          </p>
          <TagStyleSwitch />
          <ul>
            {banners.map(({ entry: e, pull, wait }) => (
              <li key={e.character.id}>
                <Portrait character={e.character} size="sm" />
                <div>
                  <b>{e.character.name}</b> <PullBadge pull={pull} />
                  <p className="small muted">
                    {availabilityLine(e.avail)}
                    {pull?.summary ? ` · ${pull.summary}` : pull?.why?.length ? ` · ${pull.why[0]}` : ''}
                  </p>
                  <PullDetails pull={pull} wait={wait} />
                  {owned.has(e.character.id) && (
                    <div className="pullpanel__aw">
                      <span className="small muted">Your Awakenings</span>
                      <AwakenLevel id={e.character.id} name={e.character.name} compact />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {got < 6 && <p className="small muted">Mark more of your Espers for a better read.</p>}
          <p className="small pullpanel__note">
            These verdicts are only a guide. If you like an Esper, pull for them anyway: their teammates can come later,
            and many teams work with standard, free or A-rank Espers, or ones still to come, not only reruns.
          </p>
        </section>
      )}
      {view === 'pulls' ? (
        picks.length ? (
          <ol className="collection__picks">
            {picks.map((p) => (
              <li key={p.character.id}>
                <button
                  type="button"
                  className="collection__tile is-missing"
                  onClick={() => toggleOwned(p.character.id)}
                  title="Tap once recruited"
                >
                  <Portrait character={p.character} size="md" />
                </button>
                <div>
                  <b>{p.character.name}</b>
                  <span className={`collection__how is-${p.how}`}>
                    {p.how === 'free' && EARNED_FROM[p.character.id]
                      ? `Free: from ${EARNED_FROM[p.character.id]}`
                      : HOW[p.how]}
                  </span>
                  <PullBadge pull={p.pull} />
                  <p className="small">
                    {p.teams.length > 0 &&
                      `Completes ${p.teams.length} recommended team${p.teams.length > 1 ? 's' : ''} with your Espers${
                        p.partners.length ? `, most with ${p.partners.slice(0, 3).map(shortName).join(', ')}` : ''
                      }.`}
                    {p.near.length > 0 &&
                      `${p.teams.length ? ' Also n' : 'N'}early completes ${p.near
                        .slice(0, 2)
                        .map((t) => t.name)
                        .join(', ')}${p.near.length > 2 ? ' and more' : ''} (one more Esper needed).`}
                  </p>
                  {availabilityLine(p.avail) && (
                    <p className={`small collection__when is-${p.avail.state}`}>{availabilityLine(p.avail)}</p>
                  )}
                  <PullDetails pull={p.pull} />
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="muted small">
            Tap the Espers you have first, and this lists the missing ones that fit your account best.
          </p>
        )
      ) : (
        <ul className="collection__grid">
          {shown.map((c) => {
            const has = owned.has(c.id);
            const want = wanted.has(c.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  className={`collection__tile${has ? ' is-got' : ' is-missing'}${want ? ' is-wanted' : ''}${c.upcoming ? ' is-soon' : ''}`}
                  aria-pressed={mark === 'wanted' ? want : mark === 'awaken' ? awakenFor === c.id : has}
                  onClick={() => toggle(c.id)}
                  title={
                    mark === 'wanted'
                      ? `${c.name}: ${want ? 'wanted (tap to undo)' : 'tap to mark as wanted'}`
                      : mark === 'awaken'
                        ? `${c.name}: set Awakenings`
                        : has
                          ? `${c.name}: recruited (tap to undo)`
                          : `${c.name}: tap once recruited`
                  }
                >
                  <Portrait character={c} size="md" />
                  {has && (
                    <span className="collection__tick" aria-hidden="true">
                      ✓
                    </span>
                  )}
                  {has && <span className="awaken-badge">A{awakenLevel(c.id)}</span>}
                  {want && (
                    <span className="collection__want" aria-label="Wanted">
                      ♥
                    </span>
                  )}
                  {c.upcoming && <span className="collection__soon">{c.version ?? 'Soon'}</span>}
                  <span className="collection__name">{shortName(c)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {view === 'pulls' && (
        <p className="muted small">
          Ranked by how many recommended teams they’d complete with Espers you have, then teams they’d be one Esper
          short of. Pull value also weighs how often their banner comes back (see a banner’s Why). Tap a portrait once
          you’ve recruited them.
        </p>
      )}
    </section>
  );
}
