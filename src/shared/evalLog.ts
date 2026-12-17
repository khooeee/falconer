/** The parts of an Inspect Robots log (schema 3) that Falconer reads. */
export interface EvalLog {
  status: 'started' | 'success' | 'error' | 'cancelled';
  error: string | null;
  eval: { task: string; policy: string; created: string };
  stats: { frames_dir: string | null };
  samples: EvalSample[];
}

export interface EvalSample {
  scene_id: string;
  status: 'success' | 'error' | 'cancelled';
  error: string | null;
  /** Scores by name for each epoch. Empty while the run is going. */
  epochs: Array<Record<string, number | null>>;
  termination_reasons: Array<string | null>;
  trial_metadata: Array<Record<string, unknown>>;
}
