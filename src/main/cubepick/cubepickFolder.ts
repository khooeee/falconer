import path from 'node:path';
import { dataRoot } from '../paths';

/** Where Falconer installs Inspect Robots on its own, for computers without Isaac. */
export function cubepickFolder(): string {
  return path.join(dataRoot(), 'cubepick-env');
}
