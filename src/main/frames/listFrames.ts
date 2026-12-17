import { readdir } from 'node:fs/promises';
import { parseFrameName } from '../../shared/frameName';
import type { TrialFrames } from '../../shared/trialFrames';
import { findFramesDir } from '../runs/runFiles';

/** A trial's cameras, and the steps every one of them has a frame for. */
export async function listFrames(runDir: string, trial: string): Promise<TrialFrames> {
  const dir = await findFramesDir(runDir);
  if (!dir) return { cameras: [], steps: [] };
  const byCamera = new Map<string, Set<number>>();
  for (const file of await readdir(dir)) {
    const name = parseFrameName(file);
    if (name?.trial !== trial) continue;
    if (!byCamera.has(name.camera)) byCamera.set(name.camera, new Set());
    byCamera.get(name.camera)!.add(name.step);
  }
  const cameras = [...byCamera.keys()].sort();
  const [first, ...others] = cameras.map((camera) => byCamera.get(camera)!);
  const steps = [...(first ?? [])].filter((step) => others.every((has) => has.has(step)));
  return { cameras, steps: steps.sort((a, b) => a - b) };
}
