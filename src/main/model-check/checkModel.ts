import { execFile } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { lastLines } from '../../shared/lastLines';
import type { ModelAnswer } from '../../shared/modelAnswer';
import { modelProblem } from '../../shared/modelProblem';
import type { RunRequest } from '../../shared/runRequest';
import type { StartProblem } from '../../shared/startProblem';
import { readEnvironment } from '../environment/readEnvironment';
import { dataRoot } from '../paths';
import { shellEnv } from '../shellEnv/shellEnv';
import script from './check_model.py?raw';

// Two tries of a minute each, plus starting Python. A model on this computer may have to load first.
const TIMEOUT_MS = 150_000;

/** Shows the model a test picture. Resolves to what would stop a run with it, or null when it can see. */
export async function checkModel(request: RunRequest): Promise<StartProblem | null> {
  const environment = await readEnvironment(request.task);
  if (environment.problem) throw new Error(environment.problem);
  // Runs start in the data folder too, which is where the `.env` file with the API keys is.
  await mkdir(dataRoot(), { recursive: true });
  const python = path.join(environment.path, 'bin', 'python');
  try {
    const { stdout } = await promisify(execFile)(python, ['-I', '-c', script, request.model, request.serverUrl], {
      cwd: dataRoot(), env: await shellEnv.get(), timeout: TIMEOUT_MS,
    });
    return modelProblem(JSON.parse(lastLines(stdout, 1)) as ModelAnswer, request);
  } catch (error) {
    // Its message would repeat the whole script, so show what Python said instead.
    const { killed, stderr } = error as { killed?: boolean; stderr?: string };
    return {
      message: killed ? 'The model took too long to answer the test picture.' : 'Falconer could not check this model.',
      detail: lastLines(stderr ?? '', 3) || null,
    };
  }
}
