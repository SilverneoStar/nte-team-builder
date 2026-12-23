// Build guide card: a tall (4:5) one-page guide for a character, exported from
// the profile header. Four panels: Cartridges (best + alternative, with set
// bonuses), Stats & Console (stat priority, module bonus, awakening order),
// Arcs (best, then premium / battle pass / free picks) and Teams.
import { cardContext } from './cardTheme.js';
import { loadArcArt } from './arcPlayer.js';
import { portraitPath } from './portraits.js';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { ARCS, ARC_BY_ID, RECOMMENDED, arcAccess, freeArcs } from '../data/arcs.js';
import { CARTRIDGE_BY_ID, cartridgesFor } from '../data/gear.js';
import { CHARACTER_CONSOLE, SHAPES } from '../data/console.js';
import { AWAKENING_ORDER } from '../data/awakeningOrder.js';
import { ENDGAME, parsePriority } from '../data/endgame.js';
import { BUILD_PROFILES } from '../data/buildProfiles.js';
import { bestBuild } from '../data/bestBuild.js';
import { analyzeTeam } from './analyze.js';
import { drawTagPills, loadTagMarks, tagPillsWidth } from './cardTags.js';
import { alternativesFor, cartTile, drawAwakenStep, loadAwakeningIcons } from './buildCard.js';
import { teamsFor } from './characterCard.js';
import { fillStatText } from './statText.js';
import { drawLinksLine, measureLinksLine, loadLinkArt } from './cardLinks.js';
import { materialIconUrl } from './icons.js';
import { drawSkillPriority, loadSkillPriorityIcons, skillPriorityFor } from './skillPriorityDraw.js';
import { ARC_MAX_LEVEL, arcAscensionCost } from '../data/arcMaterials.js';
import { drawPortraitBackdrop, setPortraitShadow } from './arcPattern.js';
import {
  BODY,
  DISPLAY,
  EL,
  MONO,
  clipCard,
  drawBandBackdrop,
  evenBands,
  drawRank,
  drawSilverFrame,
  ensureFonts,
  goldCells,
  loadImage,
  roundRect,
  wrap,
  fitLine,
  loadRoleIcons,
  drawRoles,
  drawMascot,
} from './teamCard.js';

export const GUIDE_CARD_W = 1080;
export const GUIDE_CARD_H = 1350;

const K = {
  panel: 'rgba(29, 30, 36, 0.94)',
  inset: '#26272e',
  line: '#34353e',
  fg: '#eceef3',
  muted: '#cdd1dc',
  label: '#dde0e8',
  pink: '#e8488c',
  gold: '#f2c14e',
  num: '#ffc061',
  key: '#b9c3ff',
};
const HL = { color: K.label, keyColor: K.key, numColor: K.num };

// ---------- data ----------

const PRETTY = { 'DMG%': 'Universal DMG', 'Healing%': 'Healing Bonus' };
const prettyStat = (s) => PRETTY[s] ?? (/ DMG%$/.test(s) ? s.slice(0, -1) : s);
const SEP = '  ›  ';
/** Priority groups as lines that only break between stats. */
function priorityLines(ctx, groups, w, lines) {
  const parts = groups.map((g) => g.map(prettyStat).join(' = '));
  const out = [];
  let cur = '';
  for (const part of parts) {
    const next = cur ? `${cur}${SEP}${part}` : part;
    if (cur && ctx.measureText(next).width > w) {
      out.push(cur);
      cur = part;
    } else cur = next;
  }
  if (cur) out.push(cur);
  return out.slice(0, lines);
}
function drawPriority(ctx, groups, x, y, w, lines, lh, size) {
  const font = `600 ${size}px ${BODY}`;
  ctx.font = font;
  const out = priorityLines(ctx, groups, w, lines);
  out.forEach((ln, i) => fillStatText(ctx, ln, x, y + i * lh, { font, maxWidth: w, ...HL }));
  return out.length;
}

