// Draws the reader's Hunter's Crucible card ("Your teams" on the Endgame tab):
// one tile per boss they filled in, with the team, difficulty and score, and the
// total across bosses. Same look as the farming cards (charcoal panels, silver frame).
import { cardContext } from './cardTheme.js';
import { CHARACTER_BY_ID } from '../data/characters.js';
import { CRUCIBLE } from '../data/crucible.js';
import { portraitPath } from './portraits.js';
import { filledStages } from './myCrucible.js';
import { K, footer } from './farmCard.js';
import { loadLinkArt } from './cardLinks.js';
import {
  BODY,
  DISPLAY,
  EL,
  MONO,
  clipCard,
  drawBandBackdrop,
  drawMascot,
  drawSilverFrame,
  ensureFonts,
  evenBands,
  fitLine,
  loadImage,
  pill,
  roundRect,
} from './teamCard.js';

export const CRUX_W = 1600;
export const CRUX_H = 900;
const fmt = (n) => n.toLocaleString('en-US');
const bossSlug = (boss) => boss.toLowerCase().replace(/[^a-z0-9]+/g, '-');
// Difficulty pills, Easy → Ultra.
const DIFF = { easy: '#6fbf73', normal: '#4f9ee8', hard: '#a46be8', ultra: '#f2c14e' };

function circle(ctx, img, x, y, d, ring) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1c22';
  ctx.fill();
  ctx.clip();
  if (img) ctx.drawImage(img, x, y, d, d);
  ctx.restore();
  ctx.strokeStyle = ring;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2);
  ctx.stroke();
}

