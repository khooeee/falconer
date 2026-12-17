import { readFile } from 'node:fs/promises';

/** A JSON file's contents, or null when it is missing or not fully written. */
export async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as T;
  } catch {
    return null;
  }
}
