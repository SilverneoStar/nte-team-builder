// "What to press": the short version of how to play one Esper, or a whole team.
import { CHARACTER_BY_ID } from '../data/characters.js';
import { PRESS, PRESS_KEY } from '../data/press.js';
import Fold from './Fold.jsx';
import Plain, { ButtonChanges } from './Plain.jsx';
import Portrait from './Portrait.jsx';

const kind = (b) => (/swap/i.test(b) ? 'swap' : /Ultimate/.test(b) ? 'ult' : /Redirect/.test(b) ? 'skill' : 'atk');

function Steps({ id }) {
  return (
    <ol className="press__steps">
      {PRESS[id].steps.map(([button, what], i) => (
        <li key={i} className={`press__step press__step--${kind(button)}`}>
          <b>{button}</b>
          {what && (
            <span>
              <Plain id={id}>{what}</Plain>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

const Key = () => (
  <p className="press__key muted small">
    {PRESS_KEY.map(([k, v]) => (
      <span key={k}>
        <b>{k}:</b> {v}
      </span>
    ))}
  </p>
);

export default function PressCard({ character: c }) {
  const p = PRESS[c.id];
  if (!p) return null;
  return (
    <section className="press">
      <h3 className="mini-title">What to press</h3>
      <p className="press__job">{p.job}</p>
      <Steps id={c.id} />
      {p.after && (
        <p>
          <Plain id={c.id}>{p.after}</Plain>
        </p>
      )}
      <p className="press__remember">
        <b>If you remember one thing:</b> <Plain id={c.id}>{p.remember}</Plain>
      </p>
      <ButtonChanges character={c} />
      <Key />
    </section>
  );
}

// Healers and shields first, then buffs, and the damage dealers last.
const ORDER = ['Survival', 'Buff', 'Damage'];

/** The same for a team, in the order they usually come in. */
export function TeamPress({ members }) {
  const team = members
    .filter((id) => id && PRESS[id])
    .map((id) => CHARACTER_BY_ID[id])
    .sort((a, b) => ORDER.indexOf(a.roles[0]) - ORDER.indexOf(b.roles[0]));
  if (!team.length) return null;
  return (
    <Fold
      id="team-press"
      as="h2"
      title="What to press"
      sub="How to play this team"
      defaultOpen={window.matchMedia('(min-width: 960px)').matches}
    >
      <div className="teampress">
        <p className="muted small">
          Healing and buffs first, damage last. It’s a starting point: swap the order around for the reaction you want.
        </p>
        <ol className="teampress__list">
          {team.map((c) => (
            <li key={c.id} className="teampress__row">
              <a className="teampress__who" href={`#character-${c.id}`}>
                <Portrait character={c} />
                <span>
                  <b>{c.name}</b>
                  <span className="muted small">{PRESS[c.id].job}</span>
                </span>
              </a>
              <Steps id={c.id} />
            </li>
          ))}
        </ol>
        <Key />
      </div>
    </Fold>
  );
}
