import { useEffect, useState } from 'react';
import { hungarianDateKey } from '../domain/event';

export function useHungarianDay(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = new Date(Date.now());
      setNow(next);
      const today = hungarianDateKey(next);
      document.querySelectorAll<HTMLElement>('[data-start]').forEach((element) => {
        const start = element.dataset.start;
        if (!start) return;
        const past = hungarianDateKey(new Date(start)) < today;
        if (element.classList.contains('result-card')) {
          element.hidden = past;
          return;
        }
        const upcomingSection = element.closest<HTMLElement>('[data-upcoming-section]');
        if (past && upcomingSection) {
          let pastSection = document.querySelector<HTMLElement>('[data-past-section]');
          if (!pastSection) {
            pastSection = document.createElement('section');
            pastSection.className = 'profile-section';
            pastSection.dataset.pastSection = '';
            pastSection.setAttribute('aria-labelledby', 'past-events-heading');
            const heading = document.createElement('h2');
            heading.id = 'past-events-heading';
            heading.textContent = 'Korábbi események';
            const list = document.createElement('ul');
            list.className = 'profile-event-list';
            pastSection.append(heading, list);
            upcomingSection.after(pastSection);
          }
          const list = pastSection.querySelector('ul');
          list?.append(element);
        }
      });
    }, 50);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}
