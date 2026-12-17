import { useCallback, type CSSProperties } from 'react';
import { outcomeText } from '../../../shared/outcomeText';
import type { PickedTrial } from '../../../shared/pickTrial';
import { usePolled } from '../../usePolled';
import { CameraView } from './CameraView';
import { PlaybackBar } from './PlaybackBar';
import { usePlayback } from './usePlayback';

/** A trial's cameras, live while it runs and replayable afterward. */
export function TrialViewer({ run, trial }: PickedTrial) {
  const live = trial.outcome === 'running';
  const list = useCallback(() => window.falconer.listFrames(run.path, trial.id), [run.path, trial.id]);
  const [frames] = usePolled(list, live ? 150 : 5000);
  const steps = frames?.steps ?? [];
  const playback = usePlayback(steps.length, live);
  const step = steps[playback.index];

  return (
    <section className="trial">
      <header>
        <h3>Layout {trial.layout.replace('layout-', '')} · {run.policy}</h3>
        <span className={`outcome-text ${trial.outcome}`}>{run.status === 'starting' ? 'Starting Isaac…' : outcomeText(trial)}</span>
      </header>
      {step === undefined && (
        <p className="empty">
          {run.status === 'starting' && 'Isaac takes about 10 seconds to start, or a few minutes the first time.'}
          {run.status !== 'starting' && frames && (live ? 'Waiting for the first picture…' : 'No camera footage was saved.')}
        </p>
      )}
      {step !== undefined && (
        <>
          <div className="camera-space">
            <div className="cameras" style={{ '--count': frames!.cameras.length } as CSSProperties}>
              {frames!.cameras.map((camera) => <CameraView key={camera} run={run.path} trial={trial.id} camera={camera} step={step} />)}
            </div>
          </div>
          <PlaybackBar playback={playback} count={steps.length} live={live} />
        </>
      )}
    </section>
  );
}
