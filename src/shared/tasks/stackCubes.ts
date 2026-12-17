import type { RunRequest } from '../runRequest';
import { modelArgs } from './modelArgs.ts';
import type { TaskProfile } from './taskProfile';

/** Stacking three cubes with a Franka arm in Isaac Lab. */
export const stackCubes: TaskProfile = {
  id: 'stack-cubes',
  title: 'Stack cubes',
  needsIsaac: true,
  policies: [
    { value: 'script', name: 'Script', about: 'Follows fixed steps using the cubes’ exact positions. Checks the setup for free.' },
    { value: 'script-drop', name: 'Script that drops a cube', about: 'Fails on purpose, to check that failures are scored as failures.' },
    { value: 'model', name: 'AI model', about: 'Looks through the cameras and decides each move. Hosted models cost money.' },
  ],
  modelNote: null,
  defaults: { layouts: 5, maxSteps: 600 },
  stepsHint: 'The robot takes 20 steps a second. The script needs about 300.',
  stepsPerSecond: 20,
  scenePrefix: 'layout-',
  starting: {
    status: 'Starting Isaac…',
    hint: 'Isaac takes about 10 seconds to start, or a few minutes the first time.',
  },
  reasons: {
    success: 'Stacked all three cubes',
    cube_1_dropping: 'The blue cube fell off the table',
    cube_2_dropping: 'The red cube fell off the table',
    cube_3_dropping: 'The green cube fell off the table',
    done: 'Said it was done, but the cubes were not stacked',
  },
  args: (request) => [
    '--task', request.task,
    '-T', `layouts=${request.layouts}`,
    '-T', `max_steps=${request.maxSteps}`,
    '--embodiment', 'isaac_stack',
    ...policyArgs(request),
  ],
};

function policyArgs(request: RunRequest): string[] {
  if (request.policy === 'model') return modelArgs(request);
  // Only the script may see the cubes' exact positions.
  const script = ['--policy', 'stack_script', '-E', 'show_cubes=true'];
  return request.policy === 'script-drop' ? [...script, '-P', 'fail=true'] : script;
}
