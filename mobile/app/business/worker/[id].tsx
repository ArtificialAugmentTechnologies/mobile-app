import {
  dayKey,
  formatRupees,
  hasSkillFor,
  jobRoleById,
  localityById,
  SPOKEN_LANGUAGE_NAMES,
} from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { FavouriteButton } from '@/components/features/business/FavouriteButton';
import { RoleTile } from '@/components/features/jobs/JobCard';
import {
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  DistanceTag,
  EmptyState,
  InfoRow,
  RatingStars,
  Screen,
  showToast,
  Skeleton,
  StatusPill,
  Text,
  VerifiedBadge,
} from '@/components/ui';
import { useAds, useInviteWorker, useTalent } from '@/hooks/useBusiness';
import { useDateText } from '@/hooks/useDateText';
import { useLocale } from '@/i18n';

const ANYONE = { query: '', skill: null, availableOnly: false, favouritesOnly: false };

export default function WorkerProfile() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { day, hours } = useDateText();
  const { id, jobId } = useLocalSearchParams<{ id: string; jobId?: string }>();
  const { data: workers, isPending } = useTalent(ANYONE);
  const { data: ads = [] } = useAds();
  const invite = useInviteWorker(id);
  const [choosing, setChoosing] = useState(false);

  const worker = workers?.find((item) => item.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/business/talent'));
  if (!worker) {
    return (
      <Screen title={t('workers.title')} onBack={back}>
        {isPending ? <Skeleton height={260} /> : <EmptyState title={t('apiErrors.not_found')} />}
      </Screen>
    );
  }

  const open = ads.filter(({ job }) => job.date >= dayKey(new Date()) && job.filled < job.openings);
  const statusIn = (adId: string) =>
    ads
      .find(({ job }) => job.id === adId)
      ?.candidates.find((candidate) => candidate.worker.id === id)?.status;
  const canInvite = (adId: string) => {
    const status = statusIn(adId);
    return !status || ['applied', 'shortlisted', 'rejected'].includes(status);
  };
  const send = (adId: string) =>
    invite.mutate(adId, {
      onSuccess: () => {
        setChoosing(false);
        showToast(t('decide.done.invite'), 'success');
      },
    });

  const statusHere = jobId ? statusIn(jobId) : undefined;
  const direct = jobId !== undefined && open.some(({ job }) => job.id === jobId);

  return (
    <Screen
      title={t('workers.title')}
      onBack={back}
      footer={
        jobId && statusHere && !canInvite(jobId) ? (
          <StatusPill status={statusHere} />
        ) : (
          <Button
            hero
            icon="invite"
            label={t(direct ? 'workers.inviteHere' : 'workers.inviteToJob')}
            loading={invite.isPending}
            onPress={() => (direct ? send(jobId) : setChoosing(true))}
          />
        )
      }
    >
      <View className="items-center gap-2">
        <Avatar name={worker.name} size="lg" online={worker.available} />
        <Text variant="h1" align="center">
          {worker.name}
        </Text>
        <Text color="textSecondary" align="center">
          {worker.occupation}
        </Text>
        <RatingStars value={worker.rating} count={worker.ratingCount} />
        {worker.verified && (
          <View>
            <VerifiedBadge />
          </View>
        )}
        <View className="absolute right-0 top-0">
          <FavouriteButton worker={worker} />
        </View>
      </View>

      <View className="flex-row gap-3">
        <Fact value={String(worker.jobsDone)} label={t('compare.jobs')} />
        <Fact value={formatRupees(worker.expectedPay)} label={t('compare.pay')} />
      </View>

      <Card>
        <View className="gap-4">
          <InfoRow icon="pin" label={t('fields.locality')}>
            <View className="flex-row flex-wrap items-center gap-2">
              <Text variant="bodyStrong">{localityById(worker.localityId)?.name[locale]}</Text>
              <DistanceTag metres={worker.distanceM} />
            </View>
          </InfoRow>
          <InfoRow icon="calendar" label={t('workers.freeOn')}>
            {worker.availability.map((item) => t(`availability.${item}`)).join(', ')}
          </InfoRow>
          <InfoRow icon="languages" label={t('compare.languages')}>
            {worker.languages.map((code) => SPOKEN_LANGUAGE_NAMES[code]).join(', ')}
          </InfoRow>
        </View>
      </Card>

      <View className="gap-2">
        <Text variant="h3">{t('compare.skills')}</Text>
        <View className="flex-row flex-wrap gap-2">
          {worker.skills.map((skill) => (
            <Badge key={skill} tone="primary" label={t(`skills.${skill}`)} />
          ))}
        </View>
      </View>

      <BottomSheet
        open={choosing}
        onClose={() => setChoosing(false)}
        title={t('workers.chooseJob')}
      >
        {open.length === 0 ? (
          <EmptyState
            icon="job"
            title={t('ads.emptyTitle')}
            actionLabel={t('ads.post')}
            onAction={() => router.push('/business/post')}
          />
        ) : (
          open.map(({ job }) => {
            const status = statusIn(job.id);
            const name = jobRoleById(job.roleId)?.name[locale];
            const row = (
              <View className="gap-2">
                <View className="flex-row items-center gap-3">
                  <RoleTile job={job} size={44} />
                  <View className="flex-1 gap-0.5">
                    <Text variant="bodyStrong">{name}</Text>
                    <Text variant="caption" color="textSecondary" tabular>
                      {`${day(job.date)} · ${hours(job)}`}
                    </Text>
                  </View>
                </View>
                {status ? (
                  <StatusPill status={status} />
                ) : (
                  hasSkillFor(worker, job.roleId) && (
                    <Badge tone="success" icon="check" label={t('workers.goodFit')} />
                  )
                )}
              </View>
            );
            return canInvite(job.id) ? (
              <Card
                key={job.id}
                accessibilityLabel={`${name}, ${day(job.date)}`}
                onPress={() => {
                  if (!invite.isPending) send(job.id);
                }}
              >
                {row}
              </Card>
            ) : (
              <Card key={job.id}>{row}</Card>
            );
          })
        )}
      </BottomSheet>
    </Screen>
  );
}

const Fact = ({ value, label }: { value: string; label: string }) => (
  <View className="flex-1 items-center gap-1 rounded-lg border border-border bg-surface px-2 py-4">
    <Text variant="price" tabular>
      {value}
    </Text>
    <Text variant="caption" color="textSecondary" align="center">
      {label}
    </Text>
  </View>
);
