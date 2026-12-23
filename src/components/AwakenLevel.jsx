// A0 to A6 picker: how many Awakenings an Esper has. One tap per level, so it
// works the same with a mouse or a thumb.
import { awakenUnit } from '../data/characters.js';
import { useEffect, useState } from 'react';
import { awakenLevel, onAwakenLevels, setAwakenLevel } from '../lib/awakenLevels.js';

// Hook: a character's saved awakening level.
export function useAwakenLevel(id) {
  const [n, setN] = useState(() => awakenLevel(id));
  useEffect(() => {
    setN(awakenLevel(id));
    return onAwakenLevels(() => setN(awakenLevel(id)));
  }, [id]);
  return [n, (v) => setAwakenLevel(id, v)];
}

// Awakening level picker.
export default function AwakenLevel({ id, name, compact = false }) {
  const [n, set] = useAwakenLevel(id);
  return (
    <div
      className={`awaken-level${compact ? ' is-compact' : ''}`}
      role="radiogroup"
      aria-label={`${name ?? 'Esper'} Awakenings`}
    >
      {[0, 1, 2, 3, 4, 5, 6].map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={n === v}
          className={v <= n && v > 0 ? 'is-on' : ''}
          onClick={() => set(v)}
          title={
            v === 0
              ? 'No Awakenings (one copy)'
              : `${v} Awakening${v > 1 ? 's' : ''} (${v} ${awakenUnit(id)}${v > 1 ? 's' : ''})`
          }
        >
          A{v}
        </button>
      ))}
    </div>
  );
}
