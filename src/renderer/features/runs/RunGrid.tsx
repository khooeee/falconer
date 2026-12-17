import type { PickedTrial } from '../../../shared/pickTrial';
import type { Run } from '../../../shared/run';
import type { Trial } from '../../../shared/trial';
import { RunRow } from './RunRow';

interface RunGridProps {
  runs: Run[];
  picked: PickedTrial | null;
  onPick: (run: Run, trial: Trial) => void;
  onChanged: () => Promise<void>;
}

/** One row per run and one column per starting layout, so policies line up on the same layouts. */
export function RunGrid({ runs, picked, onPick, onChanged }: RunGridProps) {
  const columns = Math.max(...runs.map((run) => run.trials.length), 1);
  return (
    <div className="grid-scroll">
      <table className="run-grid">
        <thead>
          <tr>
            <th scope="col">Policy</th>
            {Array.from({ length: columns }, (_, n) => <th key={n} scope="col" title={`Layout ${n}`}>{n}</th>)}
            <th scope="col" className="rate">Success</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <RunRow
              key={run.path}
              run={run}
              columns={columns}
              pickedTrial={picked?.run.path === run.path ? picked.trial.id : null}
              onPick={(trial) => onPick(run, trial)}
              onChanged={onChanged}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
