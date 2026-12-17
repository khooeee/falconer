import type { Environment } from '../../shared/environment';
import { profileOf } from '../../shared/tasks/profileOf';
import { readCubepickEnvironment } from '../cubepick/readCubepickEnvironment';
import { readIsaacEnvironment } from '../isaac/readIsaacEnvironment';

/** The Python environment a task runs in, and whether it has everything a run needs. */
export function readEnvironment(task: string): Promise<Environment> {
  return profileOf(task).needsIsaac ? readIsaacEnvironment() : readCubepickEnvironment();
}
