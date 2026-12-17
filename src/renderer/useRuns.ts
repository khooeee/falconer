import { useEffect, useState } from 'react';
import { isActive } from '../shared/isActive';
import type { Run } from '../shared/run';
import { usePolled } from './usePolled';

const listRuns = () => window.falconer.listRuns();

/** All runs, kept up to date. Checks often only while a run is going. */
export function useRuns(): { runs: Run[] | null; refresh: () => Promise<void> } {
  const [busy, setBusy] = useState(false);
  const [runs, refresh] = usePolled(listRuns, busy ? 700 : 5000);
  const active = runs?.some(isActive) ?? false;
  useEffect(() => setBusy(active), [active]);
  useEffect(() => window.falconer.onRunEnded(() => void refresh()), [refresh]);
  return { runs, refresh };
}
