import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { EvalLog, EvalSample } from './evalLog.ts';
import { readTrials } from './readTrials.ts';

const sample = (patch: Partial<EvalSample>): EvalSample => ({
  scene_id: 'layout-0', status: 'success', error: null, epochs: [{}], termination_reasons: [null], trial_metadata: [{}], ...patch,
});
const outcome = (status: EvalLog['status'], patch: Partial<EvalSample>) => readTrials({
  status, error: null, eval: { task: 'stack-cubes', policy: 'stack_script', created: '' }, stats: { frames_dir: null }, samples: [sample(patch)],
})[0]!.outcome;

test('a finished trial goes by its score', () => {
  assert.equal(outcome('success', { epochs: [{ success_at_end: 1 }], termination_reasons: ['success'] }), 'success');
  assert.equal(outcome('success', { epochs: [{ success_at_end: 0 }], termination_reasons: ['cube_2_dropping'] }), 'failure');
});

test('a live trial is running until it has a reason', () => {
  assert.equal(outcome('started', { trial_metadata: [{ live: { step: 4 } }] }), 'running');
  assert.equal(outcome('started', { termination_reasons: ['success'] }), 'success');
  assert.equal(outcome('started', { termination_reasons: ['max_steps'] }), 'failure');
});

test('a stopped or broken trial is not a failure', () => {
  assert.equal(outcome('cancelled', { status: 'cancelled' }), 'stopped');
  assert.equal(outcome('error', { status: 'error', error: 'PolicyError' }), 'error');
});

test('trial ids match the saved frames', () => {
  const trials = readTrials({
    status: 'success', error: null, eval: { task: 't', policy: 'p', created: '' }, stats: { frames_dir: null },
    samples: [sample({ epochs: [{ a: 1 }, { a: 0 }], termination_reasons: ['success', 'done'], trial_metadata: [{}, {}] })],
  });
  assert.deepEqual(trials.map((trial) => trial.id), ['layout-0-e0', 'layout-0-e1']);
});
