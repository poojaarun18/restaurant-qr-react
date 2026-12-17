import { useEffect, useRef, useState } from 'react';

/**
 * Connects to a Server-Sent Events (SSE) endpoint and automatically falls back
 * to polling every `pollIntervalMs` (default 5000ms) if SSE is unavailable or disconnects.
 */
export function useSSE({ url, enabled = true, events = {}, pollFn, pollIntervalMs = 5000 }) {
  const [connectionMode, setConnectionMode] = useState('connecting'); // 'connecting' | 'live' | 'polling'
  const eventsRef = useRef(events);
  const pollFnRef = useRef(pollFn);

  eventsRef.current = events;
  pollFnRef.current = pollFn;

  useEffect(() => {
    if (!enabled || !url) {
      return undefined;
    }

    let eventSource = null;
    let pollTimer = null;
    let disposed = false;

    const startPolling = () => {
      if (disposed || pollTimer || typeof pollFnRef.current !== 'function') return;
      setConnectionMode('polling');
      pollFnRef.current();
      pollTimer = setInterval(() => {
        if (!disposed && typeof pollFnRef.current === 'function') {
          pollFnRef.current();
        }
      }, pollIntervalMs);
    };

    const stopPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    if (typeof EventSource === 'undefined') {
      startPolling();
      return () => {
        disposed = true;
        stopPolling();
      };
    }

    setConnectionMode('connecting');
    eventSource = new EventSource(url);

    eventSource.onopen = () => {
      if (disposed) return;
      stopPolling();
      setConnectionMode('live');
    };

    eventSource.onerror = () => {
      if (disposed) return;
      startPolling();
    };

    const eventNames = Object.keys(eventsRef.current);
    const listeners = eventNames.map((eventName) => {
      const handler = (event) => {
        if (disposed) return;
        try {
          const parsed = JSON.parse(event.data);
          eventsRef.current[eventName]?.(parsed);
        } catch {
          // Ignore malformed event payloads
        }
      };
      eventSource.addEventListener(eventName, handler);
      return { eventName, handler };
    });

    return () => {
      disposed = true;
      stopPolling();
      for (const { eventName, handler } of listeners) {
        eventSource.removeEventListener(eventName, handler);
      }
      eventSource.close();
    };
  }, [url, enabled, pollIntervalMs]);

  return { connectionMode };
}
