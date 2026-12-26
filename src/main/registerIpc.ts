import { dialog, ipcMain, shell } from 'electron';
import { isInside } from '../shared/isInside';
import type { RunRequest } from '../shared/runRequest';
import type { AppSettings } from '../shared/settings';
import { installCubepick } from './cubepick/installCubepick';
import { readEnvironment } from './environment/readEnvironment';
import { listFrames } from './frames/listFrames';
import { checkModel } from './model-check/checkModel';
import { installMujoco } from './mujoco/installMujoco';
import { readFrame } from './frames/readFrame';
import { readGpu } from './isaac/readGpu';
import { readIsaacEnvironment } from './isaac/readIsaacEnvironment';
import { runsRoot } from './paths';
import { forgetRun, listRuns } from './runs/listRuns';
import type { RunProcess } from './runs/RunProcess';
import { readSettings, updateSettings } from './settings';

export function registerIpc(runner: RunProcess): void {
  ipcMain.handle('runs:list', () => listRuns(runner.activeDir));
  ipcMain.handle('model:check', (_event, request: RunRequest) => checkModel(request));
  ipcMain.handle('runs:start', (_event, request: RunRequest) => runner.start(request));
  ipcMain.handle('runs:stop', () => runner.stop());
  ipcMain.handle('runs:delete', async (_event, dir: string) => {
    if (!isRun(dir) || dir === runner.activeDir) return false;
    const answer = await dialog.showMessageBox({
      type: 'warning',
      buttons: ['Move to trash', 'Cancel'],
      defaultId: 1,
      cancelId: 1,
      message: 'Delete this run?',
      detail: 'Its results and camera footage go to the trash.',
    });
    if (answer.response !== 0) return false;
    await shell.trashItem(dir);
    forgetRun(dir);
    return true;
  });

  ipcMain.handle('frames:list', (_event, dir: string, trial: string) =>
    (isRun(dir) ? listFrames(dir, trial) : { cameras: [], steps: [] }));
  ipcMain.handle('frames:read', (_event, dir: string, trial: string, camera: string, step: number) => {
    if (!isRun(dir)) throw new Error('Not a saved run.');
    return readFrame(dir, trial, camera, step);
  });

  ipcMain.handle('environment:get', (_event, task: string) => readEnvironment(task));
  ipcMain.handle('environment:pick', async () => {
    const picked = await dialog.showOpenDialog({
      properties: ['openDirectory', 'showHiddenFiles'],
      message: 'Choose the folder Isaac was installed into',
    });
    if (picked.filePaths[0]) await updateSettings({ environment: picked.filePaths[0] });
    return readIsaacEnvironment();
  });
  ipcMain.handle('environment:install-cubepick', () => installCubepick());
  ipcMain.handle('environment:install-mujoco', () => installMujoco());
  ipcMain.handle('gpu:get', () => readGpu());

  ipcMain.on('settings:theme', (event) => {
    event.returnValue = readSettings().theme;
  });
  ipcMain.handle('settings:get', () => readSettings());
  ipcMain.handle('settings:update', (_event, patch: Partial<AppSettings>) => updateSettings(patch));
}

/** The window only gets to touch folders directly inside the runs folder. */
function isRun(dir: string): boolean {
  return dir !== runsRoot() && isInside(dir, runsRoot()) && !dir.includes('..');
}
