import { useEffect, useRef, useState } from 'react';
import type { RunRequest } from '../../../shared/runRequest';
import type { StartProblem } from '../../../shared/startProblem';
import { errorText } from '../../errorText';

type Stage = 'editing' | 'checking' | 'starting';

/** Starts a run. An AI model first has to describe a test picture, unless told to skip that. */
export function useStartRun(onStart: (request: RunRequest) => Promise<void>) {
  const [stage, setStage] = useState<Stage>('editing');
  const [problem, setProblem] = useState<StartProblem | null>(null);
  /** Whether the problem came from the check, so the user may start the run regardless. */
  const [canSkip, setCanSkip] = useState(false);
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  const stop = (found: StartProblem | null, skippable: boolean) => {
    setProblem(found);
    setCanSkip(skippable);
    setStage('editing');
  };

  const start = async (request: RunRequest, skipCheck = false) => {
    setProblem(null);
    try {
      if (request.policy === 'model' && !skipCheck) {
        setStage('checking');
        const found = await window.falconer.checkModel(request);
        // The page was closed while the model was thinking, so the run is no longer wanted.
        if (!open.current) return;
        if (found) return stop(found, true);
      }
      setStage('starting');
      await onStart(request);
    } catch (error) {
      stop({ message: errorText(error), detail: null }, false);
    }
  };

  return { stage, problem, canSkip, start, clearProblem: () => setProblem(null) };
}
