import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Frame } from '../../shared/frame';
import { frameFileName } from '../../shared/frameName';
import { parseNpy } from '../../shared/parseNpy';
import { findFramesDir } from '../runs/runFiles';

export async function readFrame(runDir: string, trial: string, camera: string, step: number): Promise<Frame> {
  const dir = await findFramesDir(runDir);
  if (!dir) throw new Error('This run has no camera frames.');
  return parseNpy(await readFile(path.join(dir, frameFileName({ trial, camera, step }))));
}
