const REASONS: Record<string, string> = {
  success: 'Stacked all three cubes',
  cube_1_dropping: 'The blue cube fell off the table',
  cube_2_dropping: 'The red cube fell off the table',
  cube_3_dropping: 'The green cube fell off the table',
  max_steps: 'Ran out of steps',
  done: 'Said it was done, but the cubes were not stacked',
  give_up: 'Gave up',
};

/** Why a trial ended, in plain words. Unknown reasons are shown as they are. */
export function reasonText(reason: string | null): string {
  if (!reason) return '';
  return REASONS[reason] ?? reason;
}
