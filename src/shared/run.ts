import type { RunRequest } from './runRequest';
import type { Trial } from './trial';

export type RunStatus = 'starting' | 'running' | 'finished' | 'stopped' | 'error';

/** One `inspect-robots run`, read from its folder. */
export interface Run {
  path: string;
  task: string;
  policy: string;
  startedAt: string;
  status: RunStatus;
  trials: Trial[];
  error: string | null;
  /** What it was started with. Null for runs started outside the app. */
  request: RunRequest | null;
}
