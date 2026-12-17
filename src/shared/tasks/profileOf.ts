import { taskTitle } from '../taskTitle.ts';
import { stackCubes } from './stackCubes.ts';
import type { TaskProfile } from './taskProfile';
import { TASKS } from './tasks.ts';

/** A task's profile. Tasks Falconer does not know, from runs made in a terminal, are taken for Isaac ones. */
export function profileOf(task: string): TaskProfile {
  return TASKS.find(({ id }) => id === task) ?? { ...stackCubes, id: task, title: taskTitle(task) };
}