/** Renders the card, or null when nothing is filled in. */
export async function renderCrucibleCard(mine, { base = '/', scale = 2, theme = 'dark' } = {}) {
  const filled = filledStages(mine, CRUCIBLE.stages);
  if (!filled.length) return null;
  await Promise.all([ensureFonts(base), loadLinkArt(base)]);
  const W = CRUX_W;
  const H = CRUX_H;
  const ids = [...new Set(filled.flatMap((f) => f.entry.team.filter(Boolean)))];
  const [mascot, ...imgs] = await Promise.all([
    loadImage(`${base}mascot.svg`),
    ...filled.map((f) => loadImage(`${base}bosses/${f.stage.icon ?? bossSlug(f.stage.boss)}.webp?v=2`)),
    ...ids.map((id) => loadImage(`${base}characters/${portraitPath(id)}`)),
  ]);
  const bossImg = imgs.slice(0, filled.length);
  const face = new Map(ids.map((id, i) => [id, imgs[filled.length + i]]));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = cardContext(canvas, theme);
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = 'high';
  clipCard(ctx, W, H);
  ctx.fillStyle = K.bg;
  ctx.fillRect(0, 0, W, H);
  drawBandBackdrop(ctx, W, H, evenBands(H));

  const PAD = 32;
  // ---- Header ----
  const total = filled.reduce((n, f) => n + (f.entry.score ?? 0), 0);
  ctx.fillStyle = K.panel;
  roundRect(ctx, PAD, PAD, W - 2 * PAD, 96, 16);
  ctx.fill();
  ctx.strokeStyle = K.line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = K.pink;
  ctx.font = `700 14px ${MONO}`;
  ctx.fillText(mine.kind === 'suggest' ? 'TEAMS I SUGGEST' : 'MY RUN', PAD + 26, PAD + 32);
  ctx.fillStyle = K.fg;
  ctx.font = `italic 800 44px ${DISPLAY}`;
  ctx.fillText('HUNTER’S CRUCIBLE', PAD + 26, PAD + 76);
  const tw = ctx.measureText('HUNTER’S CRUCIBLE').width;
  ctx.fillStyle = K.muted;
  ctx.font = `600 18px ${BODY}`;
  ctx.fillText(`${filled.length === 1 ? 'One boss' : `${filled.length} bosses`}`, PAD + 26 + tw + 22, PAD + 73);
  if (total > 0) {
    const tx = W - PAD - 130;
    ctx.textAlign = 'right';
    ctx.fillStyle = K.muted;
    ctx.font = `700 13px ${MONO}`;
    ctx.fillText('TOTAL SCORE', tx, PAD + 38);
    ctx.fillStyle = '#f2c14e';
    ctx.font = `italic 800 40px ${DISPLAY}`;
    ctx.fillText(fmt(total), tx, PAD + 78);
    ctx.textAlign = 'left';
  }
  drawMascot(ctx, mascot, W - PAD - 108, PAD - 6, 104);

  // ---- Tiles: two columns, up to four rows ----
  const GAP = 14;
  const TOP = PAD + 96 + GAP;
  const BOTTOM = H - 74;
  const rows = Math.max(2, Math.ceil(filled.length / 2));
  const cols = filled.length === 1 ? 1 : 2;
  const TW = (W - 2 * PAD - (cols - 1) * GAP) / cols;
  const TH = Math.min(220, (BOTTOM - TOP - (rows - 1) * GAP) / rows);
  filled.forEach(({ stage, entry }, i) => {
    const x = PAD + (i % cols) * (TW + GAP);
    const y = TOP + Math.floor(i / cols) * (TH + GAP);
    ctx.fillStyle = K.panel;
    roundRect(ctx, x, y, TW, TH, 16);
    ctx.fill();
    ctx.strokeStyle = stage.weakness ? `${EL[stage.weakness] ?? K.line}88` : K.line;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Boss icon
    const B = TH - 28;
    ctx.fillStyle = K.inset;
    roundRect(ctx, x + 14, y + 14, B, B, 12);
    ctx.fill();
    if (bossImg[i]) {
      ctx.save();
      roundRect(ctx, x + 14, y + 14, B, B, 12);
      ctx.clip();
      ctx.drawImage(bossImg[i], x + 14, y + 14, B, B);
      ctx.restore();
    }

    // Name, stage, difficulty and score
    const tx = x + 14 + B + 18;
    const team = entry.team.filter(Boolean);
    const D = Math.min(76, TH - 64);
    const facesW = team.length ? team.length * D + (team.length - 1) * 10 : 0;
    const textW = TW - (tx - x) - facesW - 28;
    ctx.fillStyle = K.fg;
    ctx.font = `italic 800 ${TH > 150 ? 32 : 28}px ${DISPLAY}`;
    ctx.fillText(fitLine(ctx, stage.boss.toUpperCase(), textW, 18), tx, y + (TH > 150 ? 50 : 44));
    ctx.fillStyle = K.muted;
    ctx.font = `600 15px ${BODY}`;
    ctx.fillText(fitLine(ctx, stage.name, textW, 11), tx, y + (TH > 150 ? 76 : 68));
    let px = tx;
    const py = y + TH - 46;
    const diff = CRUCIBLE.difficulties.find((d) => d.id === entry.difficulty);
    if (diff) px += pill(ctx, px, py, diff.label.toUpperCase(), { bg: DIFF[diff.id], fg: '#121318', h: 24 }) + 8;
    if (stage.tallyOnly) px += pill(ctx, px, py, 'TALLY ONLY', { bg: '#3a2a34', fg: '#f3a6c8', h: 24 }) + 8;
    if (entry.score != null) {
      ctx.fillStyle = '#f2c14e';
      ctx.font = `italic 800 30px ${DISPLAY}`;
      ctx.fillText(fmt(entry.score), tx, py - 8);
    }

    // Team
    let fx = x + TW - 18 - facesW;
    const fy = y + (TH - D) / 2 - 8;
    for (const id of team) {
      const c = CHARACTER_BY_ID[id];
      circle(ctx, face.get(id), fx, fy, D, EL[c?.element] ?? K.line);
      ctx.fillStyle = K.fg;
      ctx.font = `600 13px ${BODY}`;
      ctx.textAlign = 'center';
      const nm = (c?.name ?? '').split(' ')[0];
      ctx.fillText(fitLine(ctx, nm, D + 8, 10), fx + D / 2, fy + D + 20);
      ctx.textAlign = 'left';
      fx += D + 10;
    }
  });

  footer(ctx, W, H, PAD, false, 30, mine.kind === 'suggest' ? 'Suggested teams' : 'Scores as entered by the player');
  drawSilverFrame(ctx, W, H);
  return canvas;
}
