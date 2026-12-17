import { dialog } from 'electron';

/** Asks before quitting in the middle of a run. */
export function confirmQuit(): boolean {
  return dialog.showMessageBoxSync({
    type: 'warning',
    buttons: ['Stop and quit', 'Cancel'],
    defaultId: 1,
    cancelId: 1,
    message: 'A run is still going. Stop it and quit?',
    detail: 'Finished trials are kept.',
  }) === 0;
}
