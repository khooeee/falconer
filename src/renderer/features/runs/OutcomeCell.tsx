import { layoutName } from '../../../shared/layoutName';
import { outcomeText } from '../../../shared/outcomeText';
import type { Trial, TrialOutcome } from '../../../shared/trial';

const SYMBOL: Record<TrialOutcome, string> = {
  success: '✓', failure: '✗', running: '●', waiting: '·', error: '!', stopped: '–',
};

interface OutcomeCellProps {
  task: string;
  trial: Trial;
  picked: boolean;
  onPick: (trial: Trial) => void;
}

export function OutcomeCell({ task, trial, picked, onPick }: OutcomeCellProps) {
  const text = outcomeText(trial, task);
  return (
    <button
      className={`outcome ${trial.outcome}`}
      aria-pressed={picked}
      aria-label={`${layoutName(trial.layout)}: ${text}`}
      title={text}
      disabled={trial.outcome === 'waiting'}
      onClick={() => onPick(trial)}
    >
      {SYMBOL[trial.outcome]}
    </button>
  );
}
