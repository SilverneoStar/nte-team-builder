// Character picker for one team slot (bottom sheet on phones).
import { useDialog } from '../lib/a11y.js';
import Roster from './Roster.jsx';

// Character picker for one team slot. A sheet from the bottom on phones,
// a dialog on wider screens, so nobody has to scroll down to the roster.
export default function PickDialog({ slot, members, analysis, usage, onPick, onClose }) {
  const box = useDialog(onClose);

  return (
    <div className="dialog-backdrop dialog-backdrop--sheet" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog dialog--sheet" role="dialog" aria-modal="true" aria-labelledby="pick-title" ref={box}>
        <header className="dialog__head">
          <h2 id="pick-title" className="section-title">
            Add to slot {slot + 1}
          </h2>
          <button className="btn btn--quiet" onClick={onClose}>
            Close
          </button>
        </header>
        <Roster members={members} analysis={analysis} usage={usage} onPick={onPick} />
      </div>
    </div>
  );
}
