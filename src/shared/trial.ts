/** `failure` means the trial finished without succeeding; `error` means it could not be scored. */
export type TrialOutcome = 'waiting' | 'running' | 'success' | 'failure' | 'error' | 'stopped';

export interface Trial {
  /** Inspect Robots' trial id, such as `layout-3-e0`. Camera frames are saved under it. */
  id: string;
  layout: string;
  outcome: TrialOutcome;
  /** Why it ended, in the log's own words, such as `cube_2_dropping`. */
  reason: string | null;
}
