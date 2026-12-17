import { readdir } from 'node:fs/promises';
import path from 'node:path';
import type { Run } from '../../shared/run';
import { runsRoot } from '../paths';
import { readRun } from './readRun';

// Ended runs do not change, so each is read once.
const finished = new Map<string, Run>();

/** Every run on disk, newest first. */
export async function listRuns(activeDir: string | null): Promise<Run[]> {
  const root = runsRoot();
  const dirs = await readdir(root, { withFileTypes: true }).catch(() => []);
  const runs = await Promise.all(dirs.filter((dir) => dir.isDirectory()).map(async ({ name }) => {
    const dir = path.join(root, name);
    const active = dir === activeDir;
    const known = finished.get(dir);
    if (known && !active) return known;
    const run = await readRun(dir, active);
    // A run started in a terminal looks like an error until it ends.
    if (run && !active && run.status !== 'error') finished.set(dir, run);
    return run;
  }));
  return runs.filter((run) => run !== null).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function forgetRun(dir: string): void {
  finished.delete(dir);
}
