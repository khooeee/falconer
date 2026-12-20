import { cubepick } from './cubepick.ts';
import { mujocoStack } from './mujocoStack.ts';
import { stackCubes } from './stackCubes.ts';
import type { TaskProfile } from './taskProfile';

/** The tasks Falconer can start, in the order the sidebar lists them. */
export const TASKS: TaskProfile[] = [stackCubes, mujocoStack, cubepick];
