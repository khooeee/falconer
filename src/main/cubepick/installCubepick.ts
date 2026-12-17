import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { Environment } from '../../shared/environment';
import { INSPECT_ROBOTS_PACKAGES } from '../../shared/inspectRobotsPackages';
import { runCommand } from '../environment/runCommand';
import { dataRoot } from '../paths';
import { shellEnv } from '../shellEnv/shellEnv';
import { cubepickFolder } from './cubepickFolder';
import { readCubepickEnvironment } from './readCubepickEnvironment';

const INSTALL_MS = 10 * 60_000;

let installing: Promise<Environment> | null = null;

/** Installs Inspect Robots with uv. Asking again during an install waits for the same one. */
export function installCubepick(): Promise<Environment> {
  installing ??= install().finally(() => {
    installing = null;
  });
  return installing;
}

async function install(): Promise<Environment> {
  const folder = cubepickFolder();
  await mkdir(dataRoot(), { recursive: true });
  // An install that broke halfway leaves the folder behind, so carry on in it.
  await uv(['venv', '--allow-existing', '--python', '3.12', folder]);
  await uv(['pip', 'install', '--python', path.join(folder, 'bin', 'python'), ...INSPECT_ROBOTS_PACKAGES]);
  return readCubepickEnvironment();
}

async function uv(args: string[]): Promise<void> {
  try {
    await runCommand('uv', args, await shellEnv.get(), INSTALL_MS);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error('Falconer installs this with uv, which is not on this computer. Get it from docs.astral.sh/uv, then restart Falconer.');
    }
    throw error;
  }
}
