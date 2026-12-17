import { gigabytes } from '../../../shared/gigabytes';
import { usePolled } from '../../usePolled';

const getGpu = () => window.falconer.getGpu();

/** How full the graphics card is. Isaac and local AI models compete for it. */
export function GpuMeter() {
  const [gpu] = usePolled(getGpu, 3000);
  if (!gpu) return null;
  return (
    <div className="gpu" title={gpu.name}>
      <div>
        <span>GPU memory</span>
        <span>{gigabytes(gpu.usedMb)} / {gigabytes(gpu.totalMb)} GB</span>
      </div>
      <progress value={gpu.usedMb} max={gpu.totalMb} aria-label="GPU memory in use" />
    </div>
  );
}
