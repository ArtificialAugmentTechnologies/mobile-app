import { formatRupees, jobRoleById, shiftHours, shiftPay, type Application } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { RoleTile } from '@/components/features/jobs/JobCard';
import { SuccessAnimation } from '@/components/features/SuccessAnimation';
import {
  Badge,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  InfoRow,
  PriceTag,
  Screen,
  showToast,
  Skeleton,
  Text,
} from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';
import { useDateText } from '@/hooks/useDateText';
import { useApplication, useCheckIn, useCheckOut } from '@/hooks/useJobs';
import { useNow } from '@/hooks/useNow';
import { useLocale } from '@/i18n';
import { formatClock, formatDuration } from '@/services/format';
import { useTheme } from '@/theme/ThemeProvider';

const back = () => (router.canGoBack() ? router.back() : router.replace('/worker/home'));

export default function ShiftDay() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { application, isPending } = useApplication(id);

  if (application?.status === 'completed') return <Finished application={application} />;
  if (application?.status === 'confirmed') return <Shift application={application} />;
  return (
    <Screen title={t('shift.title')} onBack={back}>
      {isPending ? <Skeleton height={320} /> : <EmptyState title={t('apiErrors.not_found')} />}
    </Screen>
  );
}

function Shift({ application }: { application: Application }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { hours } = useDateText();
  const { job, checkedInAt } = application;
  const checkIn = useCheckIn(application.id);
  const checkOut = useCheckOut(application.id);
  const [confirming, setConfirming] = useState(false);

  return (
    <Screen
      title={t('shift.title')}
      onBack={back}
      footer={
        checkedInAt ? (
          <Button
            variant="danger"
            label={t('shift.checkOut')}
            onPress={() => setConfirming(true)}
          />
        ) : (
          <>
            {USE_MOCK_API && (
              <Text variant="caption" color="textSecondary" align="center">
                {t('shift.testLocation')}
              </Text>
            )}
            <Button
              hero
              icon="checkIn"
              label={t('shift.checkIn')}
              loading={checkIn.isPending}
              onPress={() =>
                checkIn.mutate(undefined, {
                  onSuccess: () => showToast(t('shift.checkedIn'), 'success'),
                })
              }
            />
          </>
        )
      }
    >
      <View className="items-center">
        <ShiftClock application={application} />
      </View>

      <Card>
        <View className="gap-4">
          <View className="flex-row items-center gap-3">
            <RoleTile job={job} size={48} />
            <View className="flex-1">
              <Text variant="h3">{jobRoleById(job.roleId)?.name[locale]}</Text>
              <Text variant="label" color="textSecondary">
                {job.business.name}
              </Text>
            </View>
            <PriceTag amount={shiftPay(job)} />
          </View>
          <InfoRow icon="clock" label={t('shift.hours')}>
            {hours(job)}
          </InfoRow>
          <InfoRow icon="pin" label={t('shift.venue')}>
            {job.address}
          </InfoRow>
          <InfoRow icon="dress" label={t('jobs.dress')}>
            {t(`dress.${job.dressCode}`)}
          </InfoRow>
        </View>
      </Card>

      <BottomSheet
        open={confirming}
        onClose={() => setConfirming(false)}
        title={t('shift.checkOutTitle')}
      >
        <Text color="textSecondary">{t('shift.checkOutBody')}</Text>
        <Button
          variant="danger"
          label={t('shift.checkOut')}
          loading={checkOut.isPending}
          onPress={() => checkOut.mutate(undefined)}
        />
        <Button
          variant="ghost"
          label={t('shift.keepWorking')}
          onPress={() => setConfirming(false)}
        />
      </BottomSheet>
    </Screen>
  );
}

const SIZE = 232;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

/** Counts down to the start, then fills the ring as the shift goes on. */
function ShiftClock({ application: { job, checkedInAt } }: { application: Application }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const now = useNow();
  const worked = checkedInAt ? now - Date.parse(checkedInAt) : 0;
  const progress = Math.min(1, worked / (shiftHours(job) * 3_600_000));

  return (
    <View style={{ width: SIZE, height: SIZE }} className="items-center justify-center">
      <Svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={colors.surfaceAlt}
          strokeWidth={STROKE}
          fill="none"
        />
        {checkedInAt && (
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={colors.success}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            // Never quite empty, so the ring visibly starts the moment they check in.
            strokeDashoffset={LENGTH * (1 - Math.max(0.01, progress))}
            fill="none"
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        )}
      </Svg>
      <View className="items-center gap-2">
        <View>
          <Badge
            dot
            tone={checkedInAt ? 'success' : 'neutral'}
            label={t(checkedInAt ? 'shift.working' : 'shift.notStarted')}
          />
        </View>
        <Text variant="display" tabular accessibilityRole="timer">
          {formatClock(worked)}
        </Text>
        <Text variant="label" color="textSecondary">
          {t('shift.ofHours', { hours: shiftHours(job) })}
        </Text>
      </View>
    </View>
  );
}

function Finished({ application }: { application: Application }) {
  const { t } = useTranslation();
  const { checkedInAt, checkedOutAt, payment, job } = application;
  const worked =
    checkedInAt && checkedOutAt ? Date.parse(checkedOutAt) - Date.parse(checkedInAt) : 0;

  return (
    <Screen
      title={t('shift.doneTitle')}
      subtitle={t('shift.doneBody', { business: job.business.name })}
      onBack={back}
      footer={
        <Button
          hero
          label={t('earnings.title')}
          onPress={() => router.replace('/worker/earnings')}
        />
      }
    >
      <View className="items-center gap-2">
        <SuccessAnimation />
        <Text variant="display" color="accentText" tabular>
          {formatRupees(payment?.amount ?? 0)}
        </Text>
        <Text color="textSecondary">{t('shift.worked', { time: formatDuration(worked, t) })}</Text>
      </View>
    </Screen>
  );
}
