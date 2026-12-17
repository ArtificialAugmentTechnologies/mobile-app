import { LOCALITIES } from '@app/shared';
import { useLocale } from '@/i18n';

export function useLocalityOptions() {
  const locale = useLocale();
  return LOCALITIES.map(({ id, name }) => ({ value: id, label: name[locale] }));
}
