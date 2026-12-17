import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { AppSettings } from '../shared/settings';
import { settingsPath } from './paths';

/** Read synchronously, so the window opens in the right theme. */
export function readSettings(): AppSettings {
  let saved: Partial<AppSettings> = {};
  try {
    saved = JSON.parse(readFileSync(settingsPath(), 'utf8')) as Partial<AppSettings>;
  } catch {
    // No settings yet.
  }
  return {
    theme: saved.theme === 'light' ? 'light' : 'dark',
    environment: typeof saved.environment === 'string' ? saved.environment : null,
    acceptedIsaacLicense: saved.acceptedIsaacLicense === true,
  };
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const next = { ...readSettings(), ...patch };
  await mkdir(path.dirname(settingsPath()), { recursive: true });
  await writeFile(settingsPath(), JSON.stringify(next, null, 2), 'utf8');
  return next;
}
