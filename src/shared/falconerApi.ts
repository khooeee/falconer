import type { Environment } from './environment';
import type { Frame } from './frame';
import type { Gpu } from './gpu';
import type { Run } from './run';
import type { RunRequest } from './runRequest';
import type { AppSettings } from './settings';
import type { StartProblem } from './startProblem';
import type { TrialFrames } from './trialFrames';

/** What the window can ask the main process for, as `window.falconer`. */
export interface FalconerApi {
  listRuns(): Promise<Run[]>;
  /** Shows the request's AI model a test picture. Resolves to what is wrong, or null when it can see. */
  checkModel(request: RunRequest): Promise<StartProblem | null>;
  /** Resolves to the new run's folder. */
  startRun(request: RunRequest): Promise<string>;
  stopRun(): Promise<void>;
  /** Asks first, then moves the run to the trash. Resolves to whether it did. */
  deleteRun(path: string): Promise<boolean>;
  listFrames(runPath: string, trial: string): Promise<TrialFrames>;
  readFrame(runPath: string, trial: string, camera: string, step: number): Promise<Frame>;
  /** The Python environment this task runs in. */
  getEnvironment(task: string): Promise<Environment>;
  /** Asks for the folder Isaac is in. */
  pickEnvironment(): Promise<Environment>;
  installCubepick(): Promise<Environment>;
  installMujoco(): Promise<Environment>;
  getGpu(): Promise<Gpu | null>;
  getSettings(): Promise<AppSettings>;
  updateSettings(patch: Partial<AppSettings>): Promise<AppSettings>;
  onRunEnded(callback: () => void): () => void;
}
