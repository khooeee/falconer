import assert from 'node:assert/strict';
import { test } from 'node:test';
import { outcomeText } from './outcomeText.ts';
import type { Trial } from './trial.ts';

const trial = (outcome: Trial['outcome'], reason: string | null): Trial => ({ id: 'a-e0', layout: 'a', outcome, reason });

test('each task says in its own words how a trial ended', () => {
  assert.equal(outcomeText(trial('success', 'success'), 'stack-cubes'), 'Stacked all three cubes');
  assert.equal(outcomeText(trial('success', 'success'), 'cubepick-reach'), 'Reached the cube');
});

test('some endings are the same for every task', () => {
  assert.equal(outcomeText(trial('failure', 'max_steps'), 'stack-cubes'), 'Ran out of steps');
  assert.equal(outcomeText(trial('failure', 'max_steps'), 'cubepick-reach'), 'Ran out of steps');
});

test('an unknown reason is shown as it is', () => {
  assert.equal(outcomeText(trial('failure', 'cosmic_ray'), 'cubepick-reach'), 'cosmic_ray');
});
