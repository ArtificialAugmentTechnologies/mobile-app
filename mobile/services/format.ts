import type { TFunction } from 'i18next';

/** Minutes after midnight to a 12-hour clock: 510 -> "8:30 AM". 1440 is midnight at day's end. */
export function formatTime(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = String(minutes % 60).padStart(2, '0');
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** "2h 05m", or "45m" under an hour. */
export function formatDuration(ms: number, t: TFunction): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000));
  const hours = Math.floor(minutes / 60);
  if (hours === 0) return t('dates.minutes', { minutes });
  return t('dates.hoursMinutes', { hours, minutes: String(minutes % 60).padStart(2, '0') });
}

/** A running clock: "01:04:09". */
export function formatClock(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
}
