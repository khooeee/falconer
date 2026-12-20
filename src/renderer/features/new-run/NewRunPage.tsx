import { useState, type FormEvent } from 'react';
import { firstRequest } from '../../../shared/firstRequest';
import { policyLabel } from '../../../shared/policyLabel';
import type { RunRequest } from '../../../shared/runRequest';
import { profileOf } from '../../../shared/tasks/profileOf';
import { errorText } from '../../errorText';
import { CubepickReadyCheck } from './CubepickReadyCheck';
import { IsaacReadyCheck } from './IsaacReadyCheck';
import { MujocoReadyCheck } from './MujocoReadyCheck';
import { ModelFields } from './ModelFields';
import { NumberField } from './NumberField';
import { PolicyPicker } from './PolicyPicker';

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
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const change = (patch: Partial<RunRequest>) => setRequest((before) => ({ ...before, ...patch }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setStarting(true);
    setError(null);
    try {
      await onStart({ ...request, task, model: request.model.trim(), serverUrl: request.serverUrl.trim() });
    } catch (problem) {
      setError(errorText(problem));
      setStarting(false);
    }
  };

  return (
    <form className="page new-run" onSubmit={(event) => void submit(event)}>
      <header className="page-header"><h2>New run · {profile.title}</h2></header>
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
      {profile.needsIsaac ? (
        <IsaacReadyCheck task={task} onReady={setReady} />
      ) : profile.env === 'mujoco' ? (
        <MujocoReadyCheck task={task} onReady={setReady} />
      ) : (
        <CubepickReadyCheck task={task} onReady={setReady} />
      )}
      {error && <p className="problem" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="submit" className="primary" disabled={!ready || starting}>
          {starting ? 'Starting…' : `Run ${policyLabel(request)}`}
        </button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
