import { useEffect, useState } from 'react';
import { hungarianDateKey, millisecondsUntilNextHungarianDay } from '../domain/event';

export function useHungarianDay(): Date {
  const [now, setNow] = useState(() => new Date());
  const day = hungarianDateKey(now);
  useEffect(() => {
    const delay = millisecondsUntilNextHungarianDay(new Date());
    const timer = window.setTimeout(() => setNow(new Date()), delay);
    return () => window.clearTimeout(timer);
  }, [day]);
  return now;
}
