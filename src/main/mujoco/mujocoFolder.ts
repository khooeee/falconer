import path from 'node:path';
import { dataRoot } from '../paths';

/** Where Falconer installs the MuJoCo environment: Inspect Robots plus the falconer-mujoco package. */
export function mujocoFolder(): string {
  return path.join(dataRoot(), 'mujoco-env');
}
