import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frameFileName, parseFrameName } from './frameName.ts';
import { parseNpy } from './parseNpy.ts';

function npy(header: string, data: number[]): Uint8Array {
  const text = `${header}\n`;
  return Uint8Array.from([0x93, ...Buffer.from('NUMPY'), 1, 0, text.length, 0, ...Buffer.from(text), ...data]);
}

test('reads a color image', () => {
  const frame = parseNpy(npy("{'descr': '|u1', 'fortran_order': False, 'shape': (1, 2, 3), }", [1, 2, 3, 4, 5, 6]));
  assert.deepEqual([frame.width, frame.height], [2, 1]);
  assert.deepEqual([...frame.pixels], [1, 2, 3, 255, 4, 5, 6, 255]);
});

test('rejects other arrays and half-written files', () => {
  assert.throws(() => parseNpy(npy("{'descr': '<f4', 'fortran_order': False, 'shape': (1, 2, 3), }", [])), /color image/);
  assert.throws(() => parseNpy(npy("{'descr': '|u1', 'fortran_order': False, 'shape': (1, 2, 3), }", [1])), /fully written/);
});

test('reads frame names', () => {
  assert.deepEqual(parseFrameName('~f1~layout-0-e0~table_cam_000012.npy'), { trial: 'layout-0-e0', camera: 'table_cam', step: 12 });
  assert.equal(parseFrameName('notes.txt'), null);
});

test('frame names survive a round trip', () => {
  const name = { trial: 'Layout 1~a-e0', camera: 'wrist', step: 3 };
  assert.equal(frameFileName(name), '~f1~%4Cayout%201%7Ea-e0~wrist_000003.npy');
  assert.deepEqual(parseFrameName(frameFileName(name)), name);
});
