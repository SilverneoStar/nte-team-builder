// The Build tab's Simple view: one Arc, one set, which stats, what to level first.
import { ARC_BY_ID, freeArcs } from '../data/arcs.js';
import { AWAKENINGS } from '../data/awakenings.js';
import { AWAKENING_ORDER } from '../data/awakeningOrder.js';
import { CARTRIDGE_BY_ID } from '../data/gear.js';
import { awakenUnit } from '../data/characters.js';
import { SKILL_PRIORITY } from '../data/skillPriority.js';
import ArcPlayer from './ArcPlayer.jsx';
import AwakenChip from './AwakenChip.jsx';
import CartridgeIcon from './CartridgeIcon.jsx';
import { Glance, orList, thenList } from './BuildView.jsx';
import { SKILL } from './SkillOrder.jsx';

export default function BuildSimple({ character: c, best, arcs }) {
  const arc = ARC_BY_ID[best.arc];
  const cart = CARTRIDGE_BY_ID[best.cartridge];
  const spare = freeArcs(c.id).filter((a) => a.id !== best.arc);
  const other = spare.length ? spare : arcs.filter((a) => a.id !== best.arc);
  const tiers = SKILL_PRIORITY[c.id]?.tiers?.map((t) => t.map((k) => SKILL[k][1]).join(' and '));
  const wake = AWAKENING_ORDER[c.id]?.order?.[0];
  return (
    <Glance
      rows={[
        arc && {
          label: 'Arc',
          art: <ArcPlayer arc={arc} />,
          name: arc.name,
          sub:
            other.length > 0 &&
            `Don’t have it? Use ${orList(other.slice(0, 2).map((a) => a.name))}${spare.length ? ' (free)' : ''}.`,
        },
        cart && {
          label: 'Cartridge set',
          art: <CartridgeIcon id={cart.id} size={52} />,
          name: `${cart.name} ×4`,
          sub: 'Fit four of its module shapes in the Console for the full bonus.',
        },
        { label: 'Cartridge main stat', name: best.cartStats.main.stat },
        {
          label: 'Sub stats to look for',
          name: thenList(best.cartStats.subs.slice(0, 3).map((s) => s.stat)),
          sub: 'On the Cartridge and on the modules.',
        },
        tiers && {
          label: 'Level first',
          name: tiers[0],
          sub: tiers.length > 1 && `Then ${thenList(tiers.slice(1))}.`,
        },
        wake && {
          label: `First ${awakenUnit(c.id)}`,
          art: <AwakenChip character={c.id} id={wake} />,
          name: `Unlock ${wake}`,
          sub: AWAKENINGS[c.id]?.find((w) => w.id === wake)?.name,
        },
      ]}
    />
  );
}
