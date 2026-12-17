import { useState } from 'react';
import { pickTrial } from '../../../shared/pickTrial';
import type { Run } from '../../../shared/run';
import { profileOf } from '../../../shared/tasks/profileOf';
import { TrialViewer } from '../trial/TrialViewer';
import { RunGrid } from './RunGrid';

interface TaskPageProps {
  task: string;
  runs: Run[];
  canStart: boolean;
  onNewRun: () => void;
  onChanged: () => Promise<void>;
}

/** A task's runs side by side, with the chosen trial's footage below. */
export function TaskPage({ task, runs, canStart, onNewRun, onChanged }: TaskPageProps) {
  const [chosen, setChosen] = useState<{ run: string; trial: string } | null>(null);
  const picked = pickTrial(runs, chosen);

  return (
    <div className="page task">
      <header className="page-header">
        <h2>{profileOf(task).title}</h2>
        <button className="primary" disabled={!canStart} title={canStart ? undefined : 'Wait for the current run, or stop it'} onClick={onNewRun}>
          New run
        </button>
      </header>
      {runs.length === 0 && <p className="empty">No runs yet. Start one to see how a policy does.</p>}
      {runs.length > 0 && (
        <RunGrid
          runs={runs}
          picked={picked}
          onPick={(run, trial) => setChosen(trial.outcome === 'running' ? null : { run: run.path, trial: trial.id })}
          onChanged={onChanged}
        />
      )}
      {picked && <TrialViewer key={`${picked.run.path}\n${picked.trial.id}`} {...picked} />}
    </div>
  );
}
