import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { EvalLog } from '../../shared/evalLog';
import { lastLines } from '../../shared/lastLines';
import { policyLabel } from '../../shared/policyLabel';
import { readTrials } from '../../shared/readTrials';
import type { Run, RunStatus } from '../../shared/run';
import type { RunRequest } from '../../shared/runRequest';
import { profileOf } from '../../shared/tasks/profileOf';
import type { Trial } from '../../shared/trial';
import { readJson } from './jsonFile';
import { findFramesDir, findLog, OUTPUT_FILE, REQUEST_FILE } from './runFiles';

/** One run from its folder, or null if the folder is not a run. `active` means it is going now. */
export async function readRun(dir: string, active: boolean): Promise<Run | null> {
  const request = await readJson<RunRequest>(path.join(dir, REQUEST_FILE));
  const logFile = await findLog(dir);
  const log = logFile ? await readJson<EvalLog>(logFile) : null;
  if (!request && !log) return null;
  const status = await statusOf(dir, log, active);
  const trials = withWaiting(log ? readTrials(log) : [], request, active);
  // A trial that broke says why itself.
  const unexplained = status === 'error' && !trials.some((trial) => trial.outcome === 'error');
  return {
    path: dir,
    task: log?.eval.task ?? request?.task ?? 'unknown',
    policy: request ? policyLabel(request) : log?.eval.policy ?? 'unknown',
    startedAt: log?.eval.created ?? (await stat(dir)).birthtime.toISOString(),
    status,
    trials,
    error: unexplained ? log?.error ?? await outputTail(dir) : null,
    request,
  };
}

async function statusOf(dir: string, log: EvalLog | null, active: boolean): Promise<RunStatus> {
  // The log appears before Isaac is ready, so the first camera frame marks the real start.
  if (active) return (await findFramesDir(dir)) ? 'running' : 'starting';
  if (log?.status === 'success') return 'finished';
  if (log?.status === 'cancelled') return 'stopped';
  return 'error';
}

/** Adds the trials still to come, and settles ones left `running` by a run that died. */
function withWaiting(trials: Trial[], request: RunRequest | null, active: boolean): Trial[] {
  if (!active) return trials.map((trial) => (trial.outcome === 'running' ? { ...trial, outcome: 'stopped' } : trial));
  if (!request) return trials;
  const { scenePrefix } = profileOf(request.task);
  const waiting = Array.from({ length: request.layouts }, (_, n): Trial => ({
    id: `${scenePrefix}${n}-e0`, layout: `${scenePrefix}${n}`, outcome: 'waiting', reason: null,
  }));
  return [...trials, ...waiting.slice(trials.length)];
}

async function outputTail(dir: string): Promise<string> {
  try {
    return lastLines(await readFile(path.join(dir, OUTPUT_FILE), 'utf8'), 8);
  } catch {
    return 'The run ended without saving a result.';
  }
}
