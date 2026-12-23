// Limited banner history: every limited S-rank Esper's banners, new and rerun,
// used by "Worth pulling" (Tools → Esper collection) to say who's on a banner
// now and how long since the others last ran. Dates are the banner's start and
// end days (UTC+8); lib/availability.js has the opening and closing times. Add each phase as it's announced.
// `characters`: debuts. `reruns`: returning Espers.
export const BANNERS = [
  { v: '1.0', phase: 1, start: '2026-04-29', end: '2026-05-13', characters: ['nanally'] },
  { v: '1.0', phase: 2, start: '2026-05-13', end: '2026-06-03', characters: ['hotori'] },
  { v: '1.1', phase: 1, start: '2026-06-03', end: '2026-06-24', characters: ['lacrimosa'] },
  { v: '1.1', phase: 2, start: '2026-06-24', end: '2026-07-08', characters: ['chaos'] },
  { v: '1.2', phase: 1, start: '2026-07-08', end: '2026-07-29', characters: ['shinku'] },
  { v: '1.2', phase: 2, start: '2026-07-29', end: '2026-08-19', characters: ['iroi'] },
  { v: '1.3', phase: 1, start: '2026-08-19', end: '2026-09-09', characters: ['zankou'], reruns: ['nanally'] },
  { v: '1.3', phase: 2, start: '2026-09-09', end: '2026-09-30', characters: ['linko'], reruns: ['hotori'] },
  { v: '1.4', phase: 1, start: '2026-09-30', end: '2026-10-21', characters: ['blackbird'], reruns: ['lacrimosa'] },
  { v: '1.4', phase: 2, start: '2026-10-21', end: '2026-11-11', characters: ['akane'] },
  { v: '1.5', phase: 1, start: '2026-11-11', end: '2026-12-02', characters: ['elyms'], reruns: ['shinku'] },
  { v: '1.5', phase: 2, start: '2026-12-02', end: '2026-12-23', characters: ['exe'], reruns: ['chaos'] },
  { v: '1.6', phase: 1, start: '2026-12-23', end: '2027-01-13', characters: ['nitsa'], reruns: ['iroi'] },
  { v: '1.6', phase: 2, start: '2027-01-13', end: '2027-02-03', characters: ['ellie'], reruns: ['zankou'] },
];