/** Main and sub stat priority: the guides' order, or this site's own pick when it overrides them. */
export function statPriority(character, best) {
  const guide = ENDGAME[character.id];
  const own = !guide || BUILD_PROFILES[character.id]?.override;
  const cs = best?.cartStats;
  const main = own ? (cs ? [[cs.main.stat]] : []) : parsePriority(guide.main);
  const subs = own ? (cs ? cs.subs.map((s) => [s.stat]) : []) : parsePriority(guide.subs);
  return { main: main.slice(0, 4), subs: subs.slice(0, 5) };
}

// When the guides list only one Cartridge set: the general-purpose set for the main role.
const GENERIC_ALT = {
  Damage: ['shadow-creed'],
  Buff: ['speedy-hedgehog', 'shadow-creed'],
  Survival: ['tiny-big-adventure', 'theas-night-tavern'],
};

const ACCESS_LABEL = { free: 'F2P', pass: 'BATTLE PASS', banner: 'STANDARD', paid: 'PAID PACK', limited: 'LIMITED' };

/**
 * The best Arc, then up to three more from the guide list, each tagged by how it's
 * obtained. Always ends with at least one Arc anyone can get.
 */
export function arcPicks(character, best) {
  const sig = ARCS.find((a) => a.signature === character.id);
  const first = best?.arc ? ARC_BY_ID[best.arc] : (sig ?? ARC_BY_ID[(RECOMMENDED[character.id] ?? [])[0]]);
  if (!first) return { best: null, more: [] };
  const listed = [...new Set([sig?.id, ...(RECOMMENDED[character.id] ?? [])])]
    .filter((id) => id && id !== first.id)
    .map((id) => ARC_BY_ID[id])
    .filter(Boolean);
  // The free S- and A-rank alternatives always make the list, after the top guide pick(s).
  const free = freeArcs(character.id).filter((a) => a.id !== first.id);
  const guide = listed.filter((a) => !free.some((f) => f.id === a.id));
  let more = [...guide.slice(0, 3 - free.length), ...free];
  // At least two alternatives: a limited or Battle Pass one and a free one.
  const has = (kinds) => more.some((a) => kinds.includes(arcAccess(a.id)));
  const need = alternativesFor(character, first.id)
    .arcs.filter((x) => !has(x.access === 'free' ? ['free'] : ['limited', 'pass']))
    .map((x) => x.arc);
  // Kept to three: the guide picks make room for the missing kinds.
  if (need.length) more = [...more.filter((a) => !need.includes(a)).slice(0, 3 - need.length), ...need];
  return {
    best: first,
    bestTag: first.signature === character.id ? 'SIGNATURE' : 'BEST',
    more: more.map((a) => ({ arc: a, tag: ACCESS_LABEL[arcAccess(a.id)] ?? `${a.rarity}-RANK` })),
  };
}

// ---------- drawing helpers ----------

function panel(ctx, x, y, w, h, title, accent = K.pink) {
  ctx.fillStyle = K.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = K.line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Title tab
  ctx.font = `italic 900 30px ${DISPLAY}`;
  ctx.fillStyle = K.fg;
  ctx.fillText(title, x + 22, y + 44);
  const tw = ctx.measureText(title).width;
  ctx.fillStyle = accent;
  roundRect(ctx, x + 22, y + 54, Math.min(tw, 80), 4, 2);
  ctx.fill();
}

function label(ctx, text, x, y, color = K.muted) {
  ctx.font = `700 15px ${MONO}`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  return ctx.measureText(text).width;
}

function tag(ctx, text, x, y, { bg, fg }) {
  ctx.font = `700 12px ${MONO}`;
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = bg;
  roundRect(ctx, x, y - 15, w, 21, 10.5);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.fillText(text, x + 7, y);
  return w;
}

