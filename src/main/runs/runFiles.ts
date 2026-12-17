import { readdir } from 'node:fs/promises';
import path from 'node:path';

export const REQUEST_FILE = 'falconer.json';
export const OUTPUT_FILE = 'output.log';

/** The run's log: the final one, or the snapshot Inspect Robots keeps while it works. */
export async function findLog(runDir: string): Promise<string | null> {
  const files = (await names(runDir)).filter((name) => name.endsWith('.json') && name !== REQUEST_FILE);
  const log = files.find((name) => !name.endsWith('.live.json')) ?? files[0];
  return log ? path.join(runDir, log) : null;
}

/** Where the run's camera frames are. Null until the first one is saved. */
export async function findFramesDir(runDir: string): Promise<string | null> {
  const [first] = await names(path.join(runDir, 'frames'));
  if (!first) return null;
  const dir = path.join(runDir, 'frames', first);
  return (await names(dir)).length > 0 ? dir : null;
}

async function names(dir: string): Promise<string[]> {
  try {
    return (await readdir(dir)).sort();
  } catch {
    return [];
  }
}
