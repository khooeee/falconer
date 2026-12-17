import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runArgs } from './runArgs.ts';
import type { RunRequest } from './runRequest.ts';

const base: RunRequest = {
  task: 'stack-cubes', policy: 'script', model: 'anthropic/claude-opus-5-5', serverUrl: '', layouts: 3, maxSteps: 600,
};

test('a model never gets the exact cube positions', () => {
  const args = runArgs({ ...base, policy: 'model' }, '/runs/a');
  assert.ok(!args.includes('show_cubes=true'));
  assert.ok(args.includes('model=anthropic/claude-opus-5-5'));
  assert.ok(!args.some((arg) => arg.startsWith('base_url=')));
});

test('a model can use a local server', () => {
  const args = runArgs({ ...base, policy: 'model', serverUrl: 'http://127.0.0.1:9931/v1' }, '/runs/a');
  assert.ok(args.includes('base_url=http://127.0.0.1:9931/v1'));
});

test('the script needs the cube positions, and can be told to fail', () => {
  assert.ok(runArgs(base, '/runs/a').includes('show_cubes=true'));
  assert.ok(!runArgs(base, '/runs/a').includes('fail=true'));
  assert.ok(runArgs({ ...base, policy: 'script-drop' }, '/runs/a').includes('fail=true'));
});
