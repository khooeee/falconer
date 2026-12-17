import { reasonText } from './reasonText.ts';
import type { Trial } from './trial';

const TEXT = { waiting: 'Not started', running: 'Running now', stopped: 'Stopped before it finished' } as const;

/** What happened in a trial, in a few words. */
export function outcomeText({ outcome, reason }: Trial): string {
  if (outcome === 'waiting' || outcome === 'running' || outcome === 'stopped') return TEXT[outcome];
  return reasonText(reason) || (outcome === 'success' ? 'Succeeded' : 'Did not succeed');
}
