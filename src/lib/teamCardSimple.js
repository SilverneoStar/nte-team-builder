// The simplified team image: four Espers as holo trading cards in a binder
// page, gear on the card backs below, and reactions, elements and roles at
// the bottom. Same data as the other layouts, drawn at 1288×725.
import { loadImage } from './loadImage.js';
import { loadArcArt } from './arcPlayer.js';
import { portraitPath } from './portraits.js';
import { BODY, MONO, ensureFonts, rankFace, roundRect } from './teamCard.js';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { ELEMENT_BY_ID } from '../data/elements.js';
import { ARC_BY_ID } from '../data/arcs.js';
import { CARTRIDGE_BY_ID } from '../data/gear.js';
import { loadoutOf } from './teamsReducer.js';
import { analyzeTeam } from './analyze.js';
import { encodeCardCode } from './cardCode.js';
import { qrText } from './qr.js';
import { SHOW_TEAM_SYNERGY, synergyScore } from './synergy.js';

const W = 1288;
const H = 725;
const PINK = '#ff5f9e';
const SOFT = '#ff8dbb';
const HEAD = '"Inter Display", Inter, "IBM Plex Sans", system-ui, sans-serif';

/** Text with letter spacing where the browser supports it; returns the width. */
function spaced(ctx, text, x, y, px) {
  const has = 'letterSpacing' in ctx;
  if (has) ctx.letterSpacing = `${px}px`;
  ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width;
  if (has) ctx.letterSpacing = '0px';
  return w;
}

/** Shrinks text from `size` to `min` until it fits `w`, then cuts it with "…" if it still doesn't. */
function fitText(ctx, text, x, y, w, size, min, weight, family) {
  let px = size;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > min && ctx.measureText(text).width > w) {
    px -= 0.5;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  let t = text;
  while (t.length > 1 && ctx.measureText(t).width > w) t = `${t.slice(0, -2)}…`;
  ctx.fillText(t, x, y);
  return ctx.measureText(t).width;
}

/** The holo foil: a conic sweep of pink, cyan and violet (a linear one on older browsers). */
function foil(ctx, x, y, w, h) {
  const stops = ['#ff7eb6', '#ffd1e6', '#8fe3ff', '#b89bff', '#ff7eb6'];
  const g = ctx.createConicGradient
    ? ctx.createConicGradient((210 * Math.PI) / 180, x + w / 2, y + h / 2)
    : ctx.createLinearGradient(x, y, x + w, y + h);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

/** A tilted sticker with text, centred on (cx, cy). */
function sticker(ctx, text, cx, cy, deg, { fill, fg, font, h, padX = 12, small, smallFont }) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.font = font;
  const tw = ctx.measureText(text).width;
  ctx.font = smallFont ?? font;
  const sw = small ? ctx.measureText(small).width + small.length * 2 : 0;
  const w = Math.max(tw, sw) + padX * 2;
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = typeof fill === 'function' ? fill(-w / 2, -h / 2, w, h) : fill;
  roundRect(ctx, -w / 2, -h / 2, w, h, 9);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = font;
  ctx.fillText(text, 0, small ? 3 : h * 0.3);
  if (small) {
    ctx.font = smallFont;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5a2340';
    spaced(ctx, small, -sw / 2, h / 2 - 8, 2);
  }
  ctx.restore();
}

