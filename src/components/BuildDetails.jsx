// The Build tab's Detailed view pieces: full Arc and set text, every stat value
// on the recommended Cartridge and modules, the Console layout and the awakenings.
import { arcAccess } from '../data/arcs.js';
import { arcTextAt } from '../data/arcMix.js';
import { ARC_PASSIVES } from '../data/arcPassives.js';
import { AWAKENINGS } from '../data/awakenings.js';
import { COMMUNITY_BUILDS } from '../data/communityBuilds.js';
import { CHARACTER_CONSOLE, SHAPES } from '../data/console.js';
import { CARTRIDGE_BY_ID, isPercentStat } from '../data/gear.js';
import { cartPurpose } from '../lib/gearCompare.js';
import ArcPlayer from './ArcPlayer.jsx';
import CartridgeIcon from './CartridgeIcon.jsx';
import { MiniBoard } from './ConsolePage.jsx';
import RankBadge from './RankBadge.jsx';
import StatText from './StatText.jsx';
import { GearDetail } from './BuildView.jsx';

const num = (stat, v) => `${v.toLocaleString('en')}${isPercentStat(stat) ? '%' : ''}`;
const ROMAN = { 2: 'II', 3: 'III', 4: 'IV' };

/** Arcs with their stats, full passive (one copy) and what changes fully mixed. access: names for where an Arc comes from. */
export function ArcDetails({ character: c, arcs, free, access }) {
  const rated = Object.fromEntries(COMMUNITY_BUILDS[c.id]?.arcs ?? []);
  return (
    <div className="gdetails">
      {arcs.map((a) => {
        const p = ARC_PASSIVES[a.id];
        const text = (p && arcTextAt(a.id, p.text, 1)) ?? p?.text ?? [a.passive];
        return (
          <GearDetail
            key={a.id}
            art={<ArcPlayer arc={a} />}
            name={a.name}
            href={`#arc-${a.id}`}
            tags={
              <>
                <RankBadge rank={a.rarity} size={18} />
                {a.signature === c.id && <span className="fit-tag fit-tag--kit">Signature</span>}
                {free ? (
                  <span className="fit-tag fit-tag--free">Free</span>
                ) : (
                  arcAccess(a.id) && <span className="fit-tag">{access[arcAccess(a.id)]}</span>
                )}
              </>
            }
            facts={[
              ['ATK at Lv 80', a.atk],
              ['Second stat', a.sub],
              rated[a.id] != null && ['Team damage (community)', `${rated[a.id]}%`],
            ].filter(Boolean)}
          >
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
          </GearDetail>
        );
      })}
    </div>
  );
}

/** Cartridge sets with both bonuses and who they suit. */
export function CartDetails({ carts }) {
  return (
    <div className="gdetails">
      {carts.map((id, i) => {
        const cart = CARTRIDGE_BY_ID[id];
        return (
          <GearDetail
            key={id}
            art={<CartridgeIcon id={id} size={44} />}
            name={cart.name}
            tags={i === 0 && <span className="fit-tag fit-tag--kit">Best</span>}
          >
            <p>
              <span className="gdetail__k">2pc</span>
              <StatText>{cart.two}</StatText>
            </p>
            <p>
              <span className="gdetail__k">4pc</span>
              <StatText>{cart.four}</StatText>
            </p>
            <p className="muted">{cartPurpose(id)}</p>
          </GearDetail>
        );
      })}
    </div>
  );
}

/** What the recommended Cartridge and each module type give, fully levelled. */
export function StatValues({ best }) {
  const types = [...new Map(best.pieces.map((p) => [SHAPES[p.shape].type, p.stats])).entries()].sort(
    (a, b) => a[0] - b[0],
  );
  return (
    <div className="gdetails">
      <GearDetail
        name="Cartridge, S-rank +20"
        facts={[[`Main · ${best.cartStats.main.stat}`, num(best.cartStats.main.stat, best.cartStats.main.value)]]}
      >
        <table className="bview-table">
          <tbody>
            {best.cartStats.subs.map((s) => (
              <tr key={s.stat}>
                <th scope="row">{s.stat}</th>
                <td>{num(s.stat, s.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GearDetail>
      <GearDetail name="One module, S-rank Lv 20">
        <table className="bview-table">
          <thead>
            <tr>
              <th scope="col">Stat</th>
              {types.map(([t]) => (
                <th key={t} scope="col">
                  Type {ROMAN[t]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">ATK</th>
              {types.map(([t, s]) => (
                <td key={t}>{s.atk}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">HP</th>
              {types.map(([t, s]) => (
                <td key={t}>{s.hp.toLocaleString('en')}</td>
              ))}
            </tr>
            {(types[0]?.[1].subs ?? []).map((x, i) => (
              <tr key={x.stat}>
                <th scope="row">{x.stat}</th>
                {types.map(([t, s]) => (
                  <td key={t}>{s.subs[i] ? num(s.subs[i].stat, s.subs[i].value) : '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </GearDetail>
    </div>
  );
}

/** The suggested Console layout, drawn. */
export function ConsoleBoard({ character: c, best }) {
  const layout = CHARACTER_CONSOLE[c.id]?.layout;
  if (!layout) return null;
  return <MiniBoard layout={layout} pieces={best.pieces} cell={22} />;
}

/** What each awakening does, in the order to unlock them. */
export function AwakenDetails({ character: c, order }) {
  const list = order.map((id) => AWAKENINGS[c.id]?.find((w) => w.id === id)).filter(Boolean);
  if (!list.length) return null;
  return (
    <ol className="awaken-list">
      {list.map((w) => (
        <li key={w.id}>
          <span className="awaken-id">{w.id}</span>
          <span className="awaken-body">
            <b>{w.name}</b>
            <span>
              <StatText>{w.effect}</StatText>
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
