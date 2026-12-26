import { useEffect, useState, useSyncExternalStore } from 'react';

// When the open board or train updates next. The page sets it and the header
// counts down to it. Null means nothing on screen is updating.
let state = { at: null, updating: false };
const listeners = new Set();

export const setNextUpdate = (at, updating = false) => {
  state = { at, updating };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useNextUpdate = () => useSyncExternalStore(subscribe, () => state);

const secondsUntil = (at) =>
  at ? Math.max(0, Math.ceil((at - Date.now()) / 1000)) : 0;

// Whole seconds until a time, counting down to 0.
export const useCountdown = (at) => {
  const [, tick] = useState(0);
  const seconds = secondsUntil(at);
  const running = seconds > 0;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => tick((count) => count + 1), 1000);
    return () => clearInterval(timer);
  }, [at, running]);

  return seconds;
};
