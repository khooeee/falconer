export interface FrameName {
  trial: string;
  camera: string;
  step: number;
}

const PATTERN = /^~f1~([^~]*)~([^~]*)_(-?\d+)\.npy$/;

/** Reads a saved frame's file name, such as `~f1~layout-0-e0~table_cam_000012.npy`. */
export function parseFrameName(file: string): FrameName | null {
  const match = PATTERN.exec(file);
  if (!match) return null;
  try {
    return { trial: decodeURIComponent(match[1]!), camera: decodeURIComponent(match[2]!), step: Number(match[3]) };
  } catch {
    return null;
  }
}

/** The file name Inspect Robots saves a frame under. Capitals are escaped too. */
export function frameFileName({ trial, camera, step }: FrameName): string {
  return `~f1~${escapePart(trial)}~${escapePart(camera)}_${String(step).padStart(6, '0')}.npy`;
}

function escapePart(text: string): string {
  return [...new TextEncoder().encode(text)]
    .map((byte) => {
      const character = String.fromCharCode(byte);
      return /[a-z0-9._-]/.test(character) ? character : `%${byte.toString(16).toUpperCase().padStart(2, '0')}`;
    })
    .join('');
}
