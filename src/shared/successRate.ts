import type { Trial } from './trial';

/** Such as `5 / 7`. Counts only trials that were scored, and says nothing until one has been. */
export function successRate(trials: Trial[]): string {
  const scored = trials.filter(({ outcome }) => outcome === 'success' || outcome === 'failure');
  const passed = scored.filter(({ outcome }) => outcome === 'success');
  return scored.length > 0 ? `${passed.length} / ${scored.length}` : '–';
}
