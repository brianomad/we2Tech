import { useEffect, useRef, useState } from 'react';

const PREFIX = 'we2tech-demo-v1';

function safeJSON(v, fallback) {
  if (v == null) return fallback;
  try {
    return JSON.parse(v);
  } catch {
    return fallback;
  }
}

/**
 * Persisted demo state.
 *
 * The first render always returns `initial` so server and client markup match.
 * Stored state is applied in an effect after mount (avoids React hydration
 * warnings), and writes happen only when the caller updates the value.
 */
export function useDemoState(item, key, initial) {
  const storageKey = item && item.id != null ? `${PREFIX}-${item.id}-${key}` : null;
  const [state, setState] = useState(initial);
  const hydrated = useRef(false);

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return;
    const raw = window.localStorage.getItem(storageKey);
    if (raw != null) setState(safeJSON(raw, initial));
    hydrated.current = true;
    // Intentionally runs once per storage key; `initial` is a constant default.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const update = (value) => {
    setState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (hydrated.current && storageKey && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch (err) {
          // Storage can be full or blocked; the demo still works in memory.
        }
      }
      return next;
    });
  };

  const reset = () => {
    if (storageKey && typeof window !== 'undefined') {
      window.localStorage.removeItem(storageKey);
    }
    setState(initial);
  };

  return [state, update, reset];
}
