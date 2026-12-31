// Game text with stat names and numbers highlighted.
import { statParts } from '../lib/statText.js';
import Plain from './Plain.jsx';

// Game text with stat names and values highlighted. With an Esper’s `id`, the
// game's odd names are explained too.
export default function StatText({ id, children }) {
  if (typeof children !== 'string') return children ?? null;
  if (id)
    return (
      <Plain id={id} rest={(s) => <StatText>{s}</StatText>}>
        {children}
      </Plain>
    );
  return statParts(children).map((p, i) =>
    p.t === 'text' ? (
      p.s
    ) : (
      <b key={i} className={p.t === 'key' ? 'hl-key' : 'hl-num'}>
        {p.s}
      </b>
    ),
  );
}