const TAG_STYLE = {
  SIGNATURE: { bg: 'rgba(242, 193, 78, 0.18)', fg: K.gold },
  BEST: { bg: 'rgba(242, 193, 78, 0.18)', fg: K.gold },
  LIMITED: { bg: 'rgba(232, 72, 140, 0.18)', fg: '#ff8fbe' },
  'PAID PACK': { bg: 'rgba(232, 72, 140, 0.18)', fg: '#ff8fbe' },
  'BATTLE PASS': { bg: 'rgba(142, 156, 255, 0.18)', fg: K.key },
  F2P: { bg: 'rgba(110, 200, 140, 0.18)', fg: '#8fe0a8' },
  STANDARD: { bg: 'rgba(255, 255, 255, 0.08)', fg: K.label },
};

/** Game text wrapped over up to `lines` lines, stat names and values highlighted. Returns lines used. */
function statLines(ctx, text, x, y, w, lines, lh, size = 17) {
  const font = `600 ${size}px ${BODY}`;
  const numFont = `700 ${size}px ${BODY}`;
  ctx.font = numFont;
  const out = wrap(ctx, text, w, lines);
  out.forEach((ln, i) => fillStatText(ctx, ln, x, y + i * lh, { font, numFont, maxWidth: w, ...HL }));
  return out.length;
}

function art(ctx, img, x, y, size, r = 10, ring = null) {
  ctx.save();
  roundRect(ctx, x, y, size, size, r);
  ctx.fillStyle = '#1b1c22';
  ctx.fill();
  ctx.clip();
  if (img) ctx.drawImage(img, x, y, size, size);
  ctx.restore();
  if (ring) {
    ctx.strokeStyle = ring;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, size, size, r);
    ctx.stroke();
  }
}

function circle(ctx, img, cx, cy, r, ring, ringW = 3) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1c22';
  ctx.fill();
  ctx.clip();
  if (img) ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = ring;
  ctx.lineWidth = ringW;
  ctx.stroke();
}

