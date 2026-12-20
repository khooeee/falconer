import type { Environment } from '../../shared/environment';
import { checkEnvironment } from '../environment/checkEnvironment';
import { mujocoFolder } from './mujocoFolder';

const POLICIES = ['mujoco_script', 'agent'];
const ABSENT = 'MuJoCo needs Inspect Robots and the falconer-mujoco package, which are not installed yet. It takes about 200 MB.';

/** The MuJoCo environment Falconer installs itself. */
export function readMujocoEnvironment(): Promise<Environment> {
  return checkEnvironment(mujocoFolder(), POLICIES, ABSENT);
}
