import type { EvalLog, EvalSample } from './evalLog';
import type { Trial, TrialOutcome } from './trial';

/** Every trial in a log, in order. */
export function readTrials(log: EvalLog): Trial[] {
  return log.samples.flatMap((sample) =>
    sample.epochs.map((scores, epoch) => ({
      id: `${sample.scene_id}-e${epoch}`,
      layout: sample.scene_id,
      outcome: outcomeOf(log, sample, scores, epoch),
      reason: sample.termination_reasons[epoch] ?? sample.error,
    })));
}

function outcomeOf(log: EvalLog, sample: EvalSample, scores: Record<string, number | null>, epoch: number): TrialOutcome {
  const values = Object.values(scores);
  if (values.length > 0) return values.every((value) => value === 1) ? 'success' : 'failure';
  const reason = sample.termination_reasons[epoch];
  if (log.status === 'started' && sample.trial_metadata[epoch]?.live) return 'running';
  if (sample.status === 'error') return 'error';
  if (sample.status === 'cancelled' || !reason) return 'stopped';
  // Scores arrive with the final log, so a live run goes by how the trial ended.
  return reason === 'success' ? 'success' : 'failure';
}
