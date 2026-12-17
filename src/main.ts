import { app, BrowserWindow } from 'electron';
import { confirmQuit } from './main/confirmQuit';
import { createWindow } from './main/createWindow';
import { registerIpc } from './main/registerIpc';
import { RunProcess } from './main/runs/RunProcess';
import { shellEnv } from './main/shellEnv/shellEnv';

app.setName('Falconer');

const runner = new RunProcess(() => {
  for (const window of BrowserWindow.getAllWindows()) window.webContents.send('runs:ended');
});
let stopping = false;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [window] = BrowserWindow.getAllWindows();
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });

  void shellEnv.get();
  void app.whenReady().then(() => {
    registerIpc(runner);
    createWindow();
  });

  app.on('window-all-closed', () => app.quit());

  // Isaac would keep the GPU busy with nothing to show it, so stop the run before leaving.
  app.on('before-quit', (event) => {
    if (!runner.activeDir) return;
    event.preventDefault();
    if (stopping) return;
    if (!confirmQuit()) {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
      return;
    }
    stopping = true;
    void runner.stop().then(() => app.quit());
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}
