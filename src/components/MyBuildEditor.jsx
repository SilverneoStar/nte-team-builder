// The My build tab: a reader's own build for a character, saved in this browser.
import { awakenUnit } from '../data/characters.js';
import { useEffect, useMemo, useState } from 'react';
import { arcTag, arcsFor } from '../data/arcs.js';
import { CARTRIDGES, CARTRIDGE_BY_ID, cartridgesFor } from '../data/gear.js';
import { CHARACTER_CONSOLE, FREE_CELLS, setProgress, usedCells } from '../data/console.js';
import { suggestedBuild } from '../data/consoleBuilds.js';
import { bestBuild, fillGearValues, withBestModuleStats } from '../data/bestBuild.js';
import { AWAKENING_ORDER } from '../data/awakeningOrder.js';
import { AWAKENINGS, MAX_ARC_DUPES } from '../data/awakenings.js';
import { loadSavedConsoles } from '../lib/consoles.js';
import { emptyValues } from '../lib/checks.js';
import { loadMyBuilds, saveMyBuild } from '../lib/myBuilds.js';
import { loadoutOf } from '../lib/teamsReducer.js';
import CartStatsEditor, { FillValuesButton } from './CartStatsEditor.jsx';
import { fillCartValues } from '../data/cartValues.js';
import { suggestedCartStats } from '../data/consoleBuilds.js';
import CartridgeIcon from './CartridgeIcon.jsx';
import { MiniBoard } from './ConsolePage.jsx';
import ExportIcon from './ExportIcon.jsx';
import GearStats from './GearStats.jsx';
import BuildReview from './BuildReview.jsx';
import StatProgress from './StatProgress.jsx';
import AwakenChip from './AwakenChip.jsx';
import AwakenLevel, { useAwakenLevel } from './AwakenLevel.jsx';

const ALL_AWAKENINGS = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'];

/** A fresh "my build" for a character, copied from the recommended build. */
export function startingBuild(c) {
  const best = bestBuild(c);
  const rec = AWAKENING_ORDER[c.id]?.order ?? [];
  return {
    arc: best?.arc ?? arcsFor(c)[0]?.id ?? null,
    arcDupes: 0,
    cartridge: best?.cartridge ?? cartridgesFor(c)[0] ?? null,
    cartStats: best?.cartStats ?? { main: null, subs: [null, null, null, null] },
    pieces: best?.pieces ?? [],
    consoleFrom: 'suggested',
    awakeningOrder: [...rec, ...ALL_AWAKENINGS.filter((a) => !rec.includes(a))],
  };
}

/** The player's saved build for a character, or null. */
export const myBuildFor = (id) => loadMyBuilds()[id] ?? null;