function outlined(ctx, text, x, y, font, fill, width = 6) {
  ctx.save();
  ctx.font = font;
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = 'rgba(10, 11, 16, 0.92)';
  ctx.lineWidth = width;
  ctx.strokeText(text, x, y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// ---------- card ----------

export async function renderGuideCard(character, { base = '/', scale = 2, theme = 'dark' } = {}) {
  await loadLinkArt(base);
  await ensureFonts(base);
  const c = character;
  const el = ELEMENT_BY_ID[c.element];
  const elColor = EL[c.element] ?? K.pink;
  const best = bestBuild(c);
  const bestCart = best?.cartridge ?? cartridgesFor(c)[0] ?? null;
  const altCart =
    cartridgesFor(c).find((id) => id !== bestCart) ?? GENERIC_ALT[c.roles[0]]?.find((id) => id !== bestCart) ?? null;
  const arcs = arcPicks(c, best);
  const prio = statPriority(c, best);
  const spec = CHARACTER_CONSOLE[c.id]?.spec;
  const ao = AWAKENING_ORDER[c.id];
  const awakenIcons = await loadAwakeningIcons(c.id);
  const teams = teamsFor(c).slice(0, 4);
  const mates = [...new Set(teams.flatMap((p) => p.members))];

  const [portrait, elIcon, typeIcon, cartImg, altCartImg, bestArcImg, ...rest] = await Promise.all([
    loadImage(`${base}characters/hd/${portraitPath(c.id)}`),
    loadImage(`${base}icons/elements/${c.element}.webp`),
    c.arcType ? loadImage(`${base}icons/arc-types/${c.arcType.toLowerCase()}.webp`) : null,
    bestCart ? loadImage(`${base}icons/cartridges/${bestCart}.webp`) : null,
    altCart ? loadImage(`${base}icons/cartridges/${altCart}.webp`) : null,
    arcs.best ? loadArcArt(base, arcs.best.id, 256) : null,
    ...arcs.more.map((m) => loadArcArt(base, m.arc.id, 256)),
    ...mates.map((id) => loadImage(`${base}characters/${portraitPath(id)}`)),
  ]);
  const moreImgs = rest.slice(0, arcs.more.length);
  const mateImg = Object.fromEntries(mates.map((id, i) => [id, rest[arcs.more.length + i]]));
  // The best Arc's Lv 20 → 80 ascension materials, shown under it.
  const sp = skillPriorityFor(character.id);
  const spIcons = sp ? await loadSkillPriorityIcons(character.id) : {};
  const arcMats = (arcs.best && arcAscensionCost(arcs.best)) ?? [];
  const arcMatImgs = await Promise.all(
    arcMats.map((m) => (materialIconUrl(m.name) ? loadImage(materialIconUrl(m.name)) : null)),
  );

  const W = GUIDE_CARD_W;
  const H = GUIDE_CARD_H;
  const roleIcons = await loadRoleIcons(base, c.roles);
  const tagMarks = await loadTagMarks(base, c.tags);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = cardContext(canvas, theme);
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = 'high';
  clipCard(ctx, W, H);
  drawBandBackdrop(ctx, W, H, evenBands(H));

  const PAD = 40;
  const GAP = 14;
  const COL = (W - PAD * 2 - GAP) / 2;
  const LX = PAD;
  const RX = PAD + COL + GAP;

  // ---- Header: portrait on the left, then name and facts, then Cortado ----
  const PW = 260;
  const PH = 260;
  const PX = PAD;
  const PY = 36;
  await drawPortraitBackdrop(ctx, { x: PX, y: PY, w: PW, h: PH, r: 24, arcType: c.arcType, base });
  ctx.save();
  roundRect(ctx, PX, PY, PW, PH, 24);
  ctx.clip();
  setPortraitShadow(ctx, PW);
  if (portrait) ctx.drawImage(portrait, PX, PY, PW, PW);
  ctx.restore();
  ctx.strokeStyle = elColor;
  ctx.lineWidth = 4;
  roundRect(ctx, PX, PY, PW, PH, 24);
  ctx.stroke();
  const MS = 132;
  drawMascot(ctx, await loadImage(`${base}mascot.svg`), W - PAD - MS + 10, PY - 4, MS);

  const TX = PX + PW + 32;
  // Room for the italic lean and outline before Cortado.
  const HW = W - PAD - MS - TX - 20;
  let hy = PY + 34;
  outlined(ctx, 'COMPLETE BUILD GUIDE', TX, hy, `700 20px ${MONO}`, '#ff8fbe', 5);
  // Name: as large as fits on two lines.
  let size = 104;
  let nameLines;
  for (; size >= 60; size -= 4) {
    ctx.font = `italic 900 ${size}px ${DISPLAY}`;
    nameLines = wrap(ctx, c.name.toUpperCase(), HW, 2);
    const fits = nameLines.every((l) => !l.endsWith('…') && ctx.measureText(l).width <= HW);
    if (fits && (nameLines.length === 1 || size <= 84)) break;
  }
  hy += size * 0.95 + 4;
  nameLines.forEach((ln, i) => outlined(ctx, ln, TX, hy + i * size * 0.88, `italic 900 ${size}px ${DISPLAY}`, K.fg, 8));
  hy += (nameLines.length - 1) * size * 0.88 + 50;

  // Facts row: rank, element, Arc type
  drawRank(ctx, c.rarity, TX, hy - 9, 36);
  let fx = TX + 48;
  if (elIcon) ctx.drawImage(elIcon, fx, hy - 26, 32, 32);
  fx += 40;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillStyle = elColor;
  ctx.fillText(el.name, fx, hy);
  fx += ctx.measureText(el.name).width + 22;
  if (c.arcType) {
    if (typeIcon) ctx.drawImage(typeIcon, fx, hy - 24, 28, 28);
    ctx.font = `600 20px ${BODY}`;
    ctx.fillStyle = K.label;
    ctx.fillText(c.arcType, fx + 34, hy);
    fx += 34 + ctx.measureText(c.arcType).width;
  }
  const factsY = hy;
  const factsEnd = fx;
  hy += 38;
  const rx = drawRoles(ctx, c.roles, roleIcons, TX, hy, { font: `600 19px ${BODY}`, color: K.muted, size: 22 });
  if (c.faction) {
    ctx.font = `600 19px ${BODY}`;
    ctx.fillStyle = K.muted;
    ctx.fillText(fitLine(ctx, `  ·  ${c.faction}`, TX + HW - rx, 13), rx, hy);
  }
  // In-game tags under the roles; with a two-line name there's no room there,
  // so they sit at the end of the facts row instead.
  if (c.tags?.length) {
    const tagOpts = { size: 15, color: K.fg };
    const tw = tagPillsWidth(ctx, c.tags, tagMarks, tagOpts);
    if (hy + 16 + 28 <= PY + PH) drawTagPills(ctx, c.tags, tagMarks, TX, hy + 16, W - PAD - TX, tagOpts);
    else if (factsEnd + 24 + tw <= W - PAD)
      drawTagPills(ctx, c.tags, tagMarks, factsEnd + 24, factsY - 21, tw + 1, tagOpts);
    else drawTagPills(ctx, c.tags, tagMarks, TX, PY + PH - 28, W - PAD - TX, { ...tagOpts, size: 13 });
  }

  const GY = PY + PH + 26;
  const BOTTOM = H - 104;
  const ROW1 = 530;
  const R2Y = GY + ROW1 + GAP;
  const ROW2 = BOTTOM - R2Y;

  // Awakening order: under the Cartridges when there's room, else in Stats.
  const drawAwakening = (ix, iw, y, end) => {
    label(ctx, 'AWAKENING ORDER', ix, y);
    const n = ao.order.length;
    // The A-labels hang a little under each orb, so they keep clear of the panel's edge.
    const d = Math.min(60, (iw - (n - 1) * 8) / n, end - (y + 12) - 8);
    const gap = (iw - n * d) / Math.max(1, n - 1);
    const cy = y + 12 + d / 2;
    ao.order.forEach((id, i) => {
      drawAwakenStep(ctx, ix + d / 2 + i * (d + gap), cy, d, elColor, i === 0, id, awakenIcons[id]);
    });
  };
  let awakeningDone = !ao?.order?.length;

  // ---- Stats & Console ----
  // Drawn before the Cartridges, so they know whether the Awakening order can
  // move over here to make room for the alternative Cartridge.
  panel(ctx, RX, GY, COL, ROW1, 'STATS & CONSOLE', K.key);
  const statsEnd = GY + ROW1 - 18;
  let statsY;
  {
    const ix = RX + 22;
    const iw = COL - 44;
    let y = GY + 88;
    const end = GY + ROW1 - 18;
    if (prio.main.length) {
      label(ctx, 'CARTRIDGE MAIN STAT', ix, y);
      y += 29;
      const n = drawPriority(ctx, prio.main, ix, y, iw, 2, 28, 21);
      y += (n - 1) * 28 + 38;
    }
    if (prio.subs.length) {
      label(ctx, 'SUB STATS', ix, y);
      y += 29;
      const n = drawPriority(ctx, prio.subs, ix, y, iw, 2, 28, 21);
      y += (n - 1) * 28 + 38;
    }
    if (spec) {
      // One line: a small module shape, then the bonus.
      label(ctx, 'CONSOLE BONUS', ix, y);
      y += 12;
      const shape = spec.type === 3 ? SHAPES.ZhiJiao1 : Object.values(SHAPES).find((sh) => sh.type === spec.type);
      const cell = 12;
      const sh = (Math.max(...shape.cells.map(([r]) => r)) + 1) * (cell + 2);
      goldCells(ctx, ix, y + (34 - sh) / 2, shape.cells, cell, 2);
      const text = `${spec.stat} +${spec.value}% per Type ${spec.type} module`;
      let fs = 21;
      for (; fs > 14; fs -= 1) {
        ctx.font = `700 ${fs}px ${BODY}`;
        if (ctx.measureText(text).width <= iw - 48) break;
      }
      statLines(ctx, text, ix + 46, y + 25, iw - 48, 1, 26, fs);
      y += 34 + 32;
    }
    // Which skills to level first.
    if (sp && end - y >= 110) {
      label(ctx, 'LEVEL SKILLS FIRST', ix, y);
      y += 14;
      // Smaller icons leave the Awakening order room to sit under them at a good size.
      const tight = end - y < 200;
      y +=
        drawSkillPriority(ctx, sp.tiers, spIcons, ix, y, iw, {
          d: tight ? 48 : 60,
          font: BODY,
          color: K.fg,
          muted: K.muted,
          disc: K.inset,
          accent: elColor,
          labelPx: 16,
        }) + 26;
    }
    statsY = y;
  }

  // ---- Cartridges ----
  panel(ctx, LX, GY, COL, ROW1, 'CARTRIDGES', K.gold);
  {
    const ix = LX + 22;
    const iw = COL - 44;
    let y = GY + 88;
    const LBL = 52;
    const LH = 26;
    const bonusLines = (text) => {
      ctx.font = `700 19px ${BODY}`;
      return wrap(ctx, text, iw - LBL, 9).length;
    };
    const block = (id, img, kind, tileSize, maxBonusLines) => {
      const cart = CARTRIDGE_BY_ID[id];
      tag(ctx, kind, ix, y, kind === 'BEST' ? TAG_STYLE.BEST : TAG_STYLE.STANDARD);
      y += 12;
      cartTile(ctx, ix, y, tileSize, img);
      ctx.font = `700 ${tileSize > 56 ? 26 : 22}px ${BODY}`;
      ctx.fillStyle = K.fg;
      ctx.fillText(fitLine(ctx, cart.name, iw - tileSize - 16, 15), ix + tileSize + 16, y + tileSize / 2 + 9);
      y += tileSize + 26;
      label(ctx, '2PC', ix, y, K.gold);
      statLines(ctx, cart.two, ix + LBL, y, iw - LBL, 1, LH, 19);
      y += 26;
      label(ctx, '4PC', ix, y, K.gold);
      const n = statLines(ctx, cart.four, ix + LBL, y, iw - LBL, maxBonusLines, LH, 19);
      y += (n - 1) * LH + 36;
    };
    if (bestCart) block(bestCart, cartImg, 'BEST', 62, 3);
    // The alternative goes in only when its whole 4-piece text fits: with the
    // Awakening order under it, or with the Awakening order moved to Stats & Console.
    if (altCart) {
      const need = 12 + 48 + 26 + 26 + (bonusLines(CARTRIDGE_BY_ID[altCart].four) - 1) * LH;
      const foot = GY + ROW1 - 16;
      const statsHasRoom = statsEnd - statsY >= 56;
      // Stats & Console with room takes the Awakening order (the Cartridges get
      // their space); otherwise it stays at this panel's foot (76, plus air above).
      if (!awakeningDone && statsHasRoom && y + need <= foot) {
        block(altCart, altCartImg, 'ALTERNATIVE', 48, 4);
        drawAwakening(RX + 22, COL - 44, statsY, statsEnd);
        awakeningDone = true;
      } else if (y + need <= foot - (awakeningDone ? 0 : 96)) block(altCart, altCartImg, 'ALTERNATIVE', 48, 4);
    }
    // Pinned to the panel's foot.
    if (!awakeningDone && GY + ROW1 - 16 - (y - 22) >= 76) {
      drawAwakening(ix, iw, GY + ROW1 - 16 - 76, GY + ROW1 - 16);
      awakeningDone = true;
    }
  }

  if (!awakeningDone && statsEnd - statsY >= 52) drawAwakening(RX + 22, COL - 44, statsY, statsEnd);

  // ---- Arcs ----
  panel(ctx, LX, R2Y, COL, ROW2, 'ARCS', elColor);
  if (arcs.best) {
    const ix = LX + 22;
    const iw = COL - 44;
    let y = R2Y + 80;
    const A = 88;
    art(ctx, bestArcImg, ix, y, A, 14, K.gold);
    const tx = ix + A + 18;
    tag(ctx, arcs.bestTag, tx, y + 18, TAG_STYLE[arcs.bestTag]);
    ctx.font = `700 24px ${BODY}`;
    ctx.fillStyle = K.fg;
    const nm = wrap(ctx, arcs.best.name, iw - A - 18, 2);
    nm.forEach((ln, i) => ctx.fillText(ln, tx, y + 50 + i * 28));
    const sy = y + 50 + nm.length * 28 + 4;
    ctx.font = `600 15px ${MONO}`;
    ctx.fillStyle = K.muted;
    const rk = `${arcs.best.rarity}-RANK  ·  `;
    ctx.fillText(rk, tx, sy);
    statLines(
      ctx,
      arcs.best.sub,
      tx + ctx.measureText(rk).width,
      sy,
      iw - A - 18 - ctx.measureText(rk).width,
      1,
      22,
      16,
    );
    // A two-line Arc name pushes its rank line below the art, so start the
    // ascension row under whichever ends lower.
    const pushed = Math.max(0, sy + 26 - (y + A + 24));
    y += A + 24 + pushed;
    if (arcMats.length) {
      ctx.font = `700 15px ${MONO}`;
      ctx.fillStyle = K.muted;
      ctx.fillText(`ASCEND LV 20 → ${ARC_MAX_LEVEL}`, ix, y + 4);
      const cw = iw / arcMats.length;
      const S = 40;
      arcMats.forEach((m, i) => {
        const mx = ix + i * cw;
        if (arcMatImgs[i]) ctx.drawImage(arcMatImgs[i], mx + (cw - S) / 2, y + 10, S, S);
        ctx.font = `700 17px ${MONO}`;
        ctx.fillStyle = K.fg;
        ctx.textAlign = 'center';
        const q = m.qty >= 1e4 ? `${+(m.qty / 1e3).toFixed(0)}K` : `×${m.qty}`;
        ctx.fillText(q, mx + cw / 2, y + 72);
        ctx.textAlign = 'left';
      });
      y += 94 - Math.min(pushed, 12);
    }
    // Compact rows; when they don't all fit, two side by side per row so both a
    // limited / Battle Pass and a free alternative always show.
    const room = R2Y + ROW2 - 16 - y;
    const S = 38;
    const rowH = 46;
    const fitRows = Math.max(0, Math.floor((room + rowH - S) / rowH));
    const cols = fitRows >= arcs.more.length ? 1 : 2;
    const cellW = cols === 1 ? iw : (iw - 16) / 2;
    arcs.more.slice(0, fitRows * cols).forEach((m, i) => {
      const cx = ix + (i % cols) * (cellW + 16);
      const ry = y + Math.floor(i / cols) * rowH;
      art(ctx, moreImgs[i], cx, ry, S, 8);
      const mx = cx + S + 12;
      ctx.font = `700 12px ${MONO}`;
      const tagW = ctx.measureText(m.tag).width + 14;
      const rk = `${m.arc.rarity}-RANK`;
      if (cols === 1) {
        ctx.font = `600 13px ${MONO}`;
        const rkW = ctx.measureText(rk).width;
        ctx.font = `600 20px ${BODY}`;
        ctx.fillStyle = K.fg;
        const t = fitLine(ctx, m.arc.name, cellW - S - 12 - rkW - tagW - 24, 14);
        ctx.fillText(t, mx, ry + 25);
        const tw = ctx.measureText(t).width;
        ctx.font = `600 13px ${MONO}`;
        ctx.fillStyle = K.muted;
        ctx.fillText(rk, mx + tw + 10, ry + 25);
        tag(ctx, m.tag, cx + cellW - tagW, ry + 24, TAG_STYLE[m.tag] ?? TAG_STYLE.STANDARD);
      } else {
        // Name on top; rank and how to get it under it.
        ctx.font = `600 18px ${BODY}`;
        ctx.fillStyle = K.fg;
        ctx.fillText(fitLine(ctx, m.arc.name, cellW - S - 12, 13), mx, ry + 15);
        tag(ctx, m.tag, mx, ry + 36, TAG_STYLE[m.tag] ?? TAG_STYLE.STANDARD);
        ctx.font = `600 12px ${MONO}`;
        ctx.fillStyle = K.muted;
        ctx.fillText(rk, mx + tagW + 8, ry + 36);
      }
    });
  }

  // ---- Teams ----
  panel(ctx, RX, R2Y, COL, ROW2, 'TEAMS', '#ff8fbe');
  {
    const ix = RX + 22;
    const iw = COL - 44;
    const top = R2Y + 78;
    const avail = R2Y + ROW2 - 18 - top;
    // No team names: bigger portraits, with the team's reactions beside them.
    const shown = teams.slice(0, Math.max(1, Math.floor(avail / 86)));
    const rowH = avail / Math.max(1, shown.length);
    // Portraits take the left ~62%, reactions the rest.
    const R = Math.min(36, (rowH - 16) / 2, (iw * 0.62 - 6 - 3 * 10) / 8);
    const step = R * 2 + 10;
    shown.forEach((p, i) => {
      const y = top - 6 + i * rowH;
      if (i > 0) {
        ctx.strokeStyle = K.line;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ix, y);
        ctx.lineTo(ix + iw, y);
        ctx.stroke();
      }
      const cy = y + rowH / 2;
      p.members.forEach((id, j) => {
        const m = CHARACTER_BY_ID[id];
        if (!m) return;
        const cx = ix + 6 + R + j * step;
        if (id === c.id) {
          // The featured character sits in a soft gold frame; the ring keeps its element colour.
          ctx.fillStyle = 'rgba(242, 193, 78, 0.14)';
          roundRect(ctx, cx - R - 5, cy - R - 5, R * 2 + 10, R * 2 + 10, 10);
          ctx.fill();
          ctx.strokeStyle = 'rgba(242, 193, 78, 0.75)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        circle(ctx, mateImg[id], cx, cy, R, EL[m.element] ?? K.line, 2.5);
      });
      // Reactions beside the portraits (a KIT IDEA tag above them for untested teams).
      const a = analyzeTeam(p.members);
      const names = [...a.trios.map((t) => `${t.name} Trio`), ...a.reactions.map((r) => r.name)];
      const rx = ix + 6 + 4 * step + 8;
      ctx.font = `600 16px ${BODY}`;
      const lines = wrap(ctx, names.join(' · '), ix + iw - rx, 4);
      const blockH = lines.length * 21 + (p.idea ? 26 : 0);
      let ty = cy - blockH / 2 + 15;
      if (p.idea) {
        tag(ctx, 'KIT IDEA', rx, ty + 1, TAG_STYLE['BATTLE PASS']);
        ty += 26;
      }
      ctx.font = `600 16px ${BODY}`;
      ctx.fillStyle = K.label;
      lines.forEach((ln, k) => ctx.fillText(ln, rx, ty + k * 21));
    });
    if (!teams.length) {
      ctx.font = `600 18px ${BODY}`;
      ctx.fillStyle = K.muted;
      wrap(ctx, `Try ${c.name} with anyone in the Team Builder and see the reactions.`, iw, 3).forEach((ln, k) =>
        ctx.fillText(ln, ix, top + 20 + k * 26),
      );
    }
  }

  // ---- Footer ----
  const linksFont = `600 15px ${BODY}`;
  const lw = measureLinksLine(ctx, { font: linksFont, iconSize: 15, gap: 22 });
  drawLinksLine(ctx, (W - lw) / 2, H - 60, { font: linksFont, color: K.muted, accent: K.fg, iconSize: 15, gap: 22 });
  ctx.font = `500 13px ${BODY}`;
  ctx.fillStyle = K.muted;
  ctx.textAlign = 'center';
  ctx.fillText('Unofficial fan project · Neverness to Everness © Hotta Studio / Perfect World Games', W / 2, H - 30);
  ctx.textAlign = 'left';

  drawSilverFrame(ctx, W, H);
  return canvas;
}
