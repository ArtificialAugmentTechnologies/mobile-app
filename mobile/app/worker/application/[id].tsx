import { dayKey } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { ApplicationRow } from '@/components/features/jobs/ApplicationRow';
import { openJob } from '@/components/features/jobs/JobCard';
import { StarSheet } from '@/components/features/StarSheet';
import { Timeline } from '@/components/features/jobs/Timeline';
import {
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ErrorState,
  RatingStars,
  Screen,
  showToast,
  Skeleton,
  Text,
} from '@/components/ui';
import { useApplication, useRateBusiness, useWithdraw } from '@/hooks/useJobs';

export default function ApplicationDetail() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { application, isPending, error, refetch } = useApplication(id);
  const withdraw = useWithdraw(id);
  const rate = useRateBusiness(id);
  const [rating, setRating] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/worker/jobs'));

  if (!application) {
    return (
      <Screen title={t('application.title')} onBack={back}>
        {isPending ? (
          <>
            <Skeleton height={140} />
            <Skeleton height={220} />
          </>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <EmptyState title={t('apiErrors.not_found')} />
        )}
      </Screen>
    );
  }

  const { job, status, note, stars } = application;
  const isShiftDay = status === 'confirmed' && job.date === dayKey(new Date());
  const canWithdraw = status === 'applied' || status === 'shortlisted';

  return (
    <Screen
      title={t('application.title')}
      onBack={back}
      footer={
        isShiftDay ? (
          <Button
            hero
            icon="checkIn"
            label={t('shift.open')}
            onPress={() => router.push({ pathname: '/worker/shift/[id]', params: { id } })}
          />
        ) : canWithdraw ? (
          <Button
            variant="ghost"
            label={t('application.withdraw')}
            onPress={() => setConfirming(true)}
          />
        ) : status === 'completed' && stars === null ? (
          <Button icon="star" label={t('rate.business')} onPress={() => setRating(true)} />
        ) : undefined
      }
    >
      <ApplicationRow application={application} onPress={() => openJob(job.id)} />
      <Card>
        <Timeline application={application} />
      </Card>
      {stars !== null && (
        <View className="flex-row items-center justify-between">
          <Text color="textSecondary">{t('rate.yours')}</Text>
          <RatingStars value={stars} />
        </View>
      )}
      {note !== '' && (
        <View className="gap-1">
          <Text variant="label" color="textSecondary">
            {t('application.yourNote')}
          </Text>
          <Text>{note}</Text>
        </View>
      )}

      <BottomSheet
        open={confirming}
        onClose={() => setConfirming(false)}
        title={t('application.withdrawTitle')}
      >
        <Text color="textSecondary">{t('application.withdrawBody')}</Text>
        <Button
          variant="danger"
          label={t('application.withdraw')}
          loading={withdraw.isPending}
          onPress={() =>
            withdraw.mutate(undefined, {
              onSuccess: () => {
                showToast(t('application.withdrawn'), 'success');
                back();
              },
            })
          }
        />
        <Button
          variant="ghost"
          label={t('application.keep')}
          onPress={() => setConfirming(false)}
        />
      </BottomSheet>
      <StarSheet
        open={rating}
        onClose={() => setRating(false)}
        name={job.business.name}
        saving={rate.isPending}
        onRate={(value) =>
          rate.mutate(value, {
            onSuccess: () => {
              setRating(false);
              showToast(t('rate.thanks'), 'success');
            },
          })
        }
      />
    </Screen>
  );
}
