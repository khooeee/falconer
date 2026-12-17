import path from 'node:path';

/** The `inspect-robots` command inside a Python environment. */
export function inspectRobotsIn(environment: string): string {
  return path.join(environment, 'bin', 'inspect-robots');
}
