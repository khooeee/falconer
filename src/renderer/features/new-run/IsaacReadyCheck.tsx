import { useEffect, useState } from 'react';
import type { Environment } from '../../../shared/environment';
import { gigabytes } from '../../../shared/gigabytes';
import { usePolled } from '../../usePolled';

const getGpu = () => window.falconer.getGpu();

// The stacking task used 4.2 GB, plus some room to start.
const NEEDED_MB = 6 * 1024;

/** Shows only what still stands in the way of an Isaac run. */
export function IsaacReadyCheck({ task, onReady }: { task: string; onReady: (ready: boolean) => void }) {
  const [environment, setEnvironment] = useState<Environment | null>(null);
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [gpu] = usePolled(getGpu, 2000);
  const free = gpu && gpu.totalMb - gpu.usedMb;

  useEffect(() => {
    void window.falconer.getEnvironment(task).then(setEnvironment);
    void window.falconer.getSettings().then((settings) => setAccepted(settings.acceptedIsaacLicense));
  }, [task]);
  const ready = environment?.problem === null && accepted === true;
  useEffect(() => onReady(ready), [ready, onReady]);

  const accept = (checked: boolean) => {
    setAccepted(checked);
    void window.falconer.updateSettings({ acceptedIsaacLicense: checked });
  };

  return (
    <>
      {environment?.problem && (
        <div className="problem">
          <p>{environment.problem}</p>
          <p><code>{environment.path}</code></p>
          <button type="button" onClick={() => void window.falconer.pickEnvironment().then(setEnvironment)}>Choose the Isaac folder…</button>
        </div>
      )}
      {accepted === false && (
        <label className="license">
          <input type="checkbox" checked={false} onChange={(event) => accept(event.target.checked)} />
          <span>I accept the <a href="https://docs.isaacsim.omniverse.nvidia.com/latest/common/licenses-isaac-sim.html" target="_blank" rel="noreferrer">NVIDIA license</a> for Isaac Sim.</span>
        </label>
      )}
      {free !== null && free < NEEDED_MB && (
        <p className="warning">
          Only {gigabytes(free)} GB of GPU memory is free, and Isaac needs about {gigabytes(NEEDED_MB)} GB. Close other programs that use the GPU, such as a local AI model.
        </p>
      )}
    </>
  );
}
