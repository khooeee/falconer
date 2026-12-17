/** Such as `4.1`. `nvidia-smi` counts in MiB. */
export function gigabytes(megabytes: number): string {
  return (megabytes / 1024).toFixed(1).replace(/\.0$/, '');
}
