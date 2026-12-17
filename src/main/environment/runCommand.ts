import { execFile } from 'node:child_process';

/** A command's output. Rejects if it fails or takes longer than `timeout`, which is 20 seconds unless given. */
export function runCommand(command: string, args: string[], env?: NodeJS.ProcessEnv, timeout = 20_000): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(command, args, { env, timeout }, (error, stdout) => {
      if (error) reject(error);
      else resolve(stdout);
    });
  });
}
