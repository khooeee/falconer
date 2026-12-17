import path from 'node:path';
import { dataRoot } from '../paths';
import { readSettings } from '../settings';

/** The folder the user chose for Isaac, or the default one. */
export function isaacFolder(): string {
  return readSettings().environment ?? path.join(dataRoot(), 'isaac-env');
}
