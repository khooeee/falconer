import { contextBridge, ipcRenderer } from 'electron';
import type { FalconerApi } from './shared/falconerApi';
import type { Theme } from './shared/settings';

const theme = ipcRenderer.sendSync('settings:theme') as Theme;
const applyTheme = () => {
  document.documentElement.dataset.theme = theme;
};
if (document.documentElement) applyTheme();
else document.addEventListener('DOMContentLoaded', applyTheme);

const api: FalconerApi = {
  listRuns: () => ipcRenderer.invoke('runs:list'),
  checkModel: (request) => ipcRenderer.invoke('model:check', request),
  startRun: (request) => ipcRenderer.invoke('runs:start', request),
  stopRun: () => ipcRenderer.invoke('runs:stop'),
  deleteRun: (dir) => ipcRenderer.invoke('runs:delete', dir),
  listFrames: (dir, trial) => ipcRenderer.invoke('frames:list', dir, trial),
  readFrame: (dir, trial, camera, step) => ipcRenderer.invoke('frames:read', dir, trial, camera, step),
  getEnvironment: (task) => ipcRenderer.invoke('environment:get', task),
  pickEnvironment: () => ipcRenderer.invoke('environment:pick'),
  installCubepick: () => ipcRenderer.invoke('environment:install-cubepick'),
  installMujoco: () => ipcRenderer.invoke('environment:install-mujoco'),
  getGpu: () => ipcRenderer.invoke('gpu:get'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (patch) => ipcRenderer.invoke('settings:update', patch),
  onRunEnded: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('runs:ended', listener);
    return () => ipcRenderer.removeListener('runs:ended', listener);
  },
};

contextBridge.exposeInMainWorld('falconer', api);
