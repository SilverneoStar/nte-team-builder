// Official element and role icons in public/icons/ (see NOTICE.md).
const BASE = import.meta.env.BASE_URL;

// Paths to icons.
export const elementIconUrl = (elementId) => `${BASE}icons/elements/${elementId}.webp`;
// Just the element symbol, cut out of its round badge (transparent background).
export const elementSymbolUrl = (elementId) => `${BASE}icons/element-symbols/${elementId}.webp`;
export const roleIconUrl = (role) => `${BASE}icons/roles/${role.toLowerCase()}.webp`;
export const cartridgeIconUrl = (id) => `${BASE}icons/cartridges/${id}.webp`;
export const arcTypeIconUrl = (type) => `${BASE}icons/arc-types/${type.toLowerCase()}.webp`;

// Material icons we have files for (public/icons/materials/<slug>.webp).
const MATERIAL_ICONS = new Set([
  'bronze-carrota',
  'gold-carrota',
  'silver-carrota',
  'manhole-thug',
  'manhole-crook',
  'manhole-boss',
  'beaty',
  'versey',
  'harmony',
  'iron-appleseed',
  'silver-appleseed',
  'golden-appleseed',
  'beginner-drama-core',
  'master-drama-core',
  'collectors-drama-core',
  'flavorless-cold-dessert',
  'plain-cold-dessert',
  'special-cold-dessert',
  'liquid-dream-trial-kit',
  'liquid-dream-travel-kit',
  'liquid-dream-can',
  'light-dye',
  'colorless-dye',
  'chaotic-dye',
  'colorful-ticket-stub',
  'eternal-memory',
  'fons',
  'a-page-from-delusions-shore',
  'beetle-coin',
  'solid-dice',
  'fabricated-dice',
  'city-stamina',
  'heterogeneous-unit',
  'riftcrystal',
  's-class-standard-character-selection-box',
  'eternal-shell-song',
  'de-noise-solution',
  'arc-light-trove',
  'a-handwritten-letter',
  'character-pixels',
  'tri-key',
  'smoldering-branches',
  'lost-piece',
  'warp-piece',
  'puka-membership-program-s-class-arc-selection-box',
  'character-esper-ability-selection-box-ii',
  'character-esper-ability-selection-box-i',
  'development-exp-selection-box-ii',
  'development-exp-selection-box-i',
  'annulith',
  'anomaly-hunt-material-selection-box',
  'arc-ascension-material-selection-box-i',
  'character-esper-material-selection-box-i',
  'anomaly-material-selection-box-i',
  'black-hat',
  'blurred-numeral',
  'blurred-silhouette',
  'chaos-silhouette',
  'charging-knight-spark-plug',
  'co',
  'confessional-flower-seed',
  'distorted-numeral',
  'doves-flutter',
  'dreamless-seed',
  'dress-hem-of-vanity',
  'elite-hunter-guide',
  'expansion-core',
  'fading-silhouette',
  'first-expectations',
  'fng',
  'good-boy-stamp',
  'heart-racing-night',
  'hesitation-of-the-waves',
  'hollowflower-seed',
  'known-weariness',
  'lost-whispers',
  'nest-guard-fragment',
  'nestlings-longing',
  'obscure-whispers',
  'paradoxical-whispers',
  'resonance-of-faith',
  'rising-hunter-guide',
  'senior-hunter-guide',
  'suspended-delusions',
  'suspended-whispers',
  'synchronicity-of-thought',
  'tear-of-the-sea',
  'the-olive-branch',
  'the-second-self',
  'transcendent-delusions',
  'unsolved-numeral',
  'water-moon-pick',
  'white-rose',
  'yearning-delusions',
]);

// A material name as a file-safe slug.
export const materialSlug = (name) =>
  name
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** URL of a material's icon, or null when we don't have one yet. */
// Icons replaced under the same file name: a version makes browsers fetch the new copy.
const ICON_VERSION = {
  // (all default to 3; entries here only if bumped again)
  'hollowflower-seed': 4, // new in-game art (CN 1.5), Nov 2026
};
// Path to a material's icon, or null.
export function materialIconUrl(name) {
  const slug = materialSlug(name);
  if (!MATERIAL_ICONS.has(slug)) return null;
  // v3: every icon upscaled for sharper detail (Nov 2026).
  return `${BASE}icons/materials/${slug}.webp?v=${ICON_VERSION[slug] ?? 3}`;
}
