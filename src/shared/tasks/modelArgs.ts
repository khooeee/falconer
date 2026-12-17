import type { RunRequest } from '../runRequest';

/** The arguments that let an AI model drive, on any task. */
export function modelArgs({ model, serverUrl }: RunRequest): string[] {
  return [
    '--policy', 'agent',
    '-P', `model=${model}`,
    ...(serverUrl ? ['-P', `base_url=${serverUrl}`] : []),
  ];
}
