import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickTrial } from './pickTrial.ts';
import type { Run } from './run.ts';
import type { TrialOutcome } from './trial.ts';

const run = (path: string, status: Run['status'], outcomes: TrialOutcome[]): Run => ({
  path, task: 'stack-cubes', policy: 'Script', startedAt: '', status, error: null, request: null,
  trials: outcomes.map((outcome, n) => ({ id: `layout-${n}-e0`, layout: `layout-${n}`, outcome, reason: null })),
});
const picked = (...args: Parameters<typeof pickTrial>) => {
  const found = pickTrial(...args);
  return found && [found.run.path, found.trial.id];
};

test('follows the live trial', () => {
  assert.deepEqual(picked([run('b', 'running', ['success', 'running', 'waiting']), run('a', 'finished', ['success'])], null), ['b', 'layout-1-e0']);
});

test('stays on the last trial between trials and once the run ends', () => {
  assert.deepEqual(picked([run('b', 'running', ['success', 'failure', 'waiting'])], null), ['b', 'layout-1-e0']);
  assert.deepEqual(picked([run('b', 'finished', ['success', 'failure'])], null), ['b', 'layout-1-e0']);
});

test('keeps what the user chose, unless it is gone', () => {
  const runs = [run('b', 'running', ['running']), run('a', 'finished', ['failure', 'success'])];
  assert.deepEqual(picked(runs, { run: 'a', trial: 'layout-1-e0' }), ['a', 'layout-1-e0']);
  assert.deepEqual(picked(runs, { run: 'deleted', trial: 'layout-1-e0' }), ['b', 'layout-0-e0']);
});

test('has nothing to show without trials', () => {
  assert.equal(picked([run('a', 'error', [])], null), null);
});
