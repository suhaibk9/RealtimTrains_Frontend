import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';

export const REFRESH_MS = 120000;
const SLOW_AFTER_MS = 5000;
const TIMEOUT_MS = 90000;

const INITIAL = {
  data: null,
  error: false,
  loading: true,
  refreshing: false,
  slow: false,
  updatedAt: null,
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

    const load = async () => {
      if (controller) return; // one request at a time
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
        const { data } = await axios.get(url, { signal, timeout: TIMEOUT_MS });
        if (signal.aborted) return;
        if (!data || typeof data !== 'object') throw new Error('Bad response');
        setState({ ...INITIAL, data, loading: false, updatedAt: getUpdatedAt(data) });
      } catch (error) {
        if (signal.aborted) return;
        setState((current) => ({
          ...current,
          error: true,
          loading: false,
          refreshing: false,
          slow: false,
        }));
      } finally {
        clearTimeout(slowTimer);
        controller = null;
      }
    };

    loadRef.current = load;
    setState(INITIAL);
    load();
    // Hidden tabs do not need fresh data; they catch up when shown again.
    const timer = setInterval(() => !document.hidden && load(), REFRESH_MS);

    return () => {
      controller?.abort();
      clearTimeout(slowTimer);
      clearInterval(timer);
    };
  }, [url]);

  const refresh = useCallback(() => loadRef.current(), []);
  return { ...state, refresh };
};

export default usePolling;
