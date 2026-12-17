import type { Gpu } from '../../shared/gpu';
import { parseGpu } from '../../shared/parseGpu';
import { runCommand } from '../environment/runCommand';

/** The first NVIDIA GPU, or null when there is none. */
export async function readGpu(): Promise<Gpu | null> {
  try {
    const query = ['--query-gpu=name,memory.used,memory.total', '--format=csv,noheader,nounits'];
    return parseGpu(await runCommand('nvidia-smi', query));
  } catch {
    return null;
  }
}
