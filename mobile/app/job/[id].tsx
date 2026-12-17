import {
  formatRupees,
  jobRoleById,
  localityById,
  shiftHours,
  shiftPay,
  SKILLS,
  type JobListing,
} from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Share, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApplySheet } from '@/components/features/jobs/ApplySheet';
import { BookmarkButton } from '@/components/features/jobs/BookmarkButton';
import { JobArt } from '@/components/features/jobs/JobArt';
import { useDistanceText } from '@/components/features/jobs/JobCard';
import { JobTags } from '@/components/features/jobs/JobTags';
import { SlotsLeft } from '@/components/features/jobs/SlotsLeft';
import {
  Avatar,
  Button,
  Card,
  ErrorState,
  Icon,
  IconButton,
  InfoRow,
  PriceTag,
  RatingStars,
  Skeleton,
  StatusPill,
  Text,
  VerifiedBadge,
  type IconName,
} from '@/components/ui';
import { APP_SCHEME } from '@/config/app';
import { useDateText } from '@/hooks/useDateText';
import { useJob } from '@/hooks/useJobs';
import { useLocale } from '@/i18n';
import { goHome } from '@/services/navigation';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';

const ART_HEIGHT = 260;
const goBack = () => (router.canGoBack() ? router.back() : goHome());

export default function JobDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { data: job, isPending, error, refetch } = useJob(id);

  if (job) return <Detail job={job} />;
  return (
    <View
      className="flex-1 gap-5 bg-background px-5"
      style={{ paddingTop: insets.top + spacing[3] }}
    >
      <IconButton icon="back" label={t('common.back')} onPress={goBack} />
      {isPending ? (
        <>
          <Skeleton height={180} radius={radii.xl} />
          <Skeleton width="60%" height={28} />
          <Skeleton width="40%" />
          <Skeleton height={90} radius={radii.lg} />
          <Skeleton height={90} radius={radii.lg} />
        </>
      ) : (
        <ErrorState error={error} onRetry={() => void refetch()} />
      )}
    </View>
  );
}

