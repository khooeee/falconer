import { useState, type FormEvent } from 'react';
import { policyLabel } from '../../../shared/policyLabel';
import type { RunRequest } from '../../../shared/runRequest';
import { taskTitle } from '../../../shared/taskTitle';
import { errorText } from '../../errorText';
import { ModelFields } from './ModelFields';
import { NumberField } from './NumberField';
import { PolicyPicker } from './PolicyPicker';
import { ReadyCheck } from './ReadyCheck';

interface NewRunPageProps {
  task: string;
  /** The previous request, to start from. */
  last: RunRequest | null;
  onStart: (request: RunRequest) => Promise<void>;
  onClose: () => void;
}

export function NewRunPage({ task, last, onStart, onClose }: NewRunPageProps) {
  const [request, setRequest] = useState<RunRequest>(
    last ?? { task, policy: 'script', model: 'anthropic/claude-opus-5-5', serverUrl: '', layouts: 5, maxSteps: 600 },
  );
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
      <header className="page-header"><h2>New run · {taskTitle(task)}</h2></header>
      <PolicyPicker value={request.policy} onChange={(policy) => change({ policy })} />
      {request.policy === 'model' && <ModelFields model={request.model} serverUrl={request.serverUrl} onChange={change} />}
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
          hint="The robot takes 20 steps a second. The script needs about 300."
          value={request.maxSteps}
          max={5000}
          onChange={(maxSteps) => change({ maxSteps })}
        />
      </div>
      <ReadyCheck onReady={setReady} />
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
