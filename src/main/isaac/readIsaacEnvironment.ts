import type { Environment } from '../../shared/environment';
import { checkEnvironment } from '../environment/checkEnvironment';
import { isaacFolder } from './isaacFolder';

/** The Python environment that has Isaac, and whether it has everything a run needs. */
export function readIsaacEnvironment(): Promise<Environment> {
  return checkEnvironment(
    isaacFolder(),
    ['stack_script', 'agent'],
    'Isaac is not installed in this folder. The README shows how to install it.',
  );
}
