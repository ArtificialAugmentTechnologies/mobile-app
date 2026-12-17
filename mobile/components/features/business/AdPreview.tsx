import {
  draftShiftPay,
  formatRupees,
  jobRoleById,
  localityById,
  type JobDraftInput,
} from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, Icon, InfoRow, PriceTag, Text, toIconName } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { JobArt } from '../jobs/JobArt';
import { JobTags } from '../jobs/JobTags';

/** Fields are missing until their step is reached. */
export type DraftSoFar = Partial<JobDraftInput>;

function useDraftText(draft: DraftSoFar) {
  const { day, hours } = useDateText();
  const locale = useLocale();
  const { startsAt = 0, hours: length = 1, dates = [], pay = 0, payUnit = 'perShift' } = draft;
  return {
    role: jobRoleById(draft.roleId ?? '')?.name[locale],
    days: dates.map(day).join(' · '),
    time: hours({ startsAt, endsAt: startsAt + length * 60 }),
    shiftPay: draftShiftPay({ pay, payUnit, startsAt, hours: length }),
  };
}

/** One line above the button that fills in as the form does. */
export function DraftStrip({ draft }: { draft: DraftSoFar }) {
  const { t } = useTranslation();
  const { role, days, time, shiftPay } = useDraftText(draft);
  if (!role) return null;
  return (
    <View className="flex-row items-center gap-3 rounded-sm bg-surfaceAlt px-3 py-2">
      <Icon
        name={toIconName(jobRoleById(draft.roleId ?? '')?.icon ?? '')}
        size={22}
        color="primaryText"
      />
      <View className="flex-1">
        <Text variant="label" numberOfLines={1}>
          {`${role} × ${draft.openings ?? 1}`}
        </Text>
        <Text variant="caption" color="textSecondary" numberOfLines={1} tabular>
          {days ? `${days}, ${time}` : t('post.noDay')}
        </Text>
      </View>
      <Text variant="price" color="accentText" tabular>
        {formatRupees(shiftPay)}
      </Text>
    </View>
  );
}

/** What workers will see, shown before publishing. */
export function AdPreview({ draft }: { draft: DraftSoFar }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { shadows } = useTheme();
  const business = useSession((state) => state.user?.profiles.business);
  const { role, days, time, shiftPay } = useDraftText(draft);
  const { weeks = 1 } = draft;

  return (
    <View style={{ borderRadius: radii.xl, boxShadow: shadows.card }}>
      <View className="overflow-hidden rounded-xl border border-border bg-surface">
        <JobArt
          verticalId={business?.businessType ?? ''}
          roleId={draft.roleId ?? ''}
          height={120}
          iconSize={60}
        />
        <View className="gap-4 p-5">
          <View className="gap-1">
            <Text variant="h2">{role}</Text>
            <Text variant="label" color="textSecondary">
              {business?.businessName}
            </Text>
          </View>
          <JobTags tags={draft.tags ?? []}>
            {draft.boosted && <Badge label={t('jobs.boosted')} tone="accent" icon="sparkles" />}
          </JobTags>
          <InfoRow icon="calendar" label={time}>
            {weeks > 1 ? t('post.repeats', { days, weeks }) : days}
          </InfoRow>
          <InfoRow icon="pin" label={localityById(draft.localityId ?? '')?.name[locale]}>
            {draft.address ?? ''}
          </InfoRow>
          <InfoRow icon="people" label={t('post.people')}>
            {String(draft.openings ?? 1)}
          </InfoRow>
          {draft.dressCode && (
            <InfoRow icon="dress" label={t('jobs.dress')}>
              {t(`dress.${draft.dressCode}`)}
            </InfoRow>
          )}
          <Text>{draft.description}</Text>
          <View className="border-t border-border pt-4">
            <PriceTag amount={shiftPay} unit="perShift" size="lg" />
          </View>
        </View>
      </View>
    </View>
  );
}
