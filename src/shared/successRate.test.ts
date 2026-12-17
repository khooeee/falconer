import assert from 'node:assert/strict';
import { test } from 'node:test';
import { successRate } from './successRate.ts';
import type { TrialOutcome } from './trial.ts';

const rate = (...outcomes: TrialOutcome[]) =>
  successRate(outcomes.map((outcome, n) => ({ id: `${n}`, layout: `${n}`, outcome, reason: null })));

test('counts only scored trials', () => {
  assert.equal(rate('success', 'failure', 'error', 'stopped', 'running', 'waiting'), '1 / 2');
  assert.equal(rate('failure'), '0 / 1');
  assert.equal(rate('running', 'waiting'), '–');
});
