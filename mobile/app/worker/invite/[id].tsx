import { jobRoleById, localityById, shiftPay, type Application } from '@app/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MotiView } from 'moti';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { JobArt } from '@/components/features/jobs/JobArt';
import { openJob, useDistanceText } from '@/components/features/jobs/JobCard';
import { JobTags } from '@/components/features/jobs/JobTags';
import {
  Button,
  EmptyState,
  Icon,
  InfoRow,
  PriceTag,
  RatingStars,
  Screen,
  showToast,
  Skeleton,
  Text,
  VerifiedBadge,
} from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useApplication, useRespondToInvite } from '@/hooks/useJobs';
import { useNow } from '@/hooks/useNow';
import { useLocale } from '@/i18n';
import { formatClock } from '@/services/format';
import { transition } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing } from '@/theme/tokens';

const back = () => (router.canGoBack() ? router.back() : router.replace('/worker/home'));

export default function InviteScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { application, isPending } = useApplication(id);

  if (application?.status === 'invited') return <Invite application={application} />;
  return (
    <Screen title={t('invite.title')} onBack={back}>
      {isPending ? (
        <Skeleton height={320} radius={radii.xl} />
      ) : (
        <EmptyState icon="invite" title={t('invite.answered')} />
      )}
    </Screen>
  );
}

function Invite({ application }: { application: Application }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { textGradient, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { day, hours } = useDateText();
  const distance = useDistanceText();
  const respond = useRespondToInvite(application.id);
  const now = useNow();
  const { job, respondBy } = application;
  const left = respondBy ? Date.parse(respondBy) - now : 0;
  const expired = left <= 0;

  const answer = (accept: boolean) =>
    respond.mutate(accept, {
      onSuccess: () => {
        showToast(t(accept ? 'invite.accepted' : 'invite.declined'), accept ? 'success' : 'info');
        back();
      },
    });

  return (
    <LinearGradient
      colors={textGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          gap: spacing[5],
          paddingHorizontal: spacing[5],
          paddingTop: insets.top + spacing[6],
          paddingBottom: spacing[5],
        }}
      >
        <View className="items-center gap-2">
          <MotiView
            from={{ scale: 1 }}
            animate={{ scale: reducedMotion ? 1 : 1.12 }}
            transition={transition({ type: 'timing', duration: 900, loop: !reducedMotion })}
          >
            <Icon name="invite" size={44} tint={onGradient} />
          </MotiView>
          <Text variant="h1" align="center" style={{ color: onGradient }}>
            {t('invite.heading')}
          </Text>
          <Text align="center" style={{ color: onGradient }}>
            {expired ? t('invite.expired') : t('invite.answerIn')}
          </Text>
          {!expired && (
            <Text variant="display" tabular accessibilityRole="timer" style={{ color: onGradient }}>
              {formatClock(left)}
            </Text>
          )}
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 40 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={transition({ type: 'timing', duration: 380 })}
          style={{ borderRadius: radii.xl, boxShadow: shadows.raised }}
        >
          <View className="overflow-hidden rounded-xl bg-surface">
            <JobArt verticalId={job.verticalId} roleId={job.roleId} height={110} iconSize={56} />
            <View className="gap-4 p-5">
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1 gap-1">
                  <Text variant="h2">{jobRoleById(job.roleId)?.name[locale]}</Text>
                  <View className="flex-row items-center gap-1">
                    <Text variant="label" color="textSecondary" style={{ flexShrink: 1 }}>
                      {job.business.name}
                    </Text>
                    {job.business.verified && <VerifiedBadge compact />}
                  </View>
                  <RatingStars value={job.business.rating} count={job.business.ratingCount} />
                </View>
                <PriceTag amount={shiftPay(job)} size="lg" />
              </View>
              <InfoRow icon="calendar" label={day(job.date)}>
                {hours(job)}
              </InfoRow>
              <InfoRow icon="pin" label={distance(job.distanceM)}>
                {localityById(job.localityId)?.name[locale] ?? ''}
              </InfoRow>
              <JobTags tags={job.tags} />
              <Button variant="ghost" label={t('invite.details')} onPress={() => openJob(job.id)} />
            </View>
          </View>
        </MotiView>
      </ScrollView>
      <View
        className="flex-row gap-3 bg-surface px-5 pt-4"
        style={{
          paddingBottom: insets.bottom + spacing[4],
          borderTopLeftRadius: radii.xl,
          borderTopRightRadius: radii.xl,
        }}
      >
        <View className="flex-1">
          <Button
            variant="secondary"
            label={t(expired ? 'common.close' : 'invite.decline')}
            onPress={expired ? back : () => answer(false)}
            loading={respond.isPending && !respond.variables}
            disabled={respond.isPending && respond.variables}
          />
        </View>
        {!expired && (
          <View className="flex-[2]">
            <Button
              hero
              icon="check"
              label={t('invite.accept')}
              onPress={() => answer(true)}
              loading={respond.isPending && respond.variables}
              disabled={respond.isPending && !respond.variables}
            />
          </View>
        )}
      </View>
    </LinearGradient>
  );
}
