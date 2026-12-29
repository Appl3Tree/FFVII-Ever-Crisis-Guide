import { useCallback, useEffect, useRef, useState } from 'react';

function getWakeLockApi(): WakeLock | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return 'wakeLock' in navigator ? navigator.wakeLock : undefined;
}

export type WakeLockStatus = 'unsupported' | 'off' | 'requesting' | 'active' | 'paused' | 'error';

export interface UseWakeLockResult {
  readonly supported: boolean;
  readonly status: WakeLockStatus;
  readonly requested: boolean;
  readonly active: boolean;
  readonly error: string | null;
  readonly toggleWakeLock: () => Promise<void>;
  readonly releaseWakeLock: () => Promise<void>;
}

export function useWakeLock(): UseWakeLockResult {
  const [supported] = useState<boolean>(() => Boolean(getWakeLockApi()?.request));
  const [status, setStatus] = useState<WakeLockStatus>(() =>
    getWakeLockApi()?.request ? 'off' : 'unsupported',
  );
  const [requested, setRequested] = useState<boolean>(false);
  const [active, setActive] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const releaseHandlerRef = useRef<(() => void) | null>(null);
  const requestedRef = useRef<boolean>(false);
  const pendingRef = useRef<boolean>(false);
  const mountedRef = useRef<boolean>(true);
  const epochRef = useRef<number>(0);

  const detachSentinel = useCallback((): WakeLockSentinel | null => {
    const current = sentinelRef.current;
    const handler = releaseHandlerRef.current;
    sentinelRef.current = null;
    releaseHandlerRef.current = null;
    if (current && handler) {
      current.removeEventListener('release', handler);
    }
    return current;
  }, []);

  const acquireSentinel = useCallback(async (): Promise<boolean> => {
    const api = getWakeLockApi();
    if (!api?.request) {
      if (mountedRef.current) {
        setStatus('unsupported');
        setActive(false);
        setError('Screen Wake Lock is not supported in this browser.');
      }
      return false;
    }
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      if (mountedRef.current && requestedRef.current) {
        setStatus('paused');
        setActive(false);
      }
      return false;
    }
    if (sentinelRef.current && !sentinelRef.current.released) {
      if (mountedRef.current) {
        setStatus('active');
        setActive(true);
      }
      return true;
    }
    if (pendingRef.current) return false;

    const myEpoch = ++epochRef.current;
    pendingRef.current = true;
    if (mountedRef.current) {
      setStatus('requesting');
      setError(null);
    }

    try {
      const sentinel = await api.request('screen');
      pendingRef.current = false;

      const hiddenNow =
        typeof document !== 'undefined' && document.visibilityState !== 'visible';
      if (!mountedRef.current || !requestedRef.current || myEpoch !== epochRef.current || hiddenNow) {
        await sentinel.release().catch(() => {});
        if (mountedRef.current && requestedRef.current && hiddenNow) {
          setStatus('paused');
          setActive(false);
        }
        return false;
      }

      const handleRelease = () => {
        if (sentinelRef.current === sentinel) {
          detachSentinel();
        }
        if (mountedRef.current) {
          setActive(false);
          setStatus(requestedRef.current ? 'paused' : 'off');
        }
      };
      sentinel.addEventListener('release', handleRelease);
      sentinelRef.current = sentinel;
      releaseHandlerRef.current = handleRelease;
      setStatus('active');
      setActive(true);
      setError(null);
      return true;
    } catch {
      pendingRef.current = false;
      if (mountedRef.current && myEpoch === epochRef.current) {
        setActive(false);
        setStatus(requestedRef.current ? 'error' : 'off');
        setError('Could not keep screen awake right now.');
      }
      return false;
    }
  }, [detachSentinel]);

  const releaseWakeLock = useCallback(async (): Promise<void> => {
    epochRef.current += 1;
    requestedRef.current = false;
    pendingRef.current = false;
    setRequested(false);
    setError(null);
    const current = detachSentinel();
    if (current && !current.released) {
      try {
        await current.release();
      } catch {
        // Ignore release errors on disposed sentinels
      }
    }
    if (mountedRef.current) {
      setActive(false);
      setStatus(supported ? 'off' : 'unsupported');
    }
  }, [detachSentinel, supported]);

  const toggleWakeLock = useCallback(async (): Promise<void> => {
    if (!supported) {
      setStatus('unsupported');
      setError('Screen Wake Lock is not supported in this browser.');
      return;
    }
    if (requestedRef.current) {
      await releaseWakeLock();
      return;
    }
    requestedRef.current = true;
    setRequested(true);
    await acquireSentinel();
  }, [supported, acquireSentinel, releaseWakeLock]);

  useEffect(() => {
    mountedRef.current = true;
    const onVisibilityChange = () => {
      if (typeof document === 'undefined' || !requestedRef.current) return;
      if (document.visibilityState === 'visible') {
        void acquireSentinel();
      } else {
        setActive(false);
        setStatus('paused');
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }
    return () => {
      mountedRef.current = false;
      epochRef.current += 1;
      requestedRef.current = false;
      pendingRef.current = false;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      const current = detachSentinel();
      if (current && !current.released) {
        void current.release().catch(() => {});
      }
    };
  }, [acquireSentinel, detachSentinel]);

  return {
    supported,
    status,
    requested,
    active,
    error,
    toggleWakeLock,
    releaseWakeLock,
  };
}
