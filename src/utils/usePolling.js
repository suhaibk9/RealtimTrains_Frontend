import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { setNextUpdate } from './nextUpdate';

export const REFRESH_MS = 120000;
// "Refresh now" works once a minute, to stay inside the train API's limit.
export const COOLDOWN_MS = 60000;
const SLOW_AFTER_MS = 5000;
const TIMEOUT_MS = 90000;

const INITIAL = {
  data: null,
  error: false,
  loading: true,
  refreshing: false,
  slow: false,
  updatedAt: null,
  canRefreshAt: null,
};

// The backend shares answers between visitors and says when it got them.
const getUpdatedAt = ({ fetchedAt }) =>
  fetchedAt ? new Date(fetchedAt) : new Date();

// Loads a URL and refreshes it every two minutes. A failed refresh keeps the last
// good data on screen and sets `error`, so callers can show both.
const usePolling = (url) => {
  const [state, setState] = useState(INITIAL);
  const loadRef = useRef(() => {});

  useEffect(() => {
    let controller = null;
    let slowTimer;
    let nextTimer;
    let dueAt = Infinity;

    // Hidden tabs do not need fresh data; they catch up when shown again.
    const loadIfDue = () => {
      if (!document.hidden && Date.now() >= dueAt) load();
    };

    const load = async ({ fresh = false } = {}) => {
      if (controller) return; // one request at a time
      clearTimeout(nextTimer);
      dueAt = Infinity;
      setNextUpdate(null, true);
      controller = new AbortController();
      const { signal } = controller;
      setState((current) => ({
        ...current,
        loading: !current.data,
        refreshing: Boolean(current.data),
        error: current.data ? current.error : false,
        slow: false,
      }));
      slowTimer = setTimeout(
        () => setState((current) => ({ ...current, slow: true })),
        SLOW_AFTER_MS
      );
      try {
        const { data } = await axios.get(url, {
          signal,
          timeout: TIMEOUT_MS,
          ...(fresh && { params: { fresh: 1 } }),
        });
        if (signal.aborted) return;
        if (!data || typeof data !== 'object') throw new Error('Bad response');
        setState({
          ...INITIAL,
          data,
          loading: false,
          updatedAt: getUpdatedAt(data),
          canRefreshAt: Date.now() + COOLDOWN_MS,
        });
      } catch (error) {
        if (signal.aborted) return;
        setState((current) => ({
          ...current,
          error: true,
          canRefreshAt: Date.now() + COOLDOWN_MS,
          loading: false,
          refreshing: false,
          slow: false,
        }));
      } finally {
        clearTimeout(slowTimer);
        controller = null;
        if (!signal.aborted) {
          dueAt = Date.now() + REFRESH_MS;
          setNextUpdate(dueAt);
          nextTimer = setTimeout(() => {
            dueAt = 0; // timers can fire a moment early
            loadIfDue();
          }, REFRESH_MS);
        }
      }
    };

    loadRef.current = load;
    setState(INITIAL);
    load();
    document.addEventListener('visibilitychange', loadIfDue);

    return () => {
      controller?.abort();
      clearTimeout(slowTimer);
      clearTimeout(nextTimer);
      document.removeEventListener('visibilitychange', loadIfDue);
      setNextUpdate(null);
    };
  }, [url]);

  const refresh = useCallback(() => loadRef.current({ fresh: true }), []);
  return { ...state, refresh };
};

export default usePolling;
