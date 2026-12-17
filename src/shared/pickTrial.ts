import { isActive } from './isActive.ts';
import type { Run } from './run';
import type { Trial } from './trial';

export interface PickedTrial {
  run: Run;
  trial: Trial;
}

/** The trial the user chose, or else the one worth watching: the live one, or the latest one done. */
export function pickTrial(runs: Run[], chosen: { run: string; trial: string } | null): PickedTrial | null {
  if (chosen) {
    const run = runs.find((candidate) => candidate.path === chosen.run);
    const trial = run?.trials.find((candidate) => candidate.id === chosen.trial);
    if (run && trial) return { run, trial };
  }
  const run = runs.find(isActive) ?? runs.find((candidate) => candidate.trials.length > 0);
  const trial = run?.trials.findLast((candidate) => candidate.outcome !== 'waiting') ?? run?.trials[0];
  return run && trial ? { run, trial } : null;
}
