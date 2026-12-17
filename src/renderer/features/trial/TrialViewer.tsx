import { useCallback, type CSSProperties } from 'react';
import { layoutName } from '../../../shared/layoutName';
import { outcomeText } from '../../../shared/outcomeText';
import type { PickedTrial } from '../../../shared/pickTrial';
import { profileOf } from '../../../shared/tasks/profileOf';
import { usePolled } from '../../usePolled';
import { CameraView } from './CameraView';
import { PlaybackBar } from './PlaybackBar';
import { usePlayback } from './usePlayback';

/** A trial's cameras, live while it runs and replayable afterward. */
export function TrialViewer({ run, trial }: PickedTrial) {
  const { starting, stepsPerSecond } = profileOf(run.task);
  const live = trial.outcome === 'running';
  const list = useCallback(() => window.falconer.listFrames(run.path, trial.id), [run.path, trial.id]);
  const [frames] = usePolled(list, live ? 150 : 5000);
  const steps = frames?.steps ?? [];
  const playback = usePlayback(steps.length, live, stepsPerSecond);
  const step = steps[playback.index];

  return (
    <section className="trial">
      <header>
        <h3>{layoutName(trial.layout)} · {run.policy}</h3>
        <span className={`outcome-text ${trial.outcome}`}>{run.status === 'starting' ? starting.status : outcomeText(trial, run.task)}</span>
      </header>
      {step === undefined && (
        <p className="empty">
          {run.status === 'starting' && starting.hint}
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
