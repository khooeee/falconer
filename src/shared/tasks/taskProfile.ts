import type { PolicyChoice } from '../policyChoice';
import type { RunRequest } from '../runRequest';

export interface PolicyOption {
  value: PolicyChoice;
  name: string;
  about: string;
}

/** Everything that differs between tasks: what to offer, what to say, and how to start it. */
export interface TaskProfile {
  /** Inspect Robots' name for the task. */
  id: string;
  title: string;
  /** Needs the Isaac folder, NVIDIA's license, and a GPU. */
  needsIsaac: boolean;
  /** Its own Python environment instead of the small shared one. */
  env?: 'mujoco';
  policies: PolicyOption[];
  /** What to know before judging an AI model on this task. */
  modelNote: string | null;
  defaults: Pick<RunRequest, 'layouts' | 'maxSteps'>;
  stepsHint: string;
  stepsPerSecond: number;
  /** What its scene ids start with, before the number. */
  scenePrefix: string;
  starting: { status: string; hint: string };
  /** Why a trial ended, in plain words, by the log's own word for it. */
  reasons: Record<string, string>;
  /** The task, robot, and policy arguments for `inspect-robots run`. */
  args: (request: RunRequest) => string[];
}
