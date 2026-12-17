import { jobRoleById, shiftPay, type Application } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Icon, PriceTag, Text } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useNow } from '@/hooks/useNow';
import { useLocale } from '@/i18n';
import { formatDuration } from '@/services/format';
import { useTheme } from '@/theme/ThemeProvider';
import { RoleTile } from '../jobs/JobCard';

const openInvite = (id: string) => router.push({ pathname: '/worker/invite/[id]', params: { id } });
const openShift = (id: string) => router.push({ pathname: '/worker/shift/[id]', params: { id } });

/** "A business wants you": gold, because it is a chance to earn. */
export function InviteCard({ application }: { application: Application }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const now = useNow(30_000);
  const { job, respondBy } = application;
  const left = respondBy ? Date.parse(respondBy) - now : 0;

  return (
    <Card
      stripe={colors.accent}
      onPress={() => openInvite(application.id)}
      accessibilityLabel={t('invite.banner', { business: job.business.name })}
    >
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-accentSoft">
          <Icon name="invite" size={24} color="accentText" />
        </View>
        <View className="flex-1 gap-0.5">
          <Text variant="bodyStrong">{t('invite.banner', { business: job.business.name })}</Text>
          <Text variant="label" color={left > 0 ? 'accentText' : 'textSecondary'} tabular>
            {left > 0
              ? t('invite.timeLeft', { time: formatDuration(left, t) })
              : t('invite.expired')}
          </Text>
        </View>
        <Icon name="chevronRight" color="textSecondary" />
      </View>
    </Card>
  );
}

/** The shift that matters today, with its one next step. */
export function TodayShiftCard({ application }: { application: Application }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { colors } = useTheme();
  const { hours } = useDateText();
  const { job, checkedInAt } = application;

  return (
    <Card stripe={colors.success}>
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <RoleTile job={job} size={48} />
          <View className="flex-1">
            <Text variant="caption" color="successText">
              {t(checkedInAt ? 'shift.working' : 'shift.today')}
            </Text>
            <Text variant="h3">{jobRoleById(job.roleId)?.name[locale]}</Text>
            <Text variant="label" color="textSecondary" tabular>
              {hours(job)}
            </Text>
          </View>
          <PriceTag amount={shiftPay(job)} />
        </View>
        <Button
          icon={checkedInAt ? 'timer' : 'checkIn'}
          label={t(checkedInAt ? 'shift.view' : 'shift.open')}
          onPress={() => openShift(application.id)}
        />
      </View>
    </Card>
  );
}
