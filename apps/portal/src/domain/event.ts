export interface Event {
  id: string;
  slug: string;
  name: string;
  description?: string;
  topicIds: string[];
  start: string;
  locationId?: string;
  online: boolean;
  organizerId: string;
  contributorIds?: string[];
}

const hungarianDateParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function hungarianDateKey(date: Date): string {
  const parts = hungarianDateParts.formatToParts(date);
  const value = (type: 'year' | 'month' | 'day') => parts.find((part) => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export function formatEventDate(start: string): string {
  return new Intl.DateTimeFormat('hu-HU', {
    timeZone: 'Europe/Budapest', dateStyle: 'long', timeStyle: 'short',
  }).format(new Date(start));
}
