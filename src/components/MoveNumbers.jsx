// The Skills tab's Detailed view: what each move hits for. Loaded only when
// opened, as the numbers belong to the damage sim.
import { MOVES } from '../data/moves.js';
import Plain from './Plain.jsx';

const OF = { def: 'DEF', hp: 'Max HP' };
const pct = (v) => `${(+v.toFixed(1)).toLocaleString('en')}%`;

export default function MoveNumbers({ id, name }) {
  const kit = MOVES[id];
  if (!kit) return <p className="muted small">{name}’s damage numbers aren’t on the site yet.</p>;
  return (
    <>
      <table className="bview-table moves-table">
        <thead>
          <tr>
            <th scope="col">Move</th>
            <th scope="col">Damage</th>
          </tr>
        </thead>
        <tbody>
          {kit.moves.map(([key, press, does, ratio, , , o = {}]) => (
            <tr key={key}>
              <th scope="row">
                {press}
                <span className="moves-table__what">
                  <Plain id={id}>{does}</Plain>
                </span>
              </th>
              <td>
                {o.flat
                  ? `${Math.round(o.flat).toLocaleString('en')} from ${o.from}`
                  : `${pct(ratio + (o.mental ?? 0))} of ${OF[o.by] ?? 'ATK'}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        All hits together at skill Lv 10, before crit, bonuses and enemy DEF.{' '}
        <a href="#damage-sim">Try them with your stats in the Damage sim →</a>
      </p>
    </>
  );
}
