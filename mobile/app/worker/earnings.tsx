import { formatRupees, jobRoleById, type Application } from '@app/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { RoleTile } from '@/components/features/jobs/JobCard';
import {
  Card,
  EmptyState,
  ErrorState,
  RatingStars,
  Screen,
  Skeleton,
  StatusPill,
  Text,
} from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useApplications, useWorkerSummary } from '@/hooks/useJobs';
import { useLocale } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing } from '@/theme/tokens';

const onCard = { color: onGradient };

export default function Earnings() {
  const { t } = useTranslation();
  const { textGradient } = useTheme();
  const summary = useWorkerSummary();
  const applications = useApplications();
  const paid = (applications.data ?? [])
    .filter(({ payment }) => payment)
    .sort((a, b) => (b.checkedOutAt ?? '').localeCompare(a.checkedOutAt ?? ''));
  const error = summary.error ?? applications.error;

  return (
    <Screen
      title={t('earnings.title')}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/worker/home'))}
    >
      {error ? (
        <ErrorState
          error={error}
          onRetry={() => void Promise.all([summary.refetch(), applications.refetch()])}
        />
      ) : !summary.data || applications.isPending ? (
        <>
          <Skeleton height={170} radius={radii.xl} />
          <Skeleton height={80} radius={radii.lg} />
          <Skeleton height={80} radius={radii.lg} />
        </>
      ) : (
        <>
          <LinearGradient
            colors={textGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: radii.xl, padding: spacing[5], gap: spacing[4] }}
          >
            <View>
              <Text style={onCard}>{t('earnings.last30')}</Text>
              <Text variant="display" tabular style={onCard}>
                {formatRupees(summary.data.earnedLast30Days)}
              </Text>
            </View>
            <View className="flex-row justify-between gap-3">
              <View className="flex-1">
                <Text variant="caption" style={onCard}>
                  {t('earnings.toCome')}
                </Text>
                <Text variant="price" tabular style={onCard}>
                  {formatRupees(summary.data.pendingPay)}
                </Text>
              </View>
              <View className="flex-1">
                <Text variant="caption" style={onCard}>
                  {t('home.shifts')}
                </Text>
                <Text variant="price" tabular style={onCard}>
                  {String(summary.data.shiftsDone)}
                </Text>
              </View>
            </View>
          </LinearGradient>

          <Card>
            <View className="flex-row items-center justify-between gap-3">
              <Text variant="bodyStrong" style={{ flexShrink: 1 }}>
                {t('earnings.rating')}
              </Text>
              <RatingStars value={summary.data.rating} count={summary.data.ratingCount} />
            </View>
          </Card>

          <View className="gap-3">
            <Text variant="h2">{t('earnings.shifts')}</Text>
            {paid.length === 0 ? (
              <EmptyState
                icon="wallet"
                title={t('earnings.emptyTitle')}
                body={t('earnings.emptyBody')}
              />
            ) : (
              paid.map((application) => <PayRow key={application.id} application={application} />)
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

function PayRow({ application: { id, job, payment, checkedOutAt } }: { application: Application }) {
  const locale = useLocale();
  const { moment } = useDateText();
  if (!payment) return null;
  const role = jobRoleById(job.roleId)?.name[locale] ?? '';
  return (
    <Card
      accessibilityLabel={`${role}, ${formatRupees(payment.amount)}`}
      onPress={() => router.push({ pathname: '/worker/application/[id]', params: { id } })}
    >
      <View className="flex-row items-center gap-3">
        <RoleTile job={job} size={44} />
        <View className="flex-1 gap-0.5">
          <Text variant="bodyStrong">{role}</Text>
          <Text variant="caption" color="textSecondary">
            {checkedOutAt ? moment(checkedOutAt) : job.business.name}
          </Text>
        </View>
        <View className="items-end gap-1">
          <Text variant="price" color="accentText" tabular>
            {formatRupees(payment.amount)}
          </Text>
          <StatusPill status={payment.status} />
        </View>
      </View>
    </Card>
  );
}
