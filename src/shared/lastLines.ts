/** The last few lines worth reading: no blank lines, color codes, or Isaac's own warnings. */
export function lastLines(output: string, count: number): string {
  return output
    .replace(/\x1b\[[0-9;]*m/g, '')
    .split('\n')
    .filter((line) => line.trim() && !/\[(Warning|Info)\]/.test(line))
    .slice(-count)
    .join('\n');
}
