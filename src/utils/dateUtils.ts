import type { EconomicIndicator } from '../types';
import { RELEASE_CALENDARS } from '../data/releaseCalendars.ts';

// A date is shown only when the source calendar contains a future release.
// No generic monthly/quarterly estimates: an unknown date is not a schedule.
export function getNextUpdateDate(
  indicator: Pick<EconomicIndicator, 'id'>,
  now: Date = new Date()
): Date | null {
  const calendar = RELEASE_CALENDARS[indicator.id];
  if (!calendar) return null;
  const next = calendar.dates
    .map(value => new Date(value))
    .filter(date => date.getTime() > now.getTime())
    .sort((a, b) => a.getTime() - b.getTime())[0];
  return next ?? null;
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    timeZone: 'America/New_York',
    timeZoneName: 'short'
  }).format(date);
}
