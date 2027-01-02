# NTE Team Builder

An unofficial, fan-made team planner for **Neverness to Everness (NTE)**.

Plan squads, browse every character, see which elemental reactions they trigger on the Esper Cycle, and share teams with a short code. Works in any modern browser on desktop and mobile, with no account or installation.

> NTE Team Builder is not affiliated with, endorsed by, or sponsored by Hotta Studio or Perfect World Games. See [Legal](#legal).

## Features

- **Multiple saved teams.** Create, rename, duplicate and delete as many four-character teams as you need. Characters already used in another team are flagged, which helps when planning two-team endgame content.
- **Loadouts.** Equip each team member with an Arc (filtered to their Arc type, signature Arcs marked), a Cartridge set with its 2- and 4-piece bonuses, and a Console build: the suggested layout for that character or one you saved in the Console tab, including the Cartridge's main and sub stats. Arc and Cartridge stats are added up as Bonus stats on the team image. Loadouts are saved per team.
- **Resonance.** R3 and R6 light up when 3 and 6 awakenings are on; click either to read its effect. Character pages list both.
- **Duplicates and awakenings.** Set how many duplicates each team member has (0 to 6) and turn on any awakenings up to that number, in any order. Arcs track duplicate copies too (up to +4). Character pages list all six awakenings.
- **Multi-role characters.** Characters list every role they cover, such as Hotori as Buff and Damage, and role coverage counts all of them.
- **Live synergy analysis.** An interactive Esper Cycle diagram highlights every pair and trio reaction the team can trigger, alongside role coverage and composition warnings.
- **Roster with smart hints.** Filter by element, role and rank. Each character card shows which new reactions it would add to the current team.
- **Community presets.** Load well-known team archetypes as a starting point.
- **Team images.** Export any team as a 1200×675 card with portraits, gear and reactions, then save it, copy it to the clipboard, or share it from a phone.
- **Console planner.** Each character's 5×5 Console grid with its blocked cells. Place Type II, III and IV modules, see Cartridge set progress (2 and 4 matching modules) and the character's per-module bonus, enter each module's stats (flat HP and ATK main stats plus 4 sub stats) and the Cartridge's main and sub stats, see the combined totals, start from a suggested build, save layouts and equip them on any team member with the same grid.
- **Team codes.** Every exported card carries a card code of four 5-character groups that rebuilds the team, duplicate counts, Arcs, Arc copies and Cartridge sets. Console codes (usually 4–5 groups of 5) share a Console build on its own: grid layout, Cartridge set and Cartridge stats. Link codes (`#nte1~…`) carry the team and its name and import automatically when opened.
- **Character index.** A sortable, filterable table of every Esper with rank, element, role, Arc type and base stats. Each character has a detail view with faction, Esper ability, reactions and featured teams.
- **Arcs.** All Arcs with tabs for each Arc type (Solid, Liquid, Gas, Plasma, Condensate), rank filter, search, and the characters each Arc is the signature of or recommended for.
- **Ascension planner.** Each character page lists the materials to raise their level cap, with a from/to range and a per-ascension breakdown.
- **Achievements tracker.** Every in-game achievement, grouped by category (the list grows with game updates), filterable by tier (Bronze, Silver, Gold, Hidden) and progress, sortable, and searchable. Tick them off as you go; progress is saved in your browser. Hidden achievements keep their requirement covered until you choose to reveal it.
- **Glossary.** Searchable definitions of game terms, from the Esper Cycle and reactions to Arcs, the Console and endgame modes.
- **Display size.** Scales automatically on large screens, with a manual size picker (90% to 140%) saved per browser.
- **Light and dark themes**, following your system setting. Element colours match the in-game Esper Cycle.

## Reaction model

The six elements form a ring: Cosmos, Anima, Incantation, Chaos, Psyche and Lakshana. Each element reacts with its two neighbours:

| Elements | Reaction | Type |
| --- | --- | --- |
| Cosmos + Anima | Blossom | Amplify |
| Anima + Incantation | Hexed | Weaken |
| Incantation + Chaos | Scorch | Amplify |
| Chaos + Psyche | Nova | Control |
| Psyche + Lakshana | Stain | Weaken |
| Lakshana + Cosmos | Remora | Control |
| Lakshana + Cosmos + Anima | Charge | Trio |
| Incantation + Chaos + Psyche | Discord | Trio |

The model is validated against published community team compositions. Game data is compiled from public community sources and may lag behind new patches; corrections are welcome via [issues](https://github.com/SilverneoStar/nte-team-builder/issues).

## Running locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev        # development server
npm run build      # production build in dist/
```

Use `npm run dev -- --host` to open the development server from a phone on the same network.

## Deployment

Every push to `main` is built and published to GitHub Pages by `.github/workflows/deploy.yml`.

## Simple, Standard and Detailed

Three ways to read the Build and Skills tabs and the Arcs page: Simple is the short version, Standard the usual page, Detailed every effect and number. Builds, gear lists and skills each remember their own choice in the browser. All three read the same data, so a change only needs making once. See `src/components/BuildView.jsx`.

## Accessibility

- Pages are checked with axe-core in light and dark, on phone and computer sizes. Use `--accent-ink`, not `--accent`, for accent-coloured words.
- `src/lib/a11y.js`: `usePageFocus` (title and focus follow the page) and `useDialog` (keyboard stays in a pop-up, Escape closes it). Use `useDialog` for any new pop-up.
- `src/components/Fold.jsx`: `Fold` and `FoldGroups` for collapsible sections; what's open is remembered in the browser.

## Project structure

```
src/
  data/          game data: elements, characters, Arcs, Cartridges, presets, glossary
  lib/           team analysis, state, routing, share codes, storage
  components/    React UI components
  App.jsx        application shell
  styles.css     styles and theme tokens
public/
  characters/    optional character portraits (see the README in that folder)
```

Game rules and data live in `src/data` and `src/lib`, independent of the UI.

### Updating the roster

Add or edit entries in `src/data/characters.js`:

```js
{ id: 'example', name: 'Example', rarity: 'S', element: 'cosmos', role: 'Damage' },
```

Characters marked `upcoming: true` appear only when the "Show upcoming" filter is enabled.

## Privacy

The app has no backend, accounts, analytics or tracking. Teams are stored only in your browser's local storage and never leave your device unless you share a team code yourself. Fonts are served by Google Fonts.

## Legal

**Unofficial fan project.** NTE Team Builder is a free, non-commercial fan project. It is not affiliated with, endorsed by, or sponsored by Hotta Studio, Perfect World Games or any of their affiliates.

**Trademarks and game content.** *Neverness to Everness*, *NTE*, and all related names, characters, artwork and other game content are trademarks or copyrighted material of their respective owners. They are referenced here for identification and informational purposes only, and all rights remain with their owners.

**Artwork.** Element symbols and placeholder portraits in this project are original. Cortado, the site mascot, and his sister Matcha are original artwork licensed separately under [CC BY-NC-ND 4.0](LICENSE-ARTWORK.md): share them unchanged with credit, but don't edit them, remove the watermark or use them commercially. Non-commercial fan art is welcome, with credit. Any official artwork added to the project is used only where its publisher has made it available for free public or fan use, under that publisher's terms, and is not covered by this repository's license.

**No monetisation.** The project carries no advertising, paid features or donations and will not be monetised.

**Removal requests.** Rights holders who would like any content changed or removed can [open an issue](https://github.com/SilverneoStar/nte-team-builder/issues). Requests will be handled promptly.

See [NOTICE.md](NOTICE.md) for full attribution.

## License

The source code is released under the [MIT License](LICENSE). The license covers this project's original code only; it grants no rights to third-party game content, trademarks or artwork.

Cortado, Matcha and all their stickers and images are licensed under [CC BY-NC-ND 4.0](LICENSE-ARTWORK.md), not the MIT License.

## Sources

Every outside source and the files it feeds are listed in [SOURCES.md](SOURCES.md). When you add information from a new source, add it there in the same commit, so it can be found and removed if the source asks.
