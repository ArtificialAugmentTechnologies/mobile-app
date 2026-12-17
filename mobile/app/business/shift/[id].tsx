import type { AttendanceMark, Candidate } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { unpaid } from '@/components/features/business/DashboardParts';
import { FavouriteButton } from '@/components/features/business/FavouriteButton';
import { StarSheet } from '@/components/features/StarSheet';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  ProgressBar,
  RatingStars,
  Screen,
  showToast,
  Skeleton,
  Text,
} from '@/components/ui';
import { useAd, useMark, useRateWorker } from '@/hooks/useBusiness';
import { useDateText } from '@/hooks/useDateText';
import { useNow } from '@/hooks/useNow';
import { formatDuration } from '@/services/format';

export default function Attendance() {
  const { t } = useTranslation();
  const { day, hours } = useDateText();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ad, isPending, error, refetch } = useAd(id);
  const mark = useMark(id);
  const rate = useRateWorker(id);
  const [rating, setRating] = useState<Candidate | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/business/dashboard'));

  const staff =
    ad?.candidates.filter(({ status }) => status === 'confirmed' || status === 'completed') ?? [];
  const arrived = staff.filter(({ checkedInAt }) => checkedInAt).length;

  const send = (person: Candidate, stars: number) =>
    rate.mutate(
      { id: person.id, stars },
      {
        onSuccess: () => {
          setRating(null);
          showToast(t('rate.thanks'), 'success');
        },
      },
    );

  return (
    <Screen
      title={t('attendance.title')}
      subtitle={ad && `${day(ad.job.date)} · ${hours(ad.job)}`}
      onBack={back}
      footer={
        ad && unpaid(ad).length > 0 ? (
          <Button
            hero
            icon="wallet"
            label={t('pay.review')}
            onPress={() => router.push({ pathname: '/business/pay/[id]', params: { id } })}
          />
        ) : undefined
      }
    >
      {!ad ? (
        isPending ? (
          <>
            <Skeleton height={120} />
            <Skeleton height={120} />
          </>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <EmptyState title={t('apiErrors.not_found')} />
        )
      ) : staff.length === 0 ? (
        <EmptyState
          icon="people"
          title={t('attendance.emptyTitle')}
          body={t('attendance.emptyBody')}
        />
      ) : (
        <>
          <View className="gap-2">
            <Text variant="bodyStrong" tabular>
              {t('attendance.arrived', { number: arrived, total: staff.length })}
            </Text>
            <ProgressBar value={arrived / staff.length} tone="success" />
          </View>
          {staff.map((person) => (
            <StaffCard
              key={person.id}
              person={person}
              busy={mark.isPending && mark.variables.id === person.id}
              onMark={(value) => mark.mutate({ id: person.id, mark: value })}
              onRate={() => setRating(person)}
            />
          ))}
        </>
      )}
      {/* Keyed, so one person's stars are never carried over to the next. */}
      <StarSheet
        key={rating?.id}
        open={rating !== null}
        onClose={() => setRating(null)}
        name={rating?.worker.name ?? ''}
        saving={rate.isPending}
        onRate={(stars) => rating && send(rating, stars)}
      />
    </Screen>
  );
}

interface StaffCardProps {
  person: Candidate;
  busy: boolean;
  onMark: (mark: AttendanceMark) => void;
  onRate: () => void;
}

function StaffCard({ person, busy, onMark, onRate }: StaffCardProps) {
  const { t } = useTranslation();
  const now = useNow(30_000);
  const { worker, checkedInAt, checkedOutAt, noShow, stars, payment } = person;
  const until = checkedOutAt ? Date.parse(checkedOutAt) : now;
  const time = formatDuration(checkedInAt ? until - Date.parse(checkedInAt) : 0, t);

  return (
    <Card>
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <Avatar name={worker.name} />
          <View className="flex-1 gap-1">
            <Text variant="bodyStrong">{worker.name}</Text>
            {noShow ? (
              <Badge tone="error" icon="close" label={t('attendance.noShow')} />
            ) : checkedOutAt ? (
              <Badge tone="success" icon="check" label={t('attendance.finished', { time })} />
            ) : checkedInAt ? (
              <Badge tone="primary" icon="timer" label={t('attendance.working', { time })} />
            ) : (
              <Badge label={t('attendance.notHere')} icon="clock" />
            )}
          </View>
          <FavouriteButton worker={worker} />
        </View>

        {noShow || checkedOutAt ? (
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            {checkedOutAt &&
              (stars ? (
                <RatingStars value={stars} />
              ) : (
                <Button
                  variant="secondary"
                  compact
                  icon="star"
                  label={t('attendance.rate')}
                  onPress={onRate}
                />
              ))}
            {payment?.status !== 'paid' && (
              <Button
                variant="ghost"
                compact
                label={t('attendance.undo')}
                loading={busy}
                onPress={() => onMark('undo')}
              />
            )}
          </View>
        ) : checkedInAt ? (
          <Button
            variant="secondary"
            label={t('shift.checkOut')}
            loading={busy}
            onPress={() => onMark('out')}
          />
        ) : (
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Button
                variant="ghost"
                label={t('attendance.noShow')}
                disabled={busy}
                onPress={() => onMark('noShow')}
              />
            </View>
            <View className="flex-1">
              <Button
                icon="checkIn"
                label={t('attendance.here')}
                loading={busy}
                onPress={() => onMark('in')}
              />
            </View>
          </View>
        )}
      </View>
    </Card>
  );
}
