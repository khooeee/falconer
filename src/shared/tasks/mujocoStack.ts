import type { RunRequest } from '../runRequest';
import { modelArgs } from './modelArgs.ts';
import type { TaskProfile } from './taskProfile';

/** The same cube stack as Stack cubes, but in MuJoCo. Runs on any computer, no GPU. */
export const mujocoStack: TaskProfile = {
  id: 'stack-cubes-mujoco',
  title: 'Stack cubes (MuJoCo)',
  needsIsaac: false,
  env: 'mujoco',
  policies: [
    { value: 'script', name: 'Script', about: 'Follows fixed steps using the cubes’ exact positions. Checks the setup for free.' },
    { value: 'script-drop', name: 'Script that drops a cube', about: 'Fails on purpose, to check that failures are scored as failures.' },
    { value: 'model', name: 'AI model', about: 'Looks through the cameras and decides each move. Hosted models cost money.' },
  ],
  modelNote: null,
  defaults: { layouts: 5, maxSteps: 600 },
  stepsHint: 'The robot takes 20 steps a second. The script needs about 400.',
  stepsPerSecond: 20,
  scenePrefix: 'layout-',
  starting: {
    status: 'Starting…',
    hint: 'MuJoCo starts in a second or two.',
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
    '--embodiment', 'mujoco_stack',
    ...policyArgs(request),
  ],
};

function policyArgs(request: RunRequest): string[] {
  if (request.policy === 'model') return modelArgs(request);
  // Only the script may see the cubes' exact positions.
  const script = ['--policy', 'mujoco_script', '-E', 'show_cubes=true'];
  return request.policy === 'script-drop' ? [...script, '-P', 'fail=true'] : script;
}
