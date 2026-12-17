import type { Run } from './run';

export function isActive(run: Run): boolean {
  return run.status === 'starting' || run.status === 'running';
}
