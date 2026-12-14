// The switch at the top of Tools (as on the ZZZ builder): Compare gear (#tools),
// the Cartridge checker (#cartridge-checker) and the Esper collection (#collection).
export default function ToolSwitch({ current }) {
  const items = [
    { id: 'tools', label: 'Compare gear' },
    { id: 'cartridge-checker', label: 'Cartridge checker' },
    { id: 'collection', label: 'Esper collection' },
    { id: 'worth-pulling', label: 'Worth pulling' },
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
