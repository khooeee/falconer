import type { RunRequest } from './runRequest';
import { profileOf } from './tasks/profileOf.ts';

/** What the New run form starts with: the last run of this task, or its defaults with the last model used. */
export function firstRequest(task: string, last: RunRequest | null): RunRequest {
  if (last?.task === task) return last;
  return {
    task,
    policy: 'script',
    model: last?.model ?? 'anthropic/claude-opus-5-5',
    serverUrl: last?.serverUrl ?? '',
    ...profileOf(task).defaults,
  };
}
