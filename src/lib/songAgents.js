// Which characters a song belongs to, going by the names in its title and album
// ("Lacrimosa Theme" is Lacrimosa's). Each character is matched by the
// names fans and the soundtrack use for them, as whole words in the same case,
// so "Lacrimosa" counts while a word inside another doesn't. Names that are also
// everyday words or song titles ("Chaos", "Mint", "Exe") are left out.
// Also published as music/people.json when the site is built (vite.config.js),
// for the other game's Tea Room and the café's Music Room.
import { CHARACTERS } from '../data/characters.js';
import { songPeople } from './songPeople.js';

const ALIASES = {
  zero: ['Esper Zero'],
  akane: ['Akane'],
  // Names that are everyday words or song titles: matched only in full.
  chaos: [],
  mint: [],
  exe: [],
};
// First names that would catch too much on their own.
const SKIP_FIRST = new Set(['Esper']);
// Short names songs use for factions.
const FACTION_SHORT = {
  'Bureau of Anomaly Control': ['Anomaly Control'],
  'Eibon Antique Shop': ['Eibon'],
  'Sterry Express': ['Sterry'],
};

export const PEOPLE = songPeople({
  characters: CHARACTERS,
  aliases: ALIASES,
  skipFirst: SKIP_FIRST,
  short: FACTION_SHORT,
});
