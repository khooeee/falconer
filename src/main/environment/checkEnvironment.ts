import { access } from 'node:fs/promises';
import type { Environment } from '../../shared/environment';
import { shellEnv } from '../shellEnv/shellEnv';
import { inspectRobotsIn } from './inspectRobotsIn';
import { runCommand } from './runCommand';

/** Whether a folder has Inspect Robots and these policies. `absent` is the problem to report when it is empty. */
export async function checkEnvironment(folder: string, policies: string[], absent: string): Promise<Environment> {
  const command = inspectRobotsIn(folder);
  try {
    await access(command);
  } catch {
    return { path: folder, problem: absent };
  }
  try {
    const found = await runCommand(command, ['list', 'policies'], await shellEnv.get());
    const missing = policies.filter((name) => !found.includes(`- ${name}\n`));
    if (missing.length === 0) return { path: folder, problem: null };
    return { path: folder, problem: `This folder is missing: ${missing.join(', ')}. Run the install steps again.` };
  } catch (error) {
    return { path: folder, problem: error instanceof Error ? error.message : String(error) };
  }
}
