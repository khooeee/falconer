import type { Environment } from '../../shared/environment';
import { profileOf } from '../../shared/tasks/profileOf';
import { readCubepickEnvironment } from '../cubepick/readCubepickEnvironment';
import { readIsaacEnvironment } from '../isaac/readIsaacEnvironment';
import { readMujocoEnvironment } from '../mujoco/readMujocoEnvironment';

/** The Python environment a task runs in, and whether it has everything a run needs. */
export function readEnvironment(task: string): Promise<Environment> {
  const profile = profileOf(task);
  if (profile.needsIsaac) return readIsaacEnvironment();
  return profile.env === 'mujoco' ? readMujocoEnvironment() : readCubepickEnvironment();
}