function Detail({ job }: { job: JobListing }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const { day, hours } = useDateText();
  const distance = useDistanceText();
  const { colors, scheme } = useTheme();
  const [pastArt, setPastArt] = useState(false);
  const [applying, setApplying] = useState(false);

  const scroll = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scroll.set(event.contentOffset.y);
  });
  // The picture drifts at half speed, and stretches when pulled down.
  const parallax = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scroll.get(),
          [-ART_HEIGHT, 0, ART_HEIGHT],
          [-ART_HEIGHT / 2, 0, ART_HEIGHT / 2],
        ),
      },
      { scale: interpolate(scroll.get(), [-ART_HEIGHT, 0], [1.6, 1], 'clamp') },
    ],
  }));

  // The buttons get a solid bar behind them once the picture has scrolled away.
  const bar = useAnimatedStyle(() => ({
    opacity: interpolate(scroll.get(), [ART_HEIGHT - 130, ART_HEIGHT - 80], [0, 1], 'clamp'),
  }));

  const role = jobRoleById(job.roleId);
  const title = role?.name[locale] ?? '';
  const area = localityById(job.localityId)?.name[locale] ?? '';
  const full = job.filled >= job.openings;
  const length = t('jobs.hours', { hours: shiftHours(job) });

  const share = () =>
    Share.share({
      message: t('jobs.shareText', {
        role: title,
        business: job.business.name,
        when: `${day(job.date)}, ${hours(job)}`,
        pay: formatRupees(shiftPay(job)),
        link: `${APP_SCHEME}://job/${job.id}`,
      }),
      // Closing the share panel, or a browser without one, is not a failure worth a message.
    }).catch(() => undefined);

  const openMap = () =>
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${job.address}, Salem, Tamil Nadu`)}`,
    ).catch(() => undefined);

  return (
    <View className="flex-1 bg-background">
      <StatusBar style={pastArt && scheme === 'dark' ? 'light' : 'dark'} />
      <Animated.ScrollView
        onScroll={onScroll}
        onMomentumScrollEnd={({ nativeEvent }) =>
          setPastArt(nativeEvent.contentOffset.y > ART_HEIGHT - 100)
        }
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={parallax}>
          <JobArt
            verticalId={job.verticalId}
            roleId={job.roleId}
            height={ART_HEIGHT}
            iconSize={120}
          />
        </Animated.View>

        <View
          className="gap-6 bg-background px-5 pt-6"
          style={{
            marginTop: -radii.xl,
            borderTopLeftRadius: radii.xl,
            borderTopRightRadius: radii.xl,
            paddingBottom: spacing[8],
          }}
        >
          <View className="gap-3">
            {job.application && <StatusPill status={job.application.status} />}
            <Text variant="display">{title}</Text>
            <JobTags tags={job.tags} />
          </View>

          <View className="flex-row gap-3">
            <Tile icon="calendar" value={day(job.date)} label={t('jobs.date')} />
            <Tile icon="timer" value={length} label={t('jobs.length')} />
            <Tile icon="pin" value={distance(job.distanceM)} label={t('jobs.away')} />
          </View>

          <Card>
            <View className="gap-3">
              <View className="flex-row items-center gap-3">
                <Avatar name={job.business.name} />
                <View className="flex-1 gap-0.5">
                  <View className="flex-row items-center gap-1">
                    <Text variant="bodyStrong" style={{ flexShrink: 1 }}>
                      {job.business.name}
                    </Text>
                    {job.business.verified && <VerifiedBadge compact />}
                  </View>
                  <RatingStars value={job.business.rating} count={job.business.ratingCount} />
                </View>
              </View>
              <Text variant="label" color="textSecondary">
                {t('jobs.businessJobs', { number: job.business.jobsPosted })}
              </Text>
            </View>
          </Card>

          <Section title={t('jobs.payTitle')}>
            <Card>
              <View className="gap-3">
                <PayRow
                  label={t(job.payUnit === 'perHour' ? 'jobs.payPerHour' : 'jobs.payPerShift')}
                  value={formatRupees(job.pay)}
                />
                <PayRow label={t('jobs.length')} value={length} />
                <View className="flex-row items-center justify-between border-t border-border pt-3">
                  <Text variant="bodyStrong">{t('jobs.youEarn')}</Text>
                  <PriceTag amount={shiftPay(job)} size="lg" />
                </View>
              </View>
            </Card>
          </Section>

          <Section title={t('jobs.whereWhen')}>
            <InfoRow icon="clock" label={day(job.date)}>
              {hours(job)}
            </InfoRow>
            <InfoRow icon="pin" label={area}>
              {job.address}
            </InfoRow>
            <Button
              variant="secondary"
              icon="directions"
              label={t('jobs.openMap')}
              onPress={() => void openMap()}
            />
          </Section>

          <Section title={t('jobs.about')}>
            <Text>{job.description}</Text>
          </Section>

          <Section title={t('jobs.ready')}>
            <InfoRow icon="dress" label={t('jobs.dress')}>
              {t(`dress.${job.dressCode}`)}
            </InfoRow>
            <InfoRow icon="bag" label={t('jobs.bring')}>
              {job.bring.map((item) => t(`bring.${item}`)).join(', ')}
            </InfoRow>
            {role && SKILLS.includes(role.skill) && (
              <InfoRow icon="sparkles" label={t('jobs.skill')}>
                {t(`skills.${role.skill}`)}
              </InfoRow>
            )}
            <InfoRow icon="idCard" label={t('jobs.requirement')}>
              {t('jobs.adultsOnly')}
            </InfoRow>
          </Section>

          <SlotsLeft job={job} />
        </View>
      </Animated.ScrollView>

      <View
        className="absolute inset-x-0 top-0 flex-row items-center justify-between gap-3 px-4 pb-3"
        style={{ paddingTop: insets.top + spacing[3] }}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: colors.surface,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            },
            bar,
          ]}
        />
        <IconButton onArt icon="back" label={t('common.back')} onPress={goBack} />
        <Animated.View style={[{ flex: 1 }, bar]}>
          <Text variant="h3" numberOfLines={1} accessibilityRole="none" aria-hidden>
            {title}
          </Text>
        </Animated.View>
        <View className="flex-row gap-2">
          <IconButton onArt icon="share" label={t('jobs.share')} onPress={() => void share()} />
          <BookmarkButton job={job} />
        </View>
      </View>

      <View
        className="flex-row items-center gap-4 border-t border-border bg-surface px-5 pt-3"
        style={{ paddingBottom: insets.bottom + spacing[3] }}
      >
        <View>
          <PriceTag amount={shiftPay(job)} size="lg" />
          <Text variant="caption" color="textSecondary">
            {t('jobs.forShift')}
          </Text>
        </View>
        <View className="flex-1">
          {job.application ? (
            <Button
              variant="secondary"
              label={t('jobs.viewApplication')}
              onPress={() =>
                router.push({
                  pathname: '/worker/application/[id]',
                  params: { id: job.application?.id ?? '' },
                })
              }
            />
          ) : (
            <Button
              hero
              disabled={full}
              label={t(full ? 'jobs.full' : 'jobs.apply')}
              onPress={() => setApplying(true)}
            />
          )}
        </View>
      </View>

      <ApplySheet jobId={job.id} open={applying} onClose={() => setApplying(false)} />
    </View>
  );
}

function Tile({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  return (
    <View className="flex-1 items-center gap-1 rounded-lg border border-border bg-surface px-2 py-4">
      <Icon name={icon} size={22} color="primaryText" />
      <Text variant="bodyStrong" align="center" tabular>
        {value}
      </Text>
      <Text variant="caption" color="textSecondary" align="center">
        {label}
      </Text>
    </View>
  );
}

const PayRow = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-row items-center justify-between gap-3">
    <Text color="textSecondary">{label}</Text>
    <Text variant="bodyStrong" tabular>
      {value}
    </Text>
  </View>
);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View className="gap-3">
    <Text variant="h2">{title}</Text>
    {children}
  </View>
);
