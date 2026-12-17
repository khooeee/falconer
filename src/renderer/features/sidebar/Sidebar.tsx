import { profileOf } from '../../../shared/tasks/profileOf';
import { GpuMeter } from './GpuMeter';
import { ThemeButton } from './ThemeButton';

interface SidebarProps {
  tasks: string[];
  selected: string;
  /** The task with a run going. */
  busyTask: string | null;
  onSelect: (task: string) => void;
}

export function Sidebar({ tasks, selected, busyTask, onSelect }: SidebarProps) {
  return (
    <aside className="sidebar">
      <header>
        <h1>Falconer</h1>
        <ThemeButton />
      </header>
      <nav>
        <h2>Tasks</h2>
        {tasks.map((task) => (
          <button key={task} className={task === selected ? 'selected' : ''} onClick={() => onSelect(task)}>
            <span>{profileOf(task).title}</span>
            {task === busyTask && <span className="live-dot" title="A run is going" />}
          </button>
        ))}
      </nav>
      <GpuMeter />
    </aside>
  );
}
