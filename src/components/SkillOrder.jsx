// Which skills to level first (data/skillPriority.js): the skills' icons in
// order, → between steps and = between skills of equal value.
import { Fragment } from 'react';
import { SKILL_PRIORITY } from '../data/skillPriority.js';
import SkillIcon from './SkillIcon.jsx';

export const SKILL = {
  B: ['basic', 'Basic'],
  S: ['redirect', 'Redirect'],
  U: ['ultimate', 'Ultimate'],
  P: ['support', 'Support'],
  X: ['p1', 'Passives'],
};

// One order as a row of icons.
function Chain({ character, tiers, label }) {
  return (
    <ol className="skill-order" aria-label={label}>
      {tiers.map((tier, i) => (
        <li key={tier.join('')} className={i === 0 ? 'is-first' : undefined}>
          {i > 0 && (
            <span className="skill-order__sep" aria-hidden="true">
              →
            </span>
          )}
          {tier.map((k, j) => (
            <Fragment key={k}>
              {j > 0 && <span className="skill-order__sep">=</span>}
              <span className="skill-order__skill">
                <SkillIcon character={character} k={SKILL[k][0]} size={40} placeholder />
                <span>{SKILL[k][1]}</span>
              </span>
            </Fragment>
          ))}
        </li>
      ))}
    </ol>
  );
}

// An Esper's skill level-up priority, with the reason and a second order when
// they have one.
export default function SkillOrder({ character }) {
  const sp = SKILL_PRIORITY[character.id];
  if (!sp) return null;
  return (
    <>
      <Chain character={character.id} tiers={sp.tiers} label="Skill level-up priority" />
      {sp.note && <p className="muted small">{sp.note}</p>}
      {sp.alt && (
        <>
          <p className="skill-order__alt">{sp.alt.label}</p>
          <Chain character={character.id} tiers={sp.alt.tiers} label={`Skill level-up priority: ${sp.alt.label}`} />
        </>
      )}
    </>
  );
}
