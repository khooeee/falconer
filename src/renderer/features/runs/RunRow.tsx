import { useState } from 'react';
import { isActive } from '../../../shared/isActive';
import type { Run } from '../../../shared/run';
import { successRate } from '../../../shared/successRate';
import { profileOf } from '../../../shared/tasks/profileOf';
import type { Trial } from '../../../shared/trial';
import { OutcomeCell } from './OutcomeCell';

interface RunRowProps {
  run: Run;
  columns: number;
  pickedTrial: string | null;
  onPick: (trial: Trial) => void;
  onChanged: () => Promise<void>;
}

const STATUS: Partial<Record<Run['status'], string>> = {
  running: 'Running',
  stopped: 'Stopped early',
  error: 'Did not finish',
};

export function RunRow({ run, columns, pickedTrial, onPick, onChanged }: RunRowProps) {
  const [stopping, setStopping] = useState(false);
  const active = isActive(run);
  const status = run.status === 'starting' ? profileOf(run.task).starting.status : STATUS[run.status];
  const when = new Date(run.startedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const stop = () => {
    setStopping(true);
    void window.falconer.stopRun().finally(() => setStopping(false));
  };
  const remove = async () => {
    if (await window.falconer.deleteRun(run.path)) await onChanged();
  };

  return (
    <>
      <tr>
        <th scope="row">
          <div>{run.policy}</div>
          <small>{[when, status].filter(Boolean).join(' · ')}</small>
        </th>
        {Array.from({ length: columns }, (_, n) => (
          <td key={n}>
            {run.trials[n] && <OutcomeCell task={run.task} trial={run.trials[n]} picked={run.trials[n].id === pickedTrial} onPick={onPick} />}
          </td>
        ))}
        <td className="rate">{successRate(run.trials)}</td>
        <td className="row-action">
          {active && <button className="danger" disabled={stopping} onClick={stop}>{stopping ? 'Stopping…' : 'Stop'}</button>}
          {!active && <button className="plain" title="Delete run" aria-label={`Delete run of ${run.policy}, ${when}`} onClick={() => void remove()}>✕</button>}
        </td>
      </tr>
      {run.error && <tr><td colSpan={columns + 3}><pre className="run-error">{run.error}</pre></td></tr>}
    </>
  );
}
