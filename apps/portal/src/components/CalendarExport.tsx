import { useEffect, useRef, type Ref } from 'react';
import 'add-to-calendar-button/i18n/hu';
import 'add-to-calendar-button/styles/date';
import 'add-to-calendar-button';
import type { Event } from '../domain/event';
import { createCalendarEntry, type CalendarEvent } from '../domain/calendar';
import { useCalendarDay } from '../hooks/useCalendarDay';
import { isEventCalendarEligible } from '../domain/event';
import { EVENT_TIME_ZONE } from '../domain/timeZone';

interface CalendarButtonProps {
  ref?: Ref<HTMLElementTagNameMap['add-to-calendar-button']>;
  name: string;
  description?: string;
  'start-date': string;
  'start-time'?: string;
  'end-date'?: string;
  'end-time'?: string;
  'time-zone'?: string;
  location?: string;
  options: string;
  'list-style': 'modal';
  trigger: 'click';
  'button-style': 'date';
  language: 'hu';
  label: string;
  'ical-file-name': string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'add-to-calendar-button': CalendarButtonProps;
    }
  }
}

interface Props {
  event: CalendarEvent & Pick<Event, 'slug'>;
  location?: string;
  organizer?: string;
  referenceDay: string;
}

export default function CalendarExport({ event, location, organizer, referenceDay }: Props) {
  const calendarButtonRef = useRef<HTMLElementTagNameMap['add-to-calendar-button']>(null);
  const day = useCalendarDay(referenceDay, EVENT_TIME_ZONE);
  const eligible = isEventCalendarEligible(event, day);
  const entry = createCalendarEntry(event, { location, organizer });
  const canExport = eligible && entry !== null;

  useEffect(() => {
    const button = calendarButtonRef.current;
    if (!button) return;

    let keyboardActivation = false;
    let focusTimer: number | undefined;
    const onPointerDown = () => {
      keyboardActivation = false;
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      keyboardActivation = true;
      document.addEventListener('pointerdown', onPointerDown, true);
    };
    const observer = new MutationObserver(() => {
      const lastEvent = button.getAttribute('atcb-last-event');
      if (!lastEvent?.startsWith('success:') && !lastEvent?.startsWith('closeList:')) return;
      document.removeEventListener('pointerdown', onPointerDown, true);
      if (!keyboardActivation) return;

      keyboardActivation = false;
      // The component closes its modal on the next task after a calendar choice.
      focusTimer = window.setTimeout(() => {
        if (button.isConnected) button.focus({ preventScroll: true });
      });
    });

    button.addEventListener('keydown', onKeyDown, true);
    observer.observe(button, { attributes: true, attributeFilter: ['atcb-last-event'] });
    return () => {
      button.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
      observer.disconnect();
      window.clearTimeout(focusTimer);
    };
  }, [canExport]);

  if (!eligible || !entry) return null;

  return (
    <section className="profile-section calendar-export" aria-labelledby="calendar-export-heading">
      <h2 id="calendar-export-heading">Naptárba mentés</h2>
      <add-to-calendar-button
        ref={calendarButtonRef}
        name={entry.name}
        description={entry.description}
        start-date={entry.startDate}
        start-time={entry.startTime}
        end-date={entry.endDate}
        end-time={entry.endTime}
        time-zone={entry.timeZone}
        location={entry.location}
        options="['apple','google','outlookcom','ms365','yahoo','ical']"
        list-style="modal"
        trigger="click"
        button-style="date"
        language="hu"
        label="Hozzáadás a naptárhoz"
        ical-file-name={event.slug}
      />
    </section>
  );
}
