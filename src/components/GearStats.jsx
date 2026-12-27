// Stat totals for a character with their gear on, base → total, at a chosen level.
import { useState } from 'react';
import { cycleGain } from '../lib/damage.js';
import { computeStats } from '../lib/statCalc.js';
import { LEVEL_STEPS } from '../data/levelStats.js';
import { formatStat } from '../data/gear.js';
import { fmt } from '../lib/format.js';
import { BOOT_CAMP, SCREEN_PASSIVE, FURNITURE_MAX, STAT_FURNITURE } from '../data/maxStats.js';
import { bondStat } from '../data/bond.js';
import { accountStats, setAccountBonus, setFurnitureOn, useAccountBonus } from '../lib/accountBonus.js';

const NAMES = { 'DMG%': 'DMG Bonus' };
const show = (row, v) => (row.pct ? `${Number.isInteger(v) ? v : v.toFixed(1)}%` : fmt(v));

// Stats with the chosen gear.
export default function GearStats({ character: c, gear, title = 'Stats with this gear' }) {
  const [level, setLevel] = useState('80');
  const account = useAccountBonus();
  if (c.upcoming) return null;
  const bond = bondStat(c.id);
  const passive = SCREEN_PASSIVE[c.id];
  const on =
    Number(account.furnitureOn && Object.values(account.furniture).some(Boolean)) +
    Number(!!bond && account.bond.includes(c.id)) +
    Number(!!passive && account.passive) +
    Number(account.camp > 0);
  const s = computeStats(c, gear, level, { extra: accountStats(c.id, account) });
  if (!s)
    return (
      <section className="gear-totals" aria-label={title}>
        <p className="mini-title">{title}</p>
        <p className="muted small">
          {c.name}’s base HP, ATK and DEF aren’t on the site yet, so the totals can’t be worked out. They’ll show here
          once they’re added.
        </p>
      </section>
    );
  const ci = s.rows.find((r) => r.stat === 'Cycle Intensity')?.total;
  const cycle = ci ? cycleGain(ci) : null;
  return (
    <section className="gear-totals" aria-label={title}>
      <div className="gear-totals__head">
        <p className="mini-title">
          {title} <span>base ATK includes the Arc</span>
        </p>
        <label className="gear-totals__level">
          <span>Level</span>
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {LEVEL_STEPS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
      </div>
      <details className="gear-totals__account">
        <summary>
          Account bonuses <span className="muted">{on ? `${on} counted` : 'none counted'}</span>
        </summary>
        <label className="gear-totals__ability">
          <input type="checkbox" checked={account.furnitureOn} onChange={(e) => setFurnitureOn(e.target.checked)} />
          <span>
            Furniture stats <span className="muted small">up to ATK +20, DEF +30, CRIT DMG +4%</span>
          </span>
        </label>
        {account.furnitureOn && (
          <div className="gear-totals__sub">
            {STAT_FURNITURE.map((f) => (
              <label key={f.id} className="gear-totals__level gear-totals__furniture">
                <span>
                  {f.name} <span className="muted small">{f.stat}</span>
                </span>
                <select
                  value={account.furniture[f.id]}
                  onChange={(e) =>
                    setAccountBonus({ furniture: { ...account.furniture, [f.id]: Number(e.target.value) } })
                  }
                >
                  <option value={0}>None</option>
                  {Array.from({ length: FURNITURE_MAX }, (_, i) => (
                    <option key={i} value={i + 1}>
                      Lv {i + 1} · {formatStat(f.stat, Math.round(f.step * (i + 1) * 10) / 10)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <p className="muted small">
              Anomaly Furniture in your homes. Lv {FURNITURE_MAX} needs Skyview Halls for the first two and Golden
              Capital for Resting Boxer.
            </p>
          </div>
        )}
        {bond && (
          <label className="gear-totals__ability">
            <input
              type="checkbox"
              checked={account.bond.includes(c.id)}
              onChange={(e) =>
                setAccountBonus({
                  bond: e.target.checked ? [...account.bond, c.id] : account.bond.filter((x) => x !== c.id),
                })
              }
            />
            <span>
              {c.name} is at Bond Lv 10 <span className="muted small">{bond}</span>
            </span>
          </label>
        )}
        {passive && (
          <label className="gear-totals__ability">
            <input
              type="checkbox"
              checked={account.passive}
              onChange={(e) => setAccountBonus({ passive: e.target.checked })}
            />
            <span>
              {passive.name} unlocked{' '}
              <span className="muted small">
                {Object.entries(passive.stats)
                  .map(([st, v]) => formatStat(st, v))
                  .join(', ')}
              </span>
            </span>
          </label>
        )}
        <label className="gear-totals__level">
          <span>Puka Boot Camp level</span>
          <select value={account.camp} onChange={(e) => setAccountBonus({ camp: Number(e.target.value) })}>
            <option value={0}>None</option>
            {BOOT_CAMP.map((_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
        <p className="muted small">Remembered on this device and used for every Esper.</p>
      </details>
      <table className="gear-totals__table">
        <thead>
          <tr>
            <th scope="col">Stat</th>
            <th scope="col">Base</th>
            <th scope="col">With gear</th>
          </tr>
        </thead>
        <tbody>
          {s.rows.map((r) => {
            const up = r.total - r.base;
            return (
              <tr key={r.stat} className={up ? undefined : 'is-same'}>
                <th scope="row">{NAMES[r.stat] ?? r.stat.replace(/%$/, '')}</th>
                <td>{show(r, r.base)}</td>
                <td>
                  <b>{show(r, r.total)}</b>
                  {up > 0 && <span className="gear-totals__up">+{show(r, Math.round(up * 100) / 100)}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {s.other.length > 0 && (
        <p className="muted small">Also: {s.other.map((o) => formatStat(o.stat, o.value)).join(' · ')}</p>
      )}
      {cycle && (
        <p className="muted small">
          Cycle Intensity {fmt(ci)}: Blossom, Scorch and Nova deal {Math.round((cycle.damage - 1) * 100)}% more DMG, and
          Stain and Hexed add {Math.round(cycle.stain)}% instead of 20%.
        </p>
      )}
      <p className="muted small">Conditional bonuses (Arc passives, 4-piece set effects) aren’t counted.</p>
    </section>
  );
}
