import { useEffect, useRef } from 'react';
import { taskTitle } from '../../../shared/taskTitle';

// Below this width, smoothing would blur a picture's few dots away.
const SMOOTH_FROM_PX = 64;

interface CameraViewProps {
  run: string;
  trial: string;
  camera: string;
  step: number;
}

export function CameraView({ run, trial, camera, step }: CameraViewProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const asked = useRef(0);
  const drawn = useRef(0);

  useEffect(() => {
    const request = ++asked.current;
    void window.falconer.readFrame(run, trial, camera, step).then((frame) => {
      const context = canvas.current?.getContext('2d');
      // Answers can arrive out of order. Never step backward.
      if (!context || request < drawn.current) return;
      drawn.current = request;
      context.canvas.width = frame.width;
      context.canvas.height = frame.height;
      context.canvas.style.imageRendering = frame.width < SMOOTH_FROM_PX ? 'pixelated' : 'auto';
      context.putImageData(new ImageData(frame.pixels, frame.width, frame.height), 0, 0);
    }).catch(() => {});
  }, [run, trial, camera, step]);

  return (
    <figure>
      <canvas ref={canvas} role="img" aria-label={`${camera}, step ${step}`} />
      <figcaption>{taskTitle(camera.replace('_cam', '-camera'))}</figcaption>
    </figure>
  );
}
