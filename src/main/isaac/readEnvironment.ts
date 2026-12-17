import { access } from 'node:fs/promises';
import path from 'node:path';
import type { Environment } from '../../shared/environment';
import { dataRoot } from '../paths';
import { readSettings } from '../settings';
import { shellEnv } from '../shellEnv/shellEnv';
import { runCommand } from './runCommand';

export function inspectRobotsIn(environment: string): string {
  return path.join(environment, 'bin', 'inspect-robots');
}

/** The Python environment that has Isaac, and whether it has everything a run needs. */
export async function readEnvironment(): Promise<Environment> {
  const folder = readSettings().environment ?? path.join(dataRoot(), 'isaac-env');
  const command = inspectRobotsIn(folder);
  try {
    await access(command);
  } catch {
    return { path: folder, problem: 'Isaac is not installed in this folder. The README shows how to install it.' };
  }
  try {
    const policies = await runCommand(command, ['list', 'policies'], await shellEnv.get());
    const missing = ['stack_script', 'agent'].filter((name) => !policies.includes(`- ${name}\n`));
    if (missing.length === 0) return { path: folder, problem: null };
    return { path: folder, problem: `This folder is missing: ${missing.join(', ')}. Run the install steps again.` };
  } catch (error) {
    return { path: folder, problem: error instanceof Error ? error.message : String(error) };
  }
}
