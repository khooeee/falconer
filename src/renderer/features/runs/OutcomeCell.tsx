import { outcomeText } from '../../../shared/outcomeText';
import type { Trial, TrialOutcome } from '../../../shared/trial';

const SYMBOL: Record<TrialOutcome, string> = {
  success: '✓', failure: '✗', running: '●', waiting: '·', error: '!', stopped: '–',
};

interface OutcomeCellProps {
  trial: Trial;
  picked: boolean;
  onPick: (trial: Trial) => void;
}

export function OutcomeCell({ trial, picked, onPick }: OutcomeCellProps) {
  const text = outcomeText(trial);
  return (
    <button
      className={`outcome ${trial.outcome}`}
      aria-pressed={picked}
      aria-label={`${trial.layout}: ${text}`}
      title={text}
      disabled={trial.outcome === 'waiting'}
      onClick={() => onPick(trial)}
    >
      {SYMBOL[trial.outcome]}
    </button>
  );
}
