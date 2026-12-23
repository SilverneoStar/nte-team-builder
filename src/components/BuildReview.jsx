// Cortado's check of a saved build (My build): what's missing, instead of a
// score (lib/checks.js).
import { useMemo } from 'react';
import { buildChecks } from '../lib/checks.js';
import Checks from './Checks.jsx';

// Cortado's checks on a saved build.
export default function BuildReview({ characterId, build, onFill }) {
  const checks = useMemo(() => buildChecks(characterId, build), [characterId, build]);
  return <Checks title="Cortado’s build check" checks={checks} onFill={onFill} />;
}
