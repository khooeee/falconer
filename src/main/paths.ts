import path from 'node:path';
import { app } from 'electron';

/** Holds `runs/`. `inspect-robots` also runs here, so it reads API keys from a `.env` file here. */
export function dataRoot(): string {
  return process.env.FALCONER_DATA_ROOT || path.join(app.getPath('home'), 'falconer');
}

export function runsRoot(): string {
  return path.join(dataRoot(), 'runs');
}

export function settingsPath(): string {
  return path.join(app.getPath('userData'), 'settings.json');
}
