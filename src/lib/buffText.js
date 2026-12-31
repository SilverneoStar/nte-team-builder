// Reads stat buffs out of effect text (Arc passives, Cartridge 4-pieces,
// passives, Awakenings) for the Tools page's gear comparison, at full stacks:
// [{ stat, value, squad, part, el, res, note }].
// Stats: 'ATK%', 'CRIT Rate', 'CRIT DMG', 'DMG%', 'DEF ignored', 'HP%'.
// `el` limits a buff to that element's hits; `res` marks RES that is
// ignored, or lowered (`shred`); `part` buffs that only cover some hits (counted at half by the
// caller). Heuristic, written against this site's wording.

const ELS = 'Cosmos|Anima|Incantation|Chaos|Psyche|Lakshana|Mental';
// A name right before the match ("Underboss DMG +100%", "Divide by Zero Crit Rate +50%"): only those hits.
const named = (m) =>
  /(?:\b(?!Team\b|Universal\b|Esper\b|All\b)[A-Z][\w-]+|auto-attack|extra) $/.test(m.at(-1).slice(0, m.at(-2)));
const MOVES =
  /(Basic Attack|Skill|Ultimate|Charged|Plunge|Dodge|summon|Digital Echo|Redirect|follow-up|Canon Chorus|Heavy)/i;
const LIST = `(?:${ELS})(?:(?:, and |, | and )(?:${ELS}))*`;
const n = (s) => Number(String(s).replace(/,/g, ''));

function stacksOf(text) {
  const m =
    text.match(/up to (\d+) stacks/i) ??
    text.match(/stacking up to (\d+)/i) ??
    text.match(/up to (\d+) times/i) ??
    text.match(/max(?:imum)? (\d+) stacks/i) ??
    text.match(/caps at (\d+) stacks/i);
  return m ? Math.min(n(m[1]), 15) : 1;
}