/** One trading card in its binder pocket. */
function tradingCard(ctx, x, y, w, h, c, { art, elIcon, roleIcon, lo, ace }) {
  // Pocket.
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();
  const fx = x + 8;
  const fy = y + 8;
  const fw = w - 16;
  const fh = h - 16;
  if (!c) {
    ctx.strokeStyle = 'rgba(255,95,158,0.35)';
    ctx.setLineDash([6, 5]);
    roundRect(ctx, fx, fy, fw, fh, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#a98b9a';
    ctx.font = `600 15px ${BODY}`;
    ctx.textAlign = 'center';
    ctx.fillText('Open slot', fx + fw / 2, fy + fh / 2);
    ctx.textAlign = 'left';
    return;
  }
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = foil(ctx, fx, fy, fw, fh);
  roundRect(ctx, fx, fy, fw, fh, 12);
  ctx.fill();
  ctx.restore();
  const ix = fx + 6;
  const iy = fy + 6;
  const iw = fw - 12;
  const ih = fh - 12;
  ctx.save();
  roundRect(ctx, ix, iy, iw, ih, 8);
  ctx.clip();
  ctx.fillStyle = '#1d1119';
  ctx.fillRect(ix, iy, iw, ih);
  // Art, covering the window, anchored near the top so faces stay in view.
  const ay = iy + 30;
  const ah = ih - 30 - 46;
  if (art) {
    const s = Math.max(iw / art.width, ah / art.height);
    const dw = art.width * s;
    const dh = art.height * s;
    ctx.drawImage(art, ix + (iw - dw) / 2, ay + (ah - dh) * 0.25, dw, dh);
  }
  // Holo sheen across the art.
  const sheen = ctx.createLinearGradient(ix, ay, ix + iw, ay + ah);
  sheen.addColorStop(0.3, 'rgba(255,180,220,0)');
  sheen.addColorStop(0.42, 'rgba(255,180,220,0.22)');
  sheen.addColorStop(0.5, 'rgba(160,230,255,0.2)');
  sheen.addColorStop(0.62, 'rgba(160,230,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(ix, ay, iw, ah);
  // Name bar.
  ctx.fillStyle = 'rgba(20,8,16,0.88)';
  ctx.fillRect(ix, iy, iw, 30);
  ctx.fillStyle = '#fff';
  fitText(ctx, c.name, ix + 9, iy + 20, iw - 64, 15, 11, 800, HEAD);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffc2dc';
  ctx.font = `700 11px ${MONO}`;
  const rx = ix + iw - 9 - (elIcon ? 22 : 0);
  ctx.fillText(c.rarity ?? '', rx, iy + 19);
  ctx.textAlign = 'left';
  if (elIcon) ctx.drawImage(elIcon, ix + iw - 9 - 18, iy + 6, 18, 18);
  // Type line.
  const by = iy + ih - 46;
  const bg = ctx.createLinearGradient(0, by, 0, iy + ih);
  bg.addColorStop(0, '#2a1522');
  bg.addColorStop(1, '#1a0d15');
  ctx.fillStyle = bg;
  ctx.fillRect(ix, by, iw, 46);
  ctx.fillStyle = PINK;
  ctx.fillRect(ix, by, iw, 2);
  let tx = ix + 9;
  if (roleIcon) {
    ctx.drawImage(roleIcon, tx, by + 9, 14, 14);
    tx += 19;
  }
  ctx.fillStyle = '#ffd0e3';
  ctx.font = `700 11px ${MONO}`;
  const el = ELEMENT_BY_ID[c.element]?.name ?? '';
  spaced(ctx, `${(c.roles?.[0] ?? '').toUpperCase()} · ${el.toUpperCase()}`, tx, by + 20, 0.7);
  ctx.fillStyle = '#cdb7c3';
  ctx.font = `500 10.5px ${BODY}`;
  ctx.fillText(`A${lo.awakenings?.length ?? 0}${lo.level ? ` · Lv ${lo.level}` : ''}`, ix + 9, by + 37);
  ctx.restore();
  if (ace)
    sticker(ctx, 'ACE', x + 22, y + 66, -10, { fill: PINK, fg: '#fff', font: `900 13px ${HEAD}`, h: 22, padX: 10 });
}

/** Wraps text into at most `lines` lines of `w`, the last one cut with "…" if needed. */
function wrapLines(ctx, text, w, lines) {
  const out = [];
  let cur = '';
  for (const word of text.split(' ')) {
    const t = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(t).width <= w || !cur) cur = t;
    else {
      out.push(cur);
      cur = word;
    }
  }
  if (cur) out.push(cur);
  if (out.length > lines) out.splice(lines - 1, out.length, out.slice(lines - 1).join(' '));
  return out.map((l) => {
    let t = l;
    while (t.length > 1 && ctx.measureText(t).width > w) t = `${t.slice(0, -2)}…`;
    return t;
  });
}

/** A card back: the Arc in the Arc player style, the Cartridge set as a round badge, then the main stat. */
function cardBack(ctx, x, y, w, h, c, n, { lo, arcArt, cartIcon }) {
  ctx.fillStyle = '#1e1018';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,95,158,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (!c) return;
  ctx.fillStyle = '#fff';
  fitText(ctx, c.name, x + 13, y + 27, w - 90, 17, 12, 800, HEAD);
  ctx.fillStyle = '#ff9cc6';
  ctx.font = `600 10px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(`CARD 0${n}`, x + w - 13, y + 26);
  ctx.textAlign = 'left';
  ctx.strokeStyle = 'rgba(255,95,158,0.4)';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(x + 13, y + 37);
  ctx.lineTo(x + w - 13, y + 37);
  ctx.stroke();
  ctx.setLineDash([]);
  const arc = lo.arc && ARC_BY_ID[lo.arc];
  const cart = lo.cartridge && CARTRIDGE_BY_ID[lo.cartridge];
  // Arc in the site's Arc player style (case and disc, from loadArcArt).
  const S = 72;
  const ax = x + 9;
  const ay = y + 41;
  if (arcArt) ctx.drawImage(arcArt, ax, ay, S, S);
  else {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRect(ctx, ax + 4, ay + 4, S - 8, S - 8, 8);
    ctx.fill();
  }
  const tx = ax + S + 10;
  const tw = x + w - 13 - tx;
  ctx.fillStyle = SOFT;
  ctx.font = `700 9.5px ${MONO}`;
  spaced(ctx, 'ARC', tx, ay + 11, 0.8);
  ctx.fillStyle = '#fff';
  ctx.font = `700 13px ${BODY}`;
  wrapLines(ctx, arc?.name ?? 'No Arc', tw, 2).forEach((l, i) => ctx.fillText(l, tx, ay + 29 + i * 15));
  if (arc)
    tagPills(
      ctx,
      [
        { text: `${arc.rarity}-RANK`, color: { S: '#f3c14e', A: '#c08cff', B: '#5fb4ff' }[arc.rarity] ?? '#cdb7c3' },
        ...(arc.type ? [{ text: arc.type.toUpperCase(), color: '#cdb7c3' }] : []),
        ...(arc.signature === c.id ? [{ text: 'SIG', color: '#2fbf71', filled: true }] : []),
      ],
      tx,
      ay + 58,
      tw,
    );
  // Cartridge set: a round badge and its name.
  const cy = ay + 76;
  const D = 28;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ax + 4 + D / 2 + 1, cy + D / 2, D / 2, 0, Math.PI * 2);
  ctx.fillStyle = '#2a1522';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,141,187,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (cartIcon) {
    ctx.clip();
    ctx.drawImage(cartIcon, ax + 8, cy + 3, D - 6, D - 6);
  }
  ctx.restore();
  ctx.fillStyle = '#fff';
  fitText(
    ctx,
    cart?.name ?? 'No Cartridge set',
    ax + 4 + D + 11,
    cy + 13,
    x + w - 13 - (ax + 4 + D + 11),
    12,
    9.5,
    700,
    BODY,
  );
  ctx.fillStyle = '#cdb7c3';
  ctx.font = `500 10px ${MONO}`;
  ctx.fillText('CARTRIDGE SET', ax + 4 + D + 11, cy + 27);
  // Main stat.
  ctx.fillStyle = SOFT;
  ctx.font = `700 9.5px ${MONO}`;
  spaced(ctx, 'MAIN', ax + 4, cy + 47, 0.8);
  ctx.fillStyle = '#f0e3ea';
  fitText(ctx, lo.cartStats?.main?.stat ?? 'Not set', ax + 48, cy + 47, x + w - 13 - ax - 48, 11.5, 9, 400, MONO);
}

/** Small tag pills in a row from (x, baseline y); `tags` are { text, color, filled }. */
function tagPills(ctx, tags, x, y, maxW) {
  ctx.font = `700 9.5px ${MONO}`;
  let cx = x;
  tags.forEach((t) => {
    const w = ctx.measureText(t.text).width + 12;
    if (cx + w > x + maxW) return;
    roundRect(ctx, cx, y - 10, w, 15, 4);
    if (t.filled) {
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.fillStyle = '#fff';
    } else {
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = t.color;
    }
    ctx.fillText(t.text, cx + 6, y + 1);
    cx += w + 5;
  });
}

/** A rounded pink panel with a spaced heading and a content callback. */
function panel(ctx, x, y, w, h, title, draw) {
  ctx.fillStyle = 'rgba(255,95,158,0.07)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,95,158,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = SOFT;
  ctx.font = `700 10px ${BODY}`;
  spaced(ctx, title, x + 15, y + 20, 2.8);
  draw(x + 15, y + 42);
}

/** An outlined pill; returns the x after it. */
function chip(ctx, text, x, y) {
  ctx.font = `500 12.5px ${MONO}`;
  const w = ctx.measureText(text).width + 18;
  ctx.strokeStyle = SOFT;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y - 14, w, 20, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffc2dc';
  ctx.fillText(text, x + 9, y);
  return x + w + 8;
}

export async function renderSimpleCard(team, { base = '/', scale = 2 } = {}) {
  await ensureFonts(base);
  if (document.fonts?.load) await document.fonts.load(`900 54px ${HEAD}`).catch(() => null);
  const members = team.members.map((id) => (id ? CHARACTER_BY_ID[id] : null));
  const los = members.map((c) => c && loadoutOf(team, c.id));
  const load = (src) => loadImage(src);
  const [arts, arcArts, cartIcons, mascot, matcha] = await Promise.all([
    Promise.all(members.map((c) => (c ? load(`${base}characters/hd/${portraitPath(c.id)}`) : null))),
    Promise.all(los.map((lo) => (lo?.arc ? loadArcArt(base, lo.arc, 256) : null))),
    Promise.all(los.map((lo) => (lo?.cartridge ? load(`${base}icons/cartridges/${lo.cartridge}.webp`) : null))),
    load(`${base}mascot.svg`),
    load(`${base}matcha/heart.webp`),
  ]);
  const elIds = [...new Set(members.filter(Boolean).map((c) => c.element))];
  const roleIds = [...new Set(members.filter(Boolean).flatMap((c) => c.roles ?? []))];
  const elIcons = Object.fromEntries(
    await Promise.all(elIds.map(async (id) => [id, await load(`${base}icons/elements/${id}.webp`)])),
  );
  const roleIcons = Object.fromEntries(
    await Promise.all(roleIds.map(async (r) => [r, await load(`${base}icons/roles/${r.toLowerCase()}.webp`)])),
  );
  const analysis = analyzeTeam(team.members);
  const syn =
    SHOW_TEAM_SYNERGY &&
    members.every(Boolean) &&
    synergyScore(team.members, Object.fromEntries(team.members.map((id) => [id, loadoutOf(team, id)])));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Binder page: dark leather with a pink glow, stitched edge.
  ctx.fillStyle = '#150b12';
  ctx.fillRect(0, 0, W, H);
  const g1 = ctx.createRadialGradient(W * 0.8, 0, 0, W * 0.8, 0, 800);
  g1.addColorStop(0, 'rgba(150,40,100,0.42)');
  g1.addColorStop(1, 'rgba(150,40,100,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);
  const g2 = ctx.createRadialGradient(0, H, 0, 0, H, 600);
  g2.addColorStop(0, 'rgba(120,80,255,0.16)');
  g2.addColorStop(1, 'rgba(120,80,255,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,95,158,0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  roundRect(ctx, 12, 12, W - 24, H - 24, 18);
  ctx.stroke();
  ctx.setLineDash([]);

  // Header.
  ctx.font = `600 11px ${BODY}`;
  ctx.fillStyle = '#c7a9b8';
  const kw = spaced(ctx, 'NEVERNESS TO EVERNESS · ESPER CARD BINDER · ', 52, 51, 3.5);
  ctx.fillStyle = SOFT;
  ctx.font = `700 11px ${BODY}`;
  spaced(ctx, 'TEAM PAGE', 52 + kw, 51, 3.5);
  const els = new Map();
  members.filter(Boolean).forEach((c) => els.set(c.element, (els.get(c.element) ?? 0) + 1));
  const reaction = analysis.trios?.[0]?.name ?? analysis.reactions?.[0]?.name;
  const line = reaction
    ? `${[...els].map(([e, n]) => `${n > 1 ? `${n} ` : ''}${ELEMENT_BY_ID[e]?.name ?? e}`).join(', ')}, ${reaction} on repeat.`
    : '';
  ctx.font = `italic 400 17px ${BODY}`;
  const lw = ctx.measureText(line).width;
  ctx.fillStyle = '#e3c7d4';
  ctx.textAlign = 'right';
  ctx.fillText(line, W - 372, 101);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.save();
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-1.5px';
  fitText(ctx, team.name || 'Untitled team', 50, 104, Math.max(260, W - 372 - lw - 80), 54, 32, 900, HEAD);
  ctx.restore();
  sticker(ctx, 'HOLO RARE', W - 232, 72, 5, {
    fill: (x, y, w, h) => {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      ['#ff9cc6', '#ffe2f0', '#9fe8ff', '#c8a8ff', '#ff9cc6'].forEach((c, i) => g.addColorStop(i / 4, c));
      return g;
    },
    fg: '#2a0d1b',
    font: `900 24px ${HEAD}`,
    h: 52,
    padX: 18,
    small: syn ? `SYNERGY ${syn.rank} · ${syn.score}` : reaction ? reaction.toUpperCase() : 'TEAM PAGE',
    smallFont: `700 9px ${MONO}`,
  });
  if (mascot) {
    ctx.drawImage(mascot, W - 120, 34, 78, 78);
    if (syn) rankFace(ctx, syn.rank, W - 120, 34, 78);
  }
  ctx.fillStyle = 'rgba(255,95,158,0.3)';
  ctx.fillRect(50, 126, W - 100, 1);

  // Cards and their backs.
  const gap = 26;
  const cw = (W - 104 - gap * 3) / 4;
  members.forEach((c, i) => {
    const x = 52 + i * (cw + gap);
    tradingCard(ctx, x, 140, cw, 276, c, {
      art: arts[i],
      elIcon: c && elIcons[c.element],
      roleIcon: c && roleIcons[c.roles?.[0]],
      lo: los[i] ?? {},
      ace: i === 0 && c,
    });
    cardBack(ctx, x, 428, cw, 172, c, i + 1, { lo: los[i] ?? {}, arcArt: arcArts[i], cartIcon: cartIcons[i] });
  });

  // Reactions, elements, roles.
  const unit = (W - 104 - 40) / 3.6;
  panel(ctx, 52, 612, unit * 1.6, 52, 'REACTIONS', (x, y) => {
    let cx = x;
    const list = [...(analysis.trios ?? []), ...(analysis.reactions ?? [])];
    if (!list.length) {
      ctx.fillStyle = '#f3e6ec';
      ctx.font = `500 12.5px ${MONO}`;
      ctx.fillText('No reactions yet', cx, y);
    }
    list.forEach((r) => {
      if (cx < 52 + unit * 1.6 - 80) cx = chip(ctx, r.name, cx, y);
    });
  });
  panel(ctx, 52 + unit * 1.6 + 20, 612, unit, 52, 'ELEMENTS', (x, y) => {
    let cx = x;
    ctx.font = `500 12.5px ${MONO}`;
    [...els].forEach(([e, n]) => {
      if (elIcons[e]) {
        ctx.drawImage(elIcons[e], cx, y - 14, 18, 18);
        cx += 24;
      }
      ctx.fillStyle = '#f3e6ec';
      const t = `${ELEMENT_BY_ID[e]?.name ?? e} ×${n}`;
      ctx.fillText(t, cx, y);
      cx += ctx.measureText(t).width + 14;
    });
  });
  panel(ctx, 52 + unit * 2.6 + 40, 612, unit, 52, 'ROLES', (x, y) => {
    ctx.fillStyle = '#f3e6ec';
    ctx.font = `500 12.5px ${MONO}`;
    const t = Object.entries(analysis.roleCounts ?? {})
      .filter(([, n]) => n)
      .map(([r, n]) => (n > 1 ? `${r} ×${n}` : r))
      .join(' · ');
    ctx.fillText(t, x, y);
  });

  // Footer: Matcha, credits and the link. The PNG keeps the team code for "upload this image".
  const code = encodeCardCode(team, loadoutOf);
  if (canvas.dataset) canvas.dataset.code = qrText('team', code);
  if (matcha) {
    const mh = 34;
    const mw = (matcha.width / matcha.height) * mh;
    ctx.drawImage(matcha, 82 - mw, H - 21 - mh, mw, mh);
  }
  ctx.font = `400 10.5px ${BODY}`;
  ctx.fillStyle = '#a98b9a';
  ctx.fillText(
    'Made with the NTE Team Builder · fan-made, unofficial · art © Hotta Studio / Perfect World Games · SilverStarneo',
    88,
    H - 28,
  );
  ctx.fillStyle = '#ff9cc6';
  ctx.textAlign = 'right';
  ctx.fillText('silverneostar.github.io/nte-team-builder', W - 52, H - 28);
  ctx.textAlign = 'left';
  return canvas;
}
