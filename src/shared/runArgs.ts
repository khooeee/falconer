import type { RunRequest } from './runRequest';
import { profileOf } from './tasks/profileOf.ts';

/** The `inspect-robots` arguments for a run, saved in `logDir`. */
export function runArgs(request: RunRequest, logDir: string): string[] {
  return ['run', ...profileOf(request.task).args(request), '--store-frames', '--no-prompt', '--log-dir', logDir];
}