// Read buffs out of skill text.
export function parseBuffs(texts) {
  const out = [];
  for (const block of texts.filter(Boolean)) {
    // "…the whole team’s CRIT DMG +16%, and the wearer gains +32%": the wearer's part is only theirs.
    const parts = String(block)
      .split(/(?<=[.;])\s+(?=[A-Z])/)
      .flatMap((x) => {
        const cut = x.search(/,? and (?:the wearer|they)(?:’s|'s)?\s/);
        return cut > 0 && /allies|team/i.test(x.slice(0, cut))
          ? [
              { s: x.slice(0, cut), all: x },
              { s: x.slice(cut), all: x },
            ]
          : [{ s: x, all: x }];
      });
    for (const { s: raw, all } of parts) {
      // "DMG +18%, rising to 36% against …": full stacks takes the higher one.
      const s = raw.trim().replace(/\+[\d.]+%, rising to ([\d.]+)%/g, '+$1%');
      if (!s || /(taken|received|enemy's DMG|enemies deal)/i.test(s)) continue;
      const squad =
        /(all allies|all team members|all other team members|whole team|the team’s|the team's|team’s|team's|all squad|all party|every ally|allies’|allies')/i.test(
          s,
        );
      const multi = /(each|per stack|stacks?|every)/i.test(all);
      const k = multi ? stacksOf(all) : 1;
      // "+1% per stack, up to 15%": full stacks is the 15%. Not when it takes defeated or several enemies.
      const most =
        k === 1 &&
        /\b(?:per|each|every)\b/i.test(all) &&
        !/per (?:defeated|[^,]*Pact target)/i.test(all) &&
        all.match(/up to ([\d.]+)%/i);
      const part = MOVES.test(s.replace(/after (casting|using|the wearer casts|landing)[^,.;]*/gi, ''));
      const push = (stat, value, extra = {}) =>
        value > 0 &&
        out.push({
          stat,
          value: Math.round(Math.max(value * k, most ? n(most[1]) : 0) * 10) / 10,
          squad,
          note: s,
          ...extra,
        });
      let rest = s;
      const take = (re, fn) => {
        rest = rest.replace(re, (...m) => {
          fn(m);
          return ' ';
        });
      };
      // Break DMG is only the break hit, and Zankou's Hunt multiplies on its own: neither adds to DMG%.
      take(/Break DMG \+[\d.]+%|Hunt \(\+[\d.]+% DMG\)/gi, () => {});
      // "Ignores 12% Chaos RES; 24% for 20s after ...": full stacks takes the higher one.
      take(new RegExp(`ignores? (?:another )?([\\d.]+)% (${ELS}) RES(?:; ([\\d.]+)% for \\d+s)?`, 'gi'), (m) =>
        push('RES ignored', Math.max(n(m[1]), m[3] ? n(m[3]) : 0) / k, { el: m[2].toLowerCase(), res: true }),
      );
      take(new RegExp(`ignores? (?:another )?([\\d.]+)% of (?:enemy|the enemy['’]s) (${ELS}) RES`, 'gi'), (m) =>
        push('RES ignored', n(m[1]) / k, { el: m[2].toLowerCase(), res: true }),
      );
      // "lowers their Chaos RES by 15%", "loses 10% Anima RES", "Lakshana RES -12%".
      const lower = (els, v) => {
        for (const el of els.match(new RegExp(ELS, 'gi')))
          push('RES ignored', n(v), { el: el.toLowerCase(), res: true, shred: true });
      };
      take(new RegExp(`lowers? [^.;]*?\\b(${LIST}) RES by ([\\d.]+)%`, 'gi'), (m) => lower(m[1], m[2]));
      take(new RegExp(`loses? ([\\d.]+)% (${LIST}) RES`, 'gi'), (m) => lower(m[2], m[1]));
      take(new RegExp(`(${LIST}) RES [-−]([\\d.]+)%`, 'gi'), (m) => lower(m[1], m[2]));
      take(/ignores? (?:another )?([\d.]+)% (?:of )?(?:enemy |the enemy['’]s |enemy['’]s )?DEF/gi, (m) =>
        push('DEF ignored', n(m[1]) / k),
      );
      // "…and the wearer ignores another 10% for 20s": the DEF named just before.
      if (/DEF/.test(all)) take(/ignores? another ([\d.]+)%(?! \w* ?RES)/gi, (m) => push('DEF ignored', n(m[1]) / k));
      take(
        new RegExp(
          `(${LIST}) (?:Esper Ability )?DMG(?: Bonus)?(?: (?:from|dealt by|against) [^+.;]*?)? \\+([\\d.]+)%|\\+([\\d.]+)% (${ELS}) DMG`,
          'gi',
        ),
        (m) => {
          for (const el of (m[1] ?? m[4]).match(new RegExp(ELS, 'gi')))
            push('DMG%', n(m[2] ?? m[3]), { el: el.toLowerCase(), part });
        },
      );
      take(/Crit(?:ical)? Rate (?:\+|by )([\d.]+)%|\+([\d.]+)% Crit(?:ical)? Rate/gi, (m) =>
        push('CRIT Rate', n(m[1] ?? m[2]), { part: named(m) }),
      );
      take(/Crit(?:ical)? DMG (?:\+|by )([\d.]+)%|\+([\d.]+)% Crit(?:ical)? DMG/gi, (m) =>
        // "Ultimate CRIT DMG +22%" only covers those hits.
        push('CRIT DMG', n(m[1] ?? m[2]), {
          part: /final hits/i.test(s) || /(Skill|Ultimate|Basic Attack)\s*$/.test(m.at(-1).slice(0, m.at(-2))),
        }),
      );
      take(/(?:^|[^\w])ATK (?:\+|by )([\d.]+)%|\+([\d.]+)% ATK/g, (m) => push('ATK%', n(m[1] ?? m[2])));
      take(/Max HP (?:\+|by )([\d.]+)%(?! of)|(?:^|[^\w])HP (?:\+|by )([\d.]+)%(?! of)/g, (m) =>
        push('HP%', n(m[1] ?? m[2])),
      );
      take(/(?:DMG(?: Bonus)?|DMG dealt) (?:\+|by )([\d.]+)%|\+([\d.]+)% DMG|([\d.]+)% DMG Bonus/g, (m) =>
        push('DMG%', n(m[1] ?? m[2] ?? m[3]), {
          part: part || named(m),
        }),
      );
    }
  }
  return out;
}
