import { useEffect, useRef } from 'react';
import { useLms } from '../context/LmsContext';

const HEARTBEAT_INTERVAL_SECONDS = 30;

/**
 * Active session time tracker:
 * Pings every 30 seconds while a session page is mounted and the browser tab is visible.
 * Automatically pauses when document.visibilityState !== 'visible'.
 */
export function useSessionTimeTracker(sessionNumber: number | null): void {
  const { currentUser, recordHeartbeat } = useLms();
  const visibleSecondsRef = useRef(0);

  useEffect(() => {
    if (!currentUser || !sessionNumber) return;

    visibleSecondsRef.current = 0;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') {
        return;
      }
      visibleSecondsRef.current += 1;
      if (visibleSecondsRef.current >= HEARTBEAT_INTERVAL_SECONDS) {
        const delta = visibleSecondsRef.current;
        visibleSecondsRef.current = 0;
        void recordHeartbeat(sessionNumber, delta);
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [currentUser?.id, sessionNumber, recordHeartbeat]);
}
