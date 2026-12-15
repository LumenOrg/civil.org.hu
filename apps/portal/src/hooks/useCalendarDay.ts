import { useEffect, useRef, useState } from 'react';
import { calendarDayKey, millisecondsUntilNextCalendarDay } from '../domain/calendarDay';

export function useCalendarDay(initialDay: string, timeZone: string): string {
  const [day, setDay] = useState(initialDay);
  const dayRef = useRef(initialDay);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const reconcile = () => {
      clearTimeout(timer);
      const now = new Date();
      const currentDay = calendarDayKey(now, timeZone);
      if (dayRef.current !== currentDay) {
        dayRef.current = currentDay;
        setDay(currentDay);
      }
      timer = setTimeout(reconcile, millisecondsUntilNextCalendarDay(now, timeZone) + 1);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') reconcile();
    };

    reconcile();
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', reconcile);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', reconcile);
    };
  }, [initialDay, timeZone]);

  return day;
}
