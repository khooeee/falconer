import type { Playback } from './usePlayback';

interface PlaybackBarProps {
  playback: Playback;
  count: number;
  live: boolean;
}

export function PlaybackBar({ playback, count, live }: PlaybackBarProps) {
  const moving = playback.playing || playback.following;
  return (
    <div className="playback">
      <button onClick={playback.toggle} aria-label={moving ? 'Pause' : 'Play'}>{moving ? '❚❚' : '▶'}</button>
      <input
        type="range"
        min={0}
        max={Math.max(count - 1, 0)}
        value={playback.index}
        aria-label="Step"
        onChange={(event) => playback.seek(Number(event.target.value))}
      />
      <span className="step-count">{playback.index + 1} / {count}</span>
      {live && <button className={playback.following ? 'live on' : 'live'} onClick={playback.follow}>● Live</button>}
    </div>
  );
}
