import { useState } from 'react';
import { isActive } from '../shared/isActive';
import type { RunRequest } from '../shared/runRequest';
import { NewRunPage } from './features/new-run/NewRunPage';
import { TaskPage } from './features/runs/TaskPage';
import { Sidebar } from './features/sidebar/Sidebar';
import { useRuns } from './useRuns';

const FIRST_TASK = 'stack-cubes';

export function App() {
  const { runs, refresh } = useRuns();
  const [task, setTask] = useState(FIRST_TASK);
  const [newRun, setNewRun] = useState(false);
  const [lastRequest, setLastRequest] = useState<RunRequest | null>(null);
  const tasks = [...new Set([FIRST_TASK, ...(runs ?? []).map((run) => run.task)])];
  const busyTask = runs?.find(isActive)?.task ?? null;

  const start = async (request: RunRequest) => {
    await window.falconer.startRun(request);
    setLastRequest(request);
    await refresh();
    setNewRun(false);
  };

  return (
    <div className="app">
      <Sidebar
        tasks={tasks}
        selected={task}
        busyTask={busyTask}
        onSelect={(next) => {
          setTask(next);
          setNewRun(false);
        }}
      />
      <main className="main">
        {newRun && <NewRunPage task={task} last={lastRequest} onStart={start} onClose={() => setNewRun(false)} />}
        {!newRun && runs && (
          <TaskPage
            key={task}
            task={task}
            runs={runs.filter((run) => run.task === task)}
            canStart={busyTask === null}
            onNewRun={() => setNewRun(true)}
            onChanged={refresh}
          />
        )}
      </main>
    </div>
  );
}
