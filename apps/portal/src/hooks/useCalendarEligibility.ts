import { useEffect, useState } from 'react';
import type { Event } from '../domain/event';
import {
  eventCalendarDateKey,
  hungarianDateKey,
  millisecondsUntilNextHungarianDay,
} from '../domain/event';

export function useCalendarEligibility(event: Event): boolean {
  const eventDate = eventCalendarDateKey(event);
  const [today, setToday] = useState(() => hungarianDateKey(new Date()));

  useEffect(() => {
    if (!eventDate || eventDate < today) return;

    const timer = window.setTimeout(
      () => setToday(hungarianDateKey(new Date())),
      millisecondsUntilNextHungarianDay(new Date()) + 1,
    );
    return () => window.clearTimeout(timer);
  }, [eventDate, today]);

  return eventDate !== null && eventDate >= today;
}
