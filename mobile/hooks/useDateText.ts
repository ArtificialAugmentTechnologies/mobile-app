import { dayDifference, parseDay, type JobPost } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n';
import { formatTime } from '@/services/format';

export function useDateText() {
  const { t } = useTranslation();
  const locale = useLocale();

  const date = (value: Date) =>
    value.toLocaleDateString(`${locale}-IN`, { weekday: 'short', day: 'numeric', month: 'short' });

  /** "Today", "Tomorrow", or "Sat, 26 Dec". */
  const day = (key: string) => {
    const value = parseDay(key);
    const away = dayDifference(new Date(), value);
    if (away === 0) return t('dates.today');
    if (away === 1) return t('dates.tomorrow');
    return date(value);
  };

  const hours = (job: Pick<JobPost, 'startsAt' | 'endsAt'>) =>
    `${formatTime(job.startsAt)} – ${formatTime(job.endsAt)}`;

  /** "24 Dec, 6:30 PM" for a moment in time. */
  const moment = (iso: string) => {
    const value = new Date(iso);
    return `${date(value)}, ${formatTime(value.getHours() * 60 + value.getMinutes())}`;
  };

  return { day, hours, moment };
}
