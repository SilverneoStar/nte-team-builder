// The hash router: which page and item the address points to.
import { useEffect, useState } from 'react';

// Tiny hash router: #builder, #my-espers, #characters, #character-<id>[~tab], #arcs,
// #arcs-<type>, #arc-<id>, #console, #console-<id>, #achievements,
// #achievements-<category>, #endgame, #endgame-crucible, #endgame-<stage>, #endgame-999-nights, #endgame-terminal-depths, #tools, #tools-<id>, #glossary, #news.
// Hashes stay plain tokens so links work everywhere the app is hosted.
export const VIEWS = [
  { id: 'builder', label: 'Team Builder' },
  { id: 'news', label: 'What’s New' },
  { id: 'my-espers', label: 'My Espers' },
  { id: 'characters', label: 'Espers' },
  { id: 'arcs', label: 'Arcs' },
  { id: 'console', label: 'Console' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'endgame', label: 'Game Modes' },
  { id: 'tools', label: 'Tools' },
  { id: 'glossary', label: 'Glossary' },
];

// Turn the URL hash into a route.
export function parseHash(hash) {
  const h = (hash || '').replace(/^#/, '');
  // The hidden Tea Room (not in the menu: Matcha leads there).
  if (h === 'music') return { view: 'music' };
  // #character-<id>~mine opens straight on a tab (My build).
  if (h.startsWith('character-')) {
    const [characterId, tab] = h.slice(10).split('~');
    return { view: 'characters', characterId, tab };
  }
  if (h.startsWith('arc-')) return { view: 'arcs', arcId: h.slice(4) };
  if (h.startsWith('arcs-')) return { view: 'arcs', arcType: h.slice(5) };
  if (h.startsWith('achievements-')) return { view: 'achievements', category: h.slice(13) };
  if (h.startsWith('endgame-')) return { view: 'endgame', stageId: h.slice(8) };
  if (h.startsWith('console-')) return { view: 'console', characterId: h.slice(8) };
  // #collection and #cartridge-checker: the other Tools pages.
  if (h === 'collection') return { view: 'tools', tool: 'collection', characterId: null };
  if (h === 'cartridge-checker') return { view: 'tools', tool: 'cartridges', characterId: null };
  if (h === 'pull-calculator') return { view: 'tools', tool: 'pulls', characterId: null };
  // #compare: Tools' Compare (two teams, Espers or builds).
  if (h === 'compare') return { view: 'tools', tool: 'compare', characterId: null };
  // #pull-simulator: Tools' Pull simulator (roll for fun).
  if (h === 'damage-sim') return { view: 'tools', tool: 'damage', characterId: null };
  if (h === 'pull-simulator') return { view: 'tools', tool: 'sim', characterId: null };
  // #inventory: Tools' Inventory (materials you own and what's left to farm).
  if (h === 'inventory') return { view: 'tools', tool: 'inventory', characterId: null };
  // #worth-pulling: Tools' Worth pulling (banner and Esper advice).
  if (h === 'worth-pulling') return { view: 'tools', tool: 'worth', characterId: null };
  if (h.startsWith('tools-')) return { view: 'tools', characterId: h.slice(6) };
  if (VIEWS.some((v) => v.id === h)) return { view: h, characterId: null };
  return { view: 'builder', characterId: null };
}

// Go to a route.
export function navigate(target) {
  if (window.location.hash !== `#${target}`) window.location.hash = target;
}

// Hook: the current route.
export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
