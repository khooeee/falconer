import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstRequest } from './firstRequest.ts';

test('a task starts from its own defaults', () => {
  assert.equal(firstRequest('stack-cubes', null).maxSteps, 600);
  assert.equal(firstRequest('cubepick-reach', null).maxSteps, 80);
});

test('the last run of the same task is repeated', () => {
  const last = { ...firstRequest('cubepick-reach', null), policy: 'random' as const, layouts: 9 };
  assert.deepEqual(firstRequest('cubepick-reach', last), last);
});

test('only the model carries over to another task', () => {
  const last = { ...firstRequest('stack-cubes', null), policy: 'script-drop' as const, model: 'a/b', serverUrl: 'http://c', layouts: 9 };
  assert.deepEqual(firstRequest('cubepick-reach', last), {
    task: 'cubepick-reach', policy: 'script', model: 'a/b', serverUrl: 'http://c', layouts: 5, maxSteps: 80,
  });
});
