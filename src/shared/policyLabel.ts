import type { RunRequest } from './runRequest';

/** The name shown for a run's policy. */
export function policyLabel({ policy, model }: Pick<RunRequest, 'policy' | 'model'>): string {
  if (policy === 'script') return 'Script';
  if (policy === 'script-drop') return 'Script that drops a cube';
  return model.split('/').at(-1) || 'AI model';
}
