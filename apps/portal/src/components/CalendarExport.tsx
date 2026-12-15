import { useEffect, useRef, type Ref } from 'react';
import 'add-to-calendar-button/i18n/hu';
import 'add-to-calendar-button/styles/date';
import 'add-to-calendar-button';
import type { Event } from '../domain/event';
import { createCalendarEntry } from '../domain/calendar';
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
  event: Event;
  location?: string;
  organizer?: string;
  referenceDay: string;
}

export default function CalendarExport({ event, location, organizer, referenceDay }: Props) {
  const calendarButtonRef = useRef<HTMLElementTagNameMap['add-to-calendar-button']>(null);
  const day = useCalendarDay(referenceDay, EVENT_TIME_ZONE);
  const eligible = isEventCalendarEligible(event, day);
  const entry = createCalendarEntry(event, { location, organizer });

  useEffect(() => {
    const calendarButton = calendarButtonRef.current;
    if (!calendarButton) return;

    let keyboardActivation = false;
    const buttonId = () => calendarButton.getAttribute('atcb-button-id');
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const id = buttonId();
      if (!id) return;
      keyboardActivation = event.composedPath().some((target) => (
        target === calendarButton
        || target instanceof HTMLElement && target.getAttribute('atcb-button-id') === id
      ));
    };
    const handlePointerDown = () => {
      keyboardActivation = false;
    };
    const observer = new MutationObserver(() => {
      const id = buttonId();
      if (!keyboardActivation || !id || !calendarButton.isConnected) return;
      if (document.getElementById(`${id}-modal-host`)) return;

      keyboardActivation = false;
      window.setTimeout(() => {
        calendarButton.shadowRoot
          ?.querySelector<HTMLButtonElement>('[part="atcb-button"]')
          ?.focus({ preventScroll: true });
      });
    });

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('pointerdown', handlePointerDown, true);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('pointerdown', handlePointerDown, true);
      observer.disconnect();
    };
  }, []);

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
