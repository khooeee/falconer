import { useState, type FormEvent } from 'react';
import { firstRequest } from '../../../shared/firstRequest';
import { policyLabel } from '../../../shared/policyLabel';
import type { RunRequest } from '../../../shared/runRequest';
import { profileOf } from '../../../shared/tasks/profileOf';
import { CubepickReadyCheck } from './CubepickReadyCheck';
import { IsaacReadyCheck } from './IsaacReadyCheck';
import { MujocoReadyCheck } from './MujocoReadyCheck';
import { ModelFields } from './ModelFields';
import { NumberField } from './NumberField';
import { PolicyPicker } from './PolicyPicker';
import { useStartRun } from './useStartRun';

interface NewRunPageProps {
  task: string;
  /** The previous request, to start from. */
  last: RunRequest | null;
  onStart: (request: RunRequest) => Promise<void>;
  onClose: () => void;
}

export function NewRunPage({ task, last, onStart, onClose }: NewRunPageProps) {
  const profile = profileOf(task);
  const [request, setRequest] = useState(() => firstRequest(task, last));
  const [ready, setReady] = useState(false);
  const { stage, problem, canSkip, start, clearProblem } = useStartRun(onStart);
  const busy = stage !== 'editing';
  const change = (patch: Partial<RunRequest>) => {
    clearProblem();
    setRequest((before) => ({ ...before, ...patch }));
  };
  const run = (skipCheck: boolean) =>
    void start({ ...request, task, model: request.model.trim(), serverUrl: request.serverUrl.trim() }, skipCheck);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    run(false);
  };

  return (
    <form className="page new-run" onSubmit={submit}>
      <header className="page-header"><h2>New run · {profile.title}</h2></header>
      <fieldset className="new-run-fields" disabled={busy}>
        <PolicyPicker options={profile.policies} value={request.policy} onChange={(policy) => change({ policy })} />
        {request.policy === 'model' && <ModelFields model={request.model} serverUrl={request.serverUrl} onChange={change} />}
        {request.policy === 'model' && profile.modelNote && <p className="warning">{profile.modelNote}</p>}
        <div className="fields">
          <NumberField
            label="Starting layouts"
            hint="Each one is a trial. Every policy gets the same layouts."
            value={request.layouts}
            max={100}
            onChange={(layouts) => change({ layouts })}
          />
          <NumberField
            label="Steps per trial"
            hint={profile.stepsHint}
            value={request.maxSteps}
            max={5000}
            onChange={(maxSteps) => change({ maxSteps })}
          />
        </div>
      </fieldset>
      {profile.needsIsaac ? (
        <IsaacReadyCheck task={task} onReady={setReady} />
      ) : profile.env === 'mujoco' ? (
        <MujocoReadyCheck task={task} onReady={setReady} />
      ) : (
        <CubepickReadyCheck task={task} onReady={setReady} />
      )}
      {problem && (
        <div className="problem" role="alert">
          <p>{problem.message}</p>
          {problem.detail && <small>{problem.detail}</small>}
          {canSkip && <button type="button" disabled={!ready} onClick={() => run(true)}>Run anyway</button>}
        </div>
      )}
      <div className="form-actions">
        <button type="submit" className="primary" disabled={!ready || busy}>
          {stage === 'checking' ? 'Showing the model a test picture…' : stage === 'starting' ? 'Starting…' : `Run ${policyLabel(request)}`}
        </button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
