import type { RunRequest } from './runRequest';

/** The `inspect-robots` arguments for a run, saved in `logDir`. */
export function runArgs(request: RunRequest, logDir: string): string[] {
  return [
    'run',
    '--task', request.task,
    '-T', `layouts=${request.layouts}`,
    '-T', `max_steps=${request.maxSteps}`,
    '--embodiment', 'isaac_stack',
    ...policyArgs(request),
    '--store-frames',
    '--no-prompt',
    '--log-dir', logDir,
  ];
}

function policyArgs({ policy, model, serverUrl }: RunRequest): string[] {
  if (policy === 'model') {
    return [
      '--policy', 'agent',
      '-P', `model=${model}`,
      ...(serverUrl ? ['-P', `base_url=${serverUrl}`] : []),
    ];
  }
  // Only the script may see the cubes' exact positions.
  const script = ['--policy', 'stack_script', '-E', 'show_cubes=true'];
  return policy === 'script-drop' ? [...script, '-P', 'fail=true'] : script;
}
