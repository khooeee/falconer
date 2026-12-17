/** `stack-cubes` becomes `Stack cubes`. */
export function taskTitle(task: string): string {
  const words = task.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
