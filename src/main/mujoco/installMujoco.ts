import { app } from 'electron';
import { access, mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { Environment } from '../../shared/environment';
import { INSPECT_ROBOTS_PACKAGES } from '../../shared/inspectRobotsPackages';
import { runCommand } from '../environment/runCommand';
import { dataRoot } from '../paths';
import { shellEnv } from '../shellEnv/shellEnv';
import { mujocoFolder } from './mujocoFolder';
import { readMujocoEnvironment } from './readMujocoEnvironment';

const INSTALL_MS = 10 * 60_000;

let installing: Promise<Environment> | null = null;

/** Installs Inspect Robots, MuJoCo, and falconer-mujoco with uv. Asking again during an install waits for the same one. */
export function installMujoco(): Promise<Environment> {
  installing ??= install().finally(() => {
    installing = null;
  });
  return installing;
}

async function install(): Promise<Environment> {
  const folder = mujocoFolder();
  // The package lives in this checkout, like falconer-isaac: an editable install
  // points the environment at it, so edits apply without reinstalling. The packaged
  // app does not carry the source, so this only works from a source checkout.
  const packageDir = path.join(app.getAppPath(), 'mujoco');
  try {
    await access(path.join(packageDir, 'pyproject.toml'));
  } catch {
    throw new Error('Falconer cannot find the MuJoCo package. Run it from the source checkout for now.');
  }
  await mkdir(dataRoot(), { recursive: true });
  // An install that broke halfway leaves the folder behind, so carry on in it.
  await uv(['venv', '--allow-existing', '--python', '3.12', folder]);
  const python = path.join(folder, 'bin', 'python');
  await uv(['pip', 'install', '--python', python, ...INSPECT_ROBOTS_PACKAGES, 'mujoco', 'numpy']);
  await uv(['pip', 'install', '--python', python, '--no-deps', '-e', packageDir]);
  return readMujocoEnvironment();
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
