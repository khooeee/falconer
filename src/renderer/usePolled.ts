import { useCallback, useEffect, useRef, useState } from 'react';

/** Calls `read` now and every `everyMs`, waiting for each answer before asking again. */
export function usePolled<T>(read: () => Promise<T>, everyMs: number): [T | null, () => Promise<void>] {
  const [value, setValue] = useState<T | null>(null);
  const latest = useRef(read);
  latest.current = read;

  const refresh = useCallback(async () => {
    const asked = latest.current;
    const next = await asked();
    // A slow answer to an old question would show the wrong run.
    if (asked === latest.current) setValue(next);
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const loop = async () => {
      await refresh().catch(() => {});
      if (!stopped) timer = setTimeout(() => void loop(), everyMs);
    };
    void loop();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [refresh, everyMs]);

  return [value, refresh];
}
