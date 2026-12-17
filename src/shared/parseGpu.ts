import type { Gpu } from './gpu';

/** Reads `nvidia-smi --query-gpu=name,memory.used,memory.total --format=csv,noheader,nounits`. */
export function parseGpu(output: string): Gpu | null {
  const [name, used, total] = (output.trim().split('\n')[0] ?? '').split(',').map((part) => part.trim());
  const usedMb = Number(used);
  const totalMb = Number(total);
  if (!name || !Number.isFinite(usedMb) || !(totalMb > 0)) return null;
  return { name, usedMb, totalMb };
}
