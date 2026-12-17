import { spawn, type ChildProcess } from 'node:child_process';
import { closeSync, openSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runArgs } from '../../shared/runArgs';
import type { RunRequest } from '../../shared/runRequest';
import { profileOf } from '../../shared/tasks/profileOf';
import { inspectRobotsIn } from '../environment/inspectRobotsIn';
import { readEnvironment } from '../environment/readEnvironment';
import { dataRoot, runsRoot } from '../paths';
import { readSettings } from '../settings';
import { shellEnv } from '../shellEnv/shellEnv';
import { OUTPUT_FILE, REQUEST_FILE } from './runFiles';
import { runFolderName } from './runFolderName';

// The first interrupt waits for the current step, which a slow model can hold up. The second does not.
const SECOND_INTERRUPT_MS = 4_000;
const KILL_MS = 15_000;

/** Runs `inspect-robots`. One at a time, because Isaac fills most of a GPU. */
export class RunProcess {
  private child: ChildProcess | null = null;
  private dir: string | null = null;
  private starting = false;
  private readonly onEnded: () => void;

  constructor(onEnded: () => void) {
    this.onEnded = onEnded;
  }

  /** The folder of the run that is going now. */
  get activeDir(): string | null {
    return this.dir;
  }

  async start(request: RunRequest): Promise<string> {
    if (this.dir || this.starting) throw new Error('Another run is still going. Stop it first.');
    this.starting = true;
    try {
      return await this.launch(request);
    } finally {
      this.starting = false;
    }
  }

  /** Asks the run to stop and save its finished trials. Resolves once it has ended. */
  async stop(): Promise<void> {
    const { child } = this;
    if (!child) return;
    const ended = new Promise<void>((resolve) => child.once('close', () => resolve()));
    child.kill('SIGINT');
    const timers = [
      setTimeout(() => child.kill('SIGINT'), SECOND_INTERRUPT_MS),
      setTimeout(() => child.kill('SIGKILL'), KILL_MS),
    ];
    await ended;
    timers.forEach(clearTimeout);
  }

  private async launch(request: RunRequest): Promise<string> {
    const { needsIsaac } = profileOf(request.task);
    if (needsIsaac && !readSettings().acceptedIsaacLicense) throw new Error('Accept the Isaac Sim license first.');
    const environment = await readEnvironment(request.task);
    if (environment.problem) throw new Error(environment.problem);

    const dir = path.join(runsRoot(), runFolderName(request.task, new Date()));
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, REQUEST_FILE), JSON.stringify(request, null, 2), 'utf8');

    const license = needsIsaac ? { OMNI_KIT_ACCEPT_EULA: 'yes' } : {};
    const env = { ...(await shellEnv.get()), ...license, PYTHONUNBUFFERED: '1' };
    const output = openSync(path.join(dir, OUTPUT_FILE), 'w');
    const child = spawn(inspectRobotsIn(environment.path), runArgs(request, dir), {
      cwd: dataRoot(), env, stdio: ['ignore', output, output],
    });
    closeSync(output);
    this.child = child;
    this.dir = dir;
    const end = () => {
      this.child = null;
      this.dir = null;
      this.onEnded();
    };
    child.once('close', end);
    child.once('error', end);
    return dir;
  }
}
