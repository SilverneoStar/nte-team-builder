import { useMemo } from 'react';
import { CHARACTERS, CHARACTER_BY_ID } from '../data/characters.js';
import { CHARACTER_CONSOLE } from '../data/console.js';
import { useShowBeta } from '../lib/betaInfo.js';
import { navigate } from '../lib/route.js';
import GearCompare from './GearCompare.jsx';
import CompareTool from './CompareTool.jsx';
import DamageSim from './DamageSim.jsx';
import MatchaPeek from './MatchaPeek.jsx';
import Portrait from './Portrait.jsx';
import Inventory from './Inventory.jsx';
import ToolSwitch from './ToolSwitch.jsx';
import CartridgeChecker from './CartridgeChecker.jsx';
import EsperCollection from './EsperCollection.jsx';
import PullCalculator, { PullSimulator } from './PullCalculator.jsx';

// Tools: bigger helpers that would crowd an Esper's page. Compare gear (two Arc
// + Cartridge picks on one Esper; #tools-<id> opens it on that Esper), the
// Cartridge checker (#cartridge-checker) and the Esper collection (#collection).
export default function ToolsPage({ characterId, tool }) {
  const showBeta = useShowBeta();
  const list = useMemo(
    () =>
      CHARACTERS.filter((c) => CHARACTER_CONSOLE[c.id] && (!c.upcoming || showBeta)).sort((x, y) =>
        x.name.localeCompare(y.name),
      ),
    [showBeta],
  );
  const c = list.find((x) => x.id === characterId) ?? null;
  return (
    <div className="page">
      <header className="page__head page__head--peek">
        <MatchaPeek />
        <h2 className="page__title">Tools</h2>
        <p className="muted">Helpers for planning gear, farming and pulls, kept here so Esper pages stay tidy.</p>
        <ToolSwitch
          current={
            tool === 'damage'
              ? 'damage-sim'
              : tool === 'collection'
                ? 'collection'
                : tool === 'cartridges'
                  ? 'cartridge-checker'
                  : tool === 'pulls'
                    ? 'pull-calculator'
                    : tool === 'sim'
                      ? 'pull-simulator'
                      : tool === 'inventory'
                        ? 'inventory'
                        : tool === 'worth'
                          ? 'worth-pulling'
                          : tool === 'compare'
                            ? 'compare'
                            : 'tools'
          }
        />
      </header>
      {tool === 'damage' && <DamageSim />}
      {tool === 'compare' && <CompareTool />}
      {tool === 'collection' && <EsperCollection />}
      {tool === 'inventory' && <Inventory />}
      {tool === 'worth' && <EsperCollection key="worth" mode="pulls" />}
      {tool === 'cartridges' && <CartridgeChecker />}
      {tool === 'pulls' && <PullCalculator />}
      {tool === 'sim' && <PullSimulator />}
      {!tool && (
        <section className="tool">
          <h3 className="mini-title">Compare gear</h3>
          <p className="muted small">
            Pick an Esper, then two Arc and Cartridge set combinations to see which suits them better: a fit score,
            in-combat stats and what each piece turns on.
          </p>
          <label className="tool__agent">
            {c ? <Portrait character={c} size="sm" /> : <span className="tool__agent-empty" aria-hidden="true" />}
            <span className="setcmp__field">
              <span>Esper</span>
              <select
                value={c?.id ?? ''}
                onChange={(e) => navigate(e.target.value ? `tools-${e.target.value}` : 'tools')}
              >
                <option value="">Pick an Esper</option>
                {list.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </span>
            {c && (
              <a className="muted small tool__link" href={`#character-${c.id}`}>
                {c.name}’s page →
              </a>
            )}
          </label>
          {c && <GearCompare key={c.id} character={CHARACTER_BY_ID[c.id]} />}
        </section>
      )}
    </div>
  );
}
