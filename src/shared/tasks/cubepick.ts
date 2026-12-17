import type { RunRequest } from '../runRequest';
import { modelArgs } from './modelArgs.ts';
import type { TaskProfile } from './taskProfile';

/** The flat toy world that comes with Inspect Robots. It runs on any computer. */
export const cubepick: TaskProfile = {
  id: 'cubepick-reach',
  title: 'Cubepick',
  needsIsaac: false,
  policies: [
    { value: 'script', name: 'Script', about: 'Moves the red dot straight to the green cube. Checks the setup for free.' },
    { value: 'random', name: 'Random moves', about: 'Nearly always fails, to check that failures are scored as failures.' },
    { value: 'model', name: 'AI model', about: 'Decides each move. Checks a model and its API key. Hosted models cost money.' },
  ],
  modelNote: 'Cubepick tells the model exactly where the cube is, so this does not test how well it sees.',
  defaults: { layouts: 5, maxSteps: 80 },
  stepsHint: 'The dot takes 10 steps a second. The script needs about 10.',
  stepsPerSecond: 10,
  scenePrefix: 'scene-',
  starting: { status: 'Starting…', hint: 'Waiting for the first picture…' },
  reasons: {
    success: 'Reached the cube',
    done: 'Said it was done, but had not reached the cube',
  },
  args: (request) => [
    '--task', request.task,
    '-T', `num_scenes=${request.layouts}`,
    '-T', `max_steps=${request.maxSteps}`,
    '--embodiment', 'cubepick',
    ...policyArgs(request),
  ],
};

function policyArgs(request: RunRequest): string[] {
  if (request.policy === 'model') return modelArgs(request);
  return ['--policy', request.policy === 'random' ? 'random' : 'scripted'];
}
