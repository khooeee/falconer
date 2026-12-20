import { useEffect, useState } from 'react';
import type { Environment } from '../../../shared/environment';
import { errorText } from '../../errorText';

/** Offers to install Inspect Robots and falconer-mujoco when the MuJoCo task has nothing to run in. */
export function MujocoReadyCheck({ task, onReady }: { task: string; onReady: (ready: boolean) => void }) {
  const [environment, setEnvironment] = useState<Environment | null>(null);
  const [installing, setInstalling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void window.falconer.getEnvironment(task).then(setEnvironment);
  }, [task]);
  const ready = environment?.problem === null;
  useEffect(() => onReady(ready), [ready, onReady]);

  const install = () => {
    setInstalling(true);
    setError(null);
    void window.falconer.installMujoco()
      .then(setEnvironment, (problem: unknown) => setError(errorText(problem)))
      .finally(() => setInstalling(false));
  };

  if (!environment?.problem) return null;
  return (
    <div className="setup">
      <p>{environment.problem}</p>
      <p><code>{environment.path}</code></p>
      {error && <p className="setup-error" role="alert">{error}</p>}
      <button type="button" disabled={installing} onClick={install}>{installing ? 'Installing…' : 'Install'}</button>
    </div>
  );
}
