import { useCallback, useEffect, useRef, useState } from 'react';
import type { Position } from '../search/distance';

type NearStatus = 'idle' | 'pending' | 'denied' | 'unavailable';

export function useNearPosition() {
  const [position, setPosition] = useState<Position | null>(null);
  const [status, setStatus] = useState<NearStatus>('idle');
  const requestId = useRef(0);

  const clear = useCallback(() => {
    requestId.current += 1;
    setPosition(null);
    setStatus('idle');
  }, []);

  const request = useCallback((onFailure: () => void) => {
    const id = ++requestId.current;
    if (!navigator.geolocation) {
      setPosition(null);
      setStatus('unavailable');
      onFailure();
      return;
    }
    setStatus('pending');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (id !== requestId.current) return;
      const { latitude, longitude } = coords;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
        setPosition(null);
        setStatus('unavailable');
        onFailure();
        return;
      }
      setPosition({ latitude, longitude });
      setStatus('idle');
    }, () => {
      if (id !== requestId.current) return;
      setPosition(null);
      setStatus('denied');
      onFailure();
    }, { timeout: 10000 });
  }, []);

  useEffect(() => () => { requestId.current += 1; }, []);
  return { position, status, request, clear };
}