// The player's own build for one character: Arc, Cartridge, Console and
// Awakening order, saved in this browser and shared as a build card.
export default function MyBuildEditor({ character: c, activeTeam, onShare }) {
  const [build, setBuild] = useState(() => myBuildFor(c.id) ?? startingBuild(c));
  const [saved, setSaved] = useState(() => Boolean(myBuildFor(c.id)));
  const [level] = useAwakenLevel(c.id);
  useEffect(() => {
    setBuild(myBuildFor(c.id) ?? startingBuild(c));
    setSaved(Boolean(myBuildFor(c.id)));
  }, [c.id]);

  const set = (patch) => {
    const next = { ...build, ...patch };
    setBuild(next);
    saveMyBuild(c.id, next);
    setSaved(true);
  };

  const layout = CHARACTER_CONSOLE[c.id]?.layout;
  const arcs = arcsFor(c);
  const recSets = cartridgesFor(c);
  const names = Object.fromEntries((AWAKENINGS[c.id] ?? []).map((w) => [w.id, w.name]));

  // Console sources: suggested for the chosen set, saved consoles on this grid,
  // or the one this character wears in the current team.
  const consoleOptions = useMemo(() => {
    const out = [];
    const sug = suggestedBuild(c.id, build.cartridge);
    if (sug)
      out.push({
        id: 'suggested',
        label: `Suggested for ${CARTRIDGE_BY_ID[sug.cartridge].name}`,
        pieces: sug.pieces,
        cartridge: sug.cartridge,
      });
    // A Console brought in from a build image or code (My Espers).
    if (build.consoleFrom === 'imported')
      out.push({ id: 'imported', label: 'Imported from a code or image', pieces: build.pieces });
    if (activeTeam?.members.includes(c.id)) {
      const lo = loadoutOf(activeTeam, c.id);
      if (lo.console?.length)
        out.push({
          id: 'team',
          label: `From team “${activeTeam.name}”`,
          pieces: lo.console,
          cartridge: lo.cartridge,
          cartStats: lo.cartStats,
        });
    }
    for (const b of loadSavedConsoles().filter((x) => x.layout === layout)) {
      out.push({
        id: `saved:${b.id}`,
        label: `Saved: ${b.name}`,
        pieces: b.pieces,
        cartridge: b.cartridge,
        cartStats: b.cartStats,
      });
    }
    return out;
  }, [c.id, build.cartridge, build.consoleFrom, build.pieces, activeTeam, layout]);

  function pickConsole(id) {
    if (id === 'none') return set({ consoleFrom: 'none', pieces: [] });
    const o = consoleOptions.find((x) => x.id === id);
    if (!o) return;
    const patch = { consoleFrom: id, pieces: o.pieces };
    if (id === 'suggested') patch.pieces = withBestModuleStats(c, o.pieces, build.cartridge);
    if (o.cartStats && (o.cartStats.main || o.cartStats.subs?.some(Boolean))) patch.cartStats = o.cartStats;
    if (o.cartridge && id !== 'suggested') patch.cartridge = o.cartridge;
    set(patch);
  }

  function pickCartridge(id) {
    const patch = { cartridge: id || null };
    // Keep the suggested layout in step with the set.
    if (build.consoleFrom === 'suggested') {
      const sug = suggestedBuild(c.id, id);
      patch.pieces = withBestModuleStats(c, sug?.pieces ?? [], id);
    }
    set(patch);
  }

  const move = (i, dir) => {
    const order = [...build.awakeningOrder];
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    set({ awakeningOrder: order });
  };

  const prog = build.cartridge ? setProgress(build.cartridge, build.pieces) : null;

  return (
    <section className="mybuild" aria-labelledby="mybuild-title">
      <div className="mybuild__head">
        <h3 id="mybuild-title" className="mini-title">
          Your build <span>{saved ? 'saved in this browser' : 'starts from the recommended build'}</span>
        </h3>
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => {
            saveMyBuild(c.id, null);
            setBuild(startingBuild(c));
            setSaved(false);
          }}
        >
          Reset to recommended
        </button>
      </div>

      <div className="mybuild__grid">
        <label className="mybuild__field">
          <span>Arc</span>
          <select id="mybuild-arc" value={build.arc ?? ''} onChange={(e) => set({ arc: e.target.value || null })}>
            <option value="">No Arc</option>
            {arcs.map((a) => {
              const tag = arcTag(a, c);
              return (
                <option key={a.id} value={a.id}>
                  {a.name}
                  {tag ? ` (${tag === 'sig' ? 'Sig' : 'Rec'})` : ''} · {a.rarity}
                </option>
              );
            })}
          </select>
        </label>
        <label className="mybuild__field mybuild__field--short">
          <span>Arc copies</span>
          <select
            id="mybuild-arc-dupes"
            value={build.arcDupes ?? 0}
            onChange={(e) => set({ arcDupes: Number(e.target.value) })}
            disabled={!build.arc}
          >
            {Array.from({ length: MAX_ARC_DUPES + 1 }, (_, n) => (
              <option key={n} value={n}>
                {n === 0
                  ? '1 copy (base)'
                  : n === MAX_ARC_DUPES
                    ? `+${n} duplicates (max)`
                    : `+${n} duplicate${n > 1 ? 's' : ''}`}
              </option>
            ))}
          </select>
        </label>
        <label className="mybuild__field">
          <span>Cartridge set</span>
          <select id="mybuild-cart" value={build.cartridge ?? ''} onChange={(e) => pickCartridge(e.target.value)}>
            <option value="">No set</option>
            <optgroup label="Recommended">
              {recSets.map((id) => (
                <option key={id} value={id}>
                  {CARTRIDGE_BY_ID[id].name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Other sets">
              {CARTRIDGES.filter((x) => !recSets.includes(x.id)).map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        {layout && (
          <label className="mybuild__field">
            <span>Console build</span>
            <select
              id="mybuild-console"
              value={build.consoleFrom ?? 'suggested'}
              onChange={(e) => pickConsole(e.target.value)}
            >
              <option value="none">No console</option>
              {consoleOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {layout && (
        <div className="console-summary mybuild__console">
          <MiniBoard layout={layout} pieces={build.pieces} cell={11} />
          <div className="console-summary__body">
            <span>
              <b>{usedCells(build.pieces)}</b> / {FREE_CELLS} cells · {build.pieces.length} modules
            </span>
            {prog && (
              <span className="muted small">
                {build.cartridge && <CartridgeIcon id={build.cartridge} size={16} />}{' '}
                {CARTRIDGE_BY_ID[build.cartridge].name}: {Math.min(prog.count, 4)} / 4 set shapes
              </span>
            )}
            <a className="btn btn--quiet console-summary__link" href={`#console-${c.id}`}>
              Build or save a console
            </a>
          </div>
        </div>
      )}

      <div className="cstats-head mybuild__sub">
        <p className="mini-title">
          Cartridge stats <span>1 main · 4 sub</span>
        </p>
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => set({ cartStats: fillCartValues(build.cartStats, suggestedCartStats(c, build.cartridge)) })}
        >
          Use suggested stats
        </button>
        <FillValuesButton empty={emptyValues(build).length > 0} onFill={() => set(fillGearValues(c, build))} />
      </div>
      <CartStatsEditor
        fillButton={false}
        value={build.cartStats}
        onChange={(v) => set({ cartStats: v })}
        character={c}
        cartridge={build.cartridge}
        idPrefix="mb"
      />

      <GearStats
        character={c}
        gear={{ arc: build.arc, cartStats: build.cartStats, pieces: build.pieces, cartridge: build.cartridge }}
        title="Stats with your build"
      />

      <StatProgress character={c} build={build} />

      <BuildReview characterId={c.id} build={build} onFill={() => set(fillGearValues(c, build))} />

      <p className="mini-title mybuild__sub">
        Awakenings unlocked{' '}
        <span>
          A{level} ·{' '}
          {level === 0
            ? c.id === 'zero'
              ? 'none yet'
              : 'one copy'
            : `${level} ${awakenUnit(c.id)}${level > 1 ? 's' : ''}`}
        </span>
      </p>
      <AwakenLevel id={c.id} name={c.name} />
      <p className="mini-title mybuild__sub">
        Awakening order{' '}
        <span>
          the first {level || 'none'} {level === 1 ? 'is' : 'are'} unlocked · use the arrows to reorder
        </span>
      </p>
      <ol className="awaken-chain awaken-chain--edit" aria-label="Your Awakening order">
        {build.awakeningOrder.map((id, i) => (
          <li key={id} className={i < level ? 'is-on' : 'is-locked'}>
            {i > 0 && (
              <span className="awaken-chain__arrow" aria-hidden="true">
                →
              </span>
            )}
            <span className="awaken-edit">
              <AwakenChip character={c.id} id={id} first={i === 0} title={names[id] ?? id} />
              <span className="awaken-edit__moves">
                <button type="button" aria-label={`Move ${id} earlier`} disabled={i === 0} onClick={() => move(i, -1)}>
                  ‹
                </button>
                <button
                  type="button"
                  aria-label={`Move ${id} later`}
                  disabled={i === build.awakeningOrder.length - 1}
                  onClick={() => move(i, 1)}
                >
                  ›
                </button>
              </span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mybuild__actions">
        <button type="button" className="btn" onClick={() => onShare(build)}>
          <ExportIcon />
          Export my build
        </button>
      </div>
    </section>
  );
}

/** Build data for the card renderer from a saved "my build". */
export function myBuildCurrent(build) {
  return {
    arc: build.arc,
    arcDupes: build.arcDupes,
    cartridge: build.cartridge,
    cartStats: build.cartStats,
    pieces: build.pieces,
    awakeningOrder: build.awakeningOrder,
  };
}
