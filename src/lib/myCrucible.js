// The reader's own Hunter's Crucible teams (Endgame tab), ported from the ZZZ
// builder's "Your teams": the team used (or suggested) per boss, with the
// difficulty and score, kept in this browser and exported as a card. Shape:
//   { kind: 'used' | 'suggest', stages: { [stageId]: { team: [id|null ×4], difficulty, score } } }
import { TEAM_SIZE } from './analyze.js';

const KEY = 'nte-team-builder:myCrucible';

// Blank endgame teams.
export const emptyMine = () => ({ kind: 'used', stages: {} });
export const emptyStage = () => ({ team: Array(TEAM_SIZE).fill(null), difficulty: null, score: null });

// Read endgame teams.
export function loadMine() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!v || typeof v !== 'object' || Array.isArray(v)) return emptyMine();
    const stages = {};
    for (const [id, s] of Object.entries(v.stages ?? {})) {
      stages[id] = {
        team: Array.from({ length: TEAM_SIZE }, (_, k) => s?.team?.[k] ?? null),
        difficulty: s?.difficulty ?? null,
        score: Number.isFinite(s?.score) ? s.score : null,
      };
    }
    return { kind: v.kind === 'suggest' ? 'suggest' : 'used', stages };
  } catch {
    return emptyMine();
  }
}

// Save endgame teams.
export function saveMine(mine) {
  try {
    localStorage.setItem(KEY, JSON.stringify(mine));
    return true;
  } catch {
    return false;
  }
}

// True when a stage is filled.
export const stageFilled = (s) => Boolean(s && (s.team.some(Boolean) || s.score != null));
/** Filled stages in the game's order: [{ stage, entry }]. */
export const filledStages = (mine, stages) =>
  stages.filter((st) => stageFilled(mine.stages[st.id])).map((st) => ({ stage: st, entry: mine.stages[st.id] }));
// True when any stage is filled.
export const hasMine = (mine, stages) => filledStages(mine, stages).length > 0;
