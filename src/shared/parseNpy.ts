import type { Frame } from './frame';

/** Reads a NumPy file holding a height x width x 3 array of bytes, which is how frames are saved. */
export function parseNpy(bytes: Uint8Array): Frame {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes[0] !== 0x93 || bytes.byteLength < 12) throw new Error('Not a NumPy file');
  const wide = bytes[6]! >= 2;
  const headerLength = wide ? view.getUint32(8, true) : view.getUint16(8, true);
  const start = (wide ? 12 : 10) + headerLength;
  const header = new TextDecoder('latin1').decode(bytes.subarray(wide ? 12 : 10, start));
  const shape = /'shape': \((\d+), (\d+), 3\)/.exec(header);
  if (!shape || !header.includes("'|u1'") || header.includes("'fortran_order': True")) {
    throw new Error(`Not a color image: ${header.trim()}`);
  }
  const height = Number(shape[1]);
  const width = Number(shape[2]);
  const count = width * height;
  if (bytes.byteLength < start + count * 3) throw new Error('The image is not fully written');
  const pixels = new Uint8ClampedArray(count * 4).fill(255);
  for (let i = 0; i < count; i += 1) {
    pixels.set(bytes.subarray(start + i * 3, start + i * 3 + 3), i * 4);
  }
  return { width, height, pixels };
}
