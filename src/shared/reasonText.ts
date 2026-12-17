import { profileOf } from './tasks/profileOf.ts';

const REASONS: Record<string, string> = {
  max_steps: 'Ran out of steps',
  give_up: 'Gave up',
};

/** Why a trial ended, in plain words. Unknown reasons are shown as they are. */
export function reasonText(reason: string | null, task: string): string {
  if (!reason) return '';
  return profileOf(task).reasons[reason] ?? REASONS[reason] ?? reason;
}
