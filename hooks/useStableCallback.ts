"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Wraps a callback so its identity stays stable across renders while always
 * invoking the latest version. Lets it be safely listed in effect dependency
 * arrays without re-running the effect on every parent render.
 */
export function useStableCallback<Args extends unknown[], Result>(
  callback: (...args: Args) => Result
): (...args: Args) => Result {
  const ref = useRef(callback);

  useEffect(() => {
    ref.current = callback;
  });

  return useCallback((...args: Args) => ref.current(...args), []);
}
