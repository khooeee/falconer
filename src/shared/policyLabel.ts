import type { RunRequest } from './runRequest';
import { profileOf } from './tasks/profileOf.ts';

/** The name shown for a run's policy. */
export function policyLabel({ task, policy, model }: Pick<RunRequest, 'task' | 'policy' | 'model'>): string {
  if (policy === 'model') return model.split('/').at(-1) || 'AI model';
  return profileOf(task).policies.find(({ value }) => value === policy)?.name ?? policy;
}
