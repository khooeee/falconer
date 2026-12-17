import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastLines } from './lastLines.ts';

test('keeps the useful end of the output', () => {
  const output = 'start\n2026-12-16 [5ms] [Warning] [omni] noise\n\n\x1b[36merror:\x1b[0m no API key\n';
  assert.equal(lastLines(output, 1), 'error: no API key');
  assert.equal(lastLines(output, 5), 'start\nerror: no API key');
});
