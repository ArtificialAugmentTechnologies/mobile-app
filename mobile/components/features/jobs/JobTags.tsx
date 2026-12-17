import type { JobTag } from '@app/shared';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, type IconName, type Tone } from '@/components/ui';

const looks: Record<JobTag, { tone: Tone; icon: IconName }> = {
  urgent: { tone: 'error', icon: 'zap' },
  sameDayPay: { tone: 'accent', icon: 'pay' },
  food: { tone: 'success', icon: 'catering' },
  travel: { tone: 'info', icon: 'travel' },
  womenOnly: { tone: 'secondary', icon: 'person' },
  festival: { tone: 'primary', icon: 'festival' },
};
const ORDER = Object.keys(looks) as JobTag[];

interface JobTagsProps {
  tags: JobTag[];
  limit?: number;
  /** Other pills that should wrap together with the tags, shown first. */
  children?: ReactNode;
}

/** Most persuasive first, so a `limit` cuts the least useful. */
export function JobTags({ tags, limit, children }: JobTagsProps) {
  const { t } = useTranslation();
  const shown = ORDER.filter((tag) => tags.includes(tag)).slice(0, limit);
  return (
    <View className="flex-row flex-wrap gap-1.5">
      {children}
      {shown.map((tag) => (
        <Badge key={tag} label={t(`tags.${tag}`)} tone={looks[tag].tone} icon={looks[tag].icon} />
      ))}
    </View>
  );
}
