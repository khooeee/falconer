import type { Environment } from '../../shared/environment';
import { checkEnvironment } from '../environment/checkEnvironment';
import { isaacFolder } from '../isaac/isaacFolder';
import { cubepickFolder } from './cubepickFolder';

const POLICIES = ['scripted', 'random', 'agent'];
const ABSENT = 'Cubepick needs Inspect Robots, which is not installed yet. It takes about 30 MB.';

/** Isaac's environment when there is one, since it has Cubepick too. Otherwise Cubepick's own. */
export async function readCubepickEnvironment(): Promise<Environment> {
  const isaac = await checkEnvironment(isaacFolder(), POLICIES, ABSENT);
  return isaac.problem === null ? isaac : checkEnvironment(cubepickFolder(), POLICIES, ABSENT);
}
