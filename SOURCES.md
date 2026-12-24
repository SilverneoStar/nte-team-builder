# Sources

Every outside source this site's information comes from, and exactly which files use it, so anything taken from one source can be found and changed or removed if that source asks. Game data is factual information; texts are short summaries written for this site, not copied wording. Each data file also names its sources in its header comment.

**Rule for changes:** whenever information from a new source is added, list the source here in the same commit, with the files it went into. To remove a source's information, change or delete the entries in the files listed under it.

## Official (Hotta Studio / Perfect World Games)

| Source | What it gave | Files |
| --- | --- | --- |
| Neverness to Everness (the game itself: in-game screens and text, many shared by the project owner) | Level 80 stats, Esper Cycle reactions, shops and Selection boxes, Hunter's Crucible scoring, official redeem codes, Console bonuses, the rule that a 4-piece needs four different shapes, glossary icons | `src/data/maxStats.js`, `src/data/elements.js`, `src/data/substitutes.js`, `src/data/crucible.js`, `src/data/console.js`, `src/data/glossaryIcons.js`, `src/data/arcPassives.js` (Far Side of the Moon), `src/data/news.js` |
| Official preview streams, recap images and patch notes (1.3 to 1.6) | Versions, dates, new characters, skills, ascension materials, glossary places | `src/data/news.js`, `src/data/characters.js`, `src/data/skills.js`, `src/data/ascension.js`, `src/data/arcs.js` (banner names), `src/data/glossary.js` |
| [Official Version 1.6 update notice](https://nte.perfectworld.com/en/article/news/gamenews/20261221/265734.html) (Dec 21, 2026) | Compensation, event dates, board line-ups, unlock conditions, prices, new features | `src/data/news.js`, `src/components/PullCalculator.jsx` |
| Official art and icons | Character portraits, element, role, Arc type, Cartridge and material icons | `public/characters/`, `public/icons/`, `src/lib/portraits.js` |
| Official soundtrack on YouTube | Tea Room music (played in YouTube's own player, nothing copied) | `public/music/playlist.txt`, `src/components/MusicRoom.jsx` |
| Taygedo's official design, from the official NTE character introduction image ([ntevmg.perfectworld.com](https://ntevmg.perfectworld.com/webops/nte/Taygedo_EN-951x480.jpg)) | The light theme's colours: his cream pixel face (page), CRT-screen teal (nav, tabs, headings, bands), orange jacket (accent) and charcoal TV body (filters). Only colours were taken; no picture is used | `src/styles.css` (light theme palette from Taygedo block) |
| Design references: screenshots of the official Neverness to Everness site's New Character and New Content pages, shared by the project owner (Dec 2026) | Shapes and lettering style only (condensed titles, white frames, segmented bar); no artwork or code copied | `src/frames.css` |

## Community sites and guides

| Source | What it gave | Files |
| --- | --- | --- |
| [Icy Veins](https://www.icy-veins.com/neverness-to-everness/) | Character lists, skill and profile pages, Arc and material pages, item database, Console Tool data, build guides (awakening order, skill priority), team pages, Time Bandit heist; Nitsa's kit, awakenings, build and teams (1.6); rotations and Arc rankings re-read for every Esper (Dec 23, 2026); 1.6 tier list (Dec 2026) | `src/data/tiers.js`, `src/data/characters.js`, `src/data/skills.js`, `src/data/passives.js`, `src/data/arcs.js`, `src/data/arcMaterials.js`, `src/data/arcPassives.js`, `src/data/arcMix.js`, `src/data/items.js`, `src/data/bond.js`, `src/data/console.js`, `src/data/awakenings.js`, `src/data/awakeningOrder.js`, `src/data/skillPriority.js`, `src/data/ascension.js`, `src/data/presets.js`, `src/data/glossary.js`, `src/data/endgame.js`, `src/data/playstyle.js` |
| [GameWith](https://gamewith.ai) | Skill pages, Arc pages (default and max mixing), best Arcs per character, free S-rank Arcs, banner list, gift lists, Circle Bounty guide, achievement ranks | `src/data/skills.js`, `src/data/arcs.js`, `src/data/arcPassives.js`, `src/data/bond.js`, `src/data/items.js`, `src/data/achievements.js`, `src/data/passives.js`, `src/data/presets.js`, `src/data/glossary.js` |
| [neverness.gg](https://neverness.gg) | Character and Arc lists, stats-by-level tables, build guides (awakenings), material drop places; Ellie's stats, Console and early build, icon order (Dec 23, 2026) | `src/data/characters.js`, `src/data/levelStats.js`, `src/data/maxStats.js`, `src/data/arcs.js`, `src/data/arcMaterials.js`, `src/data/awakenings.js`, `src/data/skills.js`, `src/data/ascension.js`, `src/data/console.js`, `src/data/endgame.js`, `src/data/buildProfiles.js`, `src/lib/skillIcons.js` |
| [NTEBuild](https://www.ntebuild.com) | Skill icons, Exe's build (Arcs, awakenings, teams), Chiz and Akane skill priority, Cartridge set and Console module checks, Zankou's gifts; Nitsa's kit, icons, build and teams (1.6); redeem codes; Arc alternatives, skill orders and teams re-checked (Dec 23, 2026); 1.6 tier list (Dec 2026) | `src/lib/skillIcons.js`, `src/components/SkillIcon.jsx`, `src/data/tiers.js`, `src/data/arcs.js`, `src/data/awakeningOrder.js`, `src/data/skillPriority.js`, `src/data/presets.js`, `src/data/gear.js`, `src/data/console.js`, `src/data/arcMaterials.js`, `src/data/bond.js`, `public/icons/skills/nitsa/`, `src/data/skills.js`, `src/data/passives.js`, `src/data/awakenings.js`, `src/data/arcPassives.js`, `src/data/endgame.js`, `src/data/news.js`, `src/data/glossary.js`, `src/data/playstyle.js` |
| [GachaRevenue](https://revenue.ennead.cc/codes), [gachafeed.moe](https://gachafeed.moe/nte/codes/), [Pocket Tactics](https://www.pockettactics.com/neverness-to-everness/codes), [ntegame.net](https://ntegame.net/en/codes/), [gamsgo.com](https://www.gamsgo.com/blog/neverness-to-everness-codes), NTEBuild (above) | Redeem codes, rewards and end dates | `src/data/news.js` (`CODES`) |
| [The Games Wiki](https://thegameswiki.com/nte/wiki/achievements) | Achievement names, tiers and categories; Cartridge sets; limited Arc banner names; Module EXP | `src/data/achievements.js`, `src/data/gear.js`, `src/data/arcs.js`, `src/data/items.js` |
| [Game8](https://game8.co) | Best Team Compositions and per-Esper team pages; Arc lists | `src/data/presets.js`, `src/data/arcPassives.js` |
| [Mobalytics](https://mobalytics.gg) | Cartridge set bonuses; 1.5 team guide; Nitsa build and teams (1.6); 1.6 tier list (Dec 2026) | `src/data/tiers.js`, `src/data/gear.js`, `src/data/presets.js`, `src/data/arcs.js`, `src/data/endgame.js`, `src/data/playstyle.js`, `src/data/passives.js` |
| [Kaiden](https://kaiden.gg) | Console Required Modules and specialization text; Aurelia, Mint and Skia teams; Akane's CN kit; glossary terms; team rotations for 1.4, Baicang, Lacrimosa, Zankou and Elyms | `src/data/console.js`, `src/data/presets.js`, `src/data/skills.js`, `src/data/glossary.js`, `src/data/playstyle.js`, `src/data/endgame.js` |
| [AllThings.how](https://allthings.how) | Elite Hunter Supplies, 1.4 Arc banners, Arc lists, Akane's skill order, glossary terms | `src/data/arcs.js`, `src/data/arcPassives.js`, `src/data/skillPriority.js`, `src/data/glossary.js` |
| AllThings.how [Arc](https://allthings.how/fluff-of-fearlessness-arc-guide-neverness-to-everness-nte/) [guides](https://allthings.how/blow-up-the-crowd-arc-guide-neverness-to-everness-nte/), [ntegame.net](https://ntegame.net/en/guides/arc-system-deep-dive/) (Dec 2026) | How Arc passives grow per Mixing tier (checked against the GameWith max values already used) | `src/data/arcMix.js` |
| [Wotpack](https://wotpack.ru/en/zero-v-neverness-to-everness-nte-guide-and-build/) | Where Esper Zero's Mind Shards (awakenings) come from | `src/data/characters.js`, `src/data/glossary.js` |
| [nte.wiki](https://nte.wiki) | Cartridge set bonus check | `src/data/gear.js` |
| [zeroluck.gg](https://zeroluck.gg) | Passive order (Hathor and others) | `src/data/passives.js` |
| [games.gg](https://games.gg) | Material drop places | `src/data/arcMaterials.js` |
| [mone.gg](https://mone.gg) | Akane's CN kit, teams and awakening order | `src/data/skills.js`, `src/data/presets.js`, `src/data/awakeningOrder.js` |
| [Dexerto](https://www.dexerto.com) | Character profiles (faction, Esper ability, role tags); Bond guides (gifts, Affinity, rewards) | `src/data/characters.js`, `src/data/bond.js` |
| [Game Rant](https://gamerant.com) | Elyms teams | `src/data/presets.js` |
| [Gurugamer](https://gurugamer.com) | Akane Rin teams and awakening order | `src/data/presets.js`, `src/data/awakeningOrder.js` |
| TopUpLive | Akane Rin teams; e8=Q# fully mixed Crit DMG | `src/data/presets.js`, `src/data/arcPassives.js` |
| [LDShop](https://www.ldshop.gg/blog/nte/ellie-build.html) | Ellie's early build and team, The Flower Theater's preview values | `src/data/arcs.js`, `src/data/endgame.js`, `src/data/buildProfiles.js`, `src/data/presets.js` |
| [miishyagames’ pre-release Ellie guide on X](https://x.com/miishyagames/status/2135571616717590909) (みーしゃ; Japanese, four images, Dec 2026; a pre-release analysis based on in-game information from the CN version) | Ellie's Console layout, HP goal, main and sub stat options, The Flower Theater's buff per HP | `src/data/endgame.js`, `src/data/consoleBuilds.js`, `src/data/arcPassives.js`, `src/data/playstyle.js` |
| [Kamigame](https://kamigame.jp/nte/page/452256396839237941.html) and [GameWith Japan](https://gamewith.jp/nte/587852) | Check of Ellie's material amounts only | none |
| [AllThings.How: should you pull for Iroi](https://allthings.how/neverness-to-everness-should-you-pull-for-iroi-in-version-1-2/) and [Mone: Iroi build](https://www.mone.gg/blog/nte/iroi-build.html) | Iroi works fully at A0 (Worth pulling verdicts) | `src/data/tiers.js` |
| Zankou's Awakenings: [Kaiden](https://www.kaiden.gg/nte/characters/zankou/), [Game8](https://game8.co/games/Neverness-to-Everness/archives/616188), [FroGGy on X](https://x.com/FroGGyNTE/status/2090085156702834818), [Gurugamer](https://gurugamer.com/pc-console/nte-zankou-build-guide-and-pull-value-27182), [AllThings.How](https://allthings.how/zankou-build-in-neverness-to-everness-nte-best-arc-and-team/) | How much it adds (Worth pulling) and the note on her awakening order; A5 as the one to take, from the project owner | `src/data/tiers.js`, `src/data/awakeningOrder.js`, `src/data/awakenings.js`, `src/data/presets.js` |
| [Reinx](https://youtube.com/@reinx1) (damage sheet "Nitsa calcs", shared on Discord, Dec 23, 2026) | Nitsa's Cartridge sets compared as main and sub-DPS, recalculated for this site; check of e8=Q#'s mixing values and of the gear comparison's results for her | `src/data/endgame.js`, `src/data/buildProfiles.js`, `src/data/arcPassives.js`, `src/lib/gearCompare.js` |
| Inven Global | Nitsa's rotation, team opener, awakening and skill order (1.6) | `src/data/playstyle.js`, `src/data/passives.js`, `src/data/awakeningOrder.js`, `src/data/skillPriority.js`, `src/data/arcs.js`, `src/data/endgame.js` |
| GamingonPhone | Nitsa teams and build (1.6) | `src/data/presets.js`, `src/data/endgame.js` |
| [FroGGy's Nitsa build guide on X](https://x.com/FroGGyNTE/status/2135606867732713494) (Dec 2026) | Two Nitsa teams, Quiet Manor as an alternative, Day Off as a free Arc, unlocking passives first | `src/data/presets.js`, `src/data/arcs.js`, `src/data/skillPriority.js`, `src/data/endgame.js`, `src/data/buildProfiles.js` |
| [轩儿Zero's Nitsa guide](https://www.xiaoheihe.cn/app/bbs/link/346872fd656e) (TapTap and 小黑盒, Dec 17, 2026) | Nitsa's build, Console layout and grid bonus, Arcs, teams, awakening and skill order, Bond gifts | `src/data/endgame.js`, `src/data/buildProfiles.js`, `src/data/console.js`, `src/data/consoleBuilds.js`, `src/data/arcs.js`, `src/data/presets.js`, `src/data/awakeningOrder.js`, `src/data/skillPriority.js`, `src/data/playstyle.js`, `src/data/bond.js` |
| CN wikis (Chinese community wikis) | Akane's kit before the global release | `src/data/skills.js` |
| [NTE Wiki](https://neverness-to-everness.fandom.com/) on Fandom | Character icons; Nitsa's Esper ability name | `public/characters/`, `src/data/characters.js` |
| 'NTE General Character Information' spreadsheet (Kevin and contributors) | Alternative build priorities, credited on the site as the sheet asks | `src/data/communityBuilds.js` |
| Published community build and stat guides (Oct 2026) | Endgame stat targets, Cartridge priorities and best values, module stats; Dec 2026: used only to confirm other guides | `src/data/endgame.js`, `src/data/cartValues.js`, `src/data/bestBuild.js`, `src/data/playstyle.js`, `src/data/arcs.js` |
| Community datamine posts, passed on by the project owner | Unreleased Espers' kit crumbs, shown only with beta info on | `src/data/leaks.js` |
| Players' notes passed on by the project owner | How each Esper plays | `src/data/playstyle.js` |

Synergy checks, suggested Console layouts, build profiles and "Worth pulling" verdicts are this site's own rules, worked out from the data above.

## Software and services

See [NOTICE.md](NOTICE.md#third-party-software): React, Vite, Google Fonts, the QR Code encoder by Kazuhiko Arase, jsQR, Real-ESRGAN (used offline to upscale the `hd/` images) and YouTube's embedded player.

## Removal requests

Rights holders can ask for any of the information above to be changed or removed by [opening an issue](https://github.com/SilverneoStar/nte-team-builder/issues); it will be removed from the files listed under that source.
