import { useEffect, useState } from 'react';

export interface Playback {
  index: number;
  playing: boolean;
  /** Showing the newest picture of a trial that is still going. */
  following: boolean;
  seek: (index: number) => void;
  toggle: () => void;
  follow: () => void;
}

/** Which of `count` pictures to show, replaying at the robot's own speed. Live trials follow the newest one until the user takes over. */
export function usePlayback(count: number, live: boolean, stepsPerSecond: number): Playback {
  const [chosen, setChosen] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [takenOver, setTakenOver] = useState(false);
  const [wasLive, setWasLive] = useState(live);
  if (live && !wasLive) setWasLive(true);
  const last = Math.max(count - 1, 0);
  const following = live && !takenOver;
  // A trial watched to its end stays on its last picture.
  const index = wasLive && !takenOver ? last : Math.min(chosen, last);

  useEffect(() => {
    if (!playing || following) return undefined;
    if (index >= last) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setChosen(index + 1), 1000 / stepsPerSecond);
    return () => clearTimeout(timer);
  }, [playing, following, index, last, stepsPerSecond]);

  const seek = (next: number) => {
    setTakenOver(true);
    setPlaying(false);
    setChosen(next);
  };
  const toggle = () => {
    setTakenOver(true);
    // Playing from the end starts over.
    setChosen(!playing && !following && index >= last ? 0 : index);
    setPlaying(following ? false : !playing);
  };
  const follow = () => {
    setTakenOver(false);
    setPlaying(false);
  };
  return { index, playing, following, seek, toggle, follow };
}
