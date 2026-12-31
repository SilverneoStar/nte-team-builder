// The switch at the top of Tools (as on the ZZZ builder): Compare gear (#tools),
// Compare (#compare: two teams, Espers or builds),
// the Cartridge checker (#cartridge-checker) and the Esper collection (#collection).
export default function ToolSwitch({ current }) {
  const items = [
    { id: 'tools', label: 'Compare gear' },
    { id: 'compare', label: 'Compare' },
    { id: 'cartridge-checker', label: 'Cartridge checker' },
    { id: 'collection', label: 'Esper collection' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'worth-pulling', label: 'Worth pulling' },
    { id: 'damage-sim', label: 'Damage sim' },
    { id: 'pull-calculator', label: 'Pull calculator' },
    { id: 'pull-simulator', label: 'Pull simulator' },
  ];
  return (
    <nav className="toolswitch" aria-label="Tools">
      {items.map((it) => (
        <a key={it.id} href={`#${it.id}`} className="chip" aria-current={current === it.id ? 'page' : undefined}>
          {it.label}
        </a>
      ))}
    </nav>
  );
}
