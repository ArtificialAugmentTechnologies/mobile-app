import { formatRupees, type WorkerSummary } from '@app/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Icon, PressableScale, Text, Toggle, type IconName } from '@/components/ui';
import { useSetAvailable } from '@/hooks/useJobs';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing } from '@/theme/tokens';

const onHero = { color: onGradient };
/** Darkens rather than lightens, so white text on top stays readable. */
const SHADE = 'rgba(15, 18, 34, 0.14)';
const OVERLAP = 36;

function greetingKey(hour: number) {
  if (hour < 12) return 'home.goodMorning';
  return hour < 17 ? 'home.goodAfternoon' : 'home.goodEvening';
}

export function HomeHero({ summary }: { summary?: WorkerSummary }) {
  const { t } = useTranslation();
  const { textGradient } = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useSession((state) => state.user?.profiles.worker);

  return (
    <View>
      <LinearGradient
        colors={textGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          paddingTop: insets.top + spacing[5],
          paddingHorizontal: spacing[5],
          paddingBottom: OVERLAP + spacing[5],
          borderBottomLeftRadius: radii.xl,
          borderBottomRightRadius: radii.xl,
          gap: spacing[5],
          overflow: 'hidden',
        }}
      >
        <Circle size={220} top={-90} right={-60} />
        <Circle size={130} top={90} right={70} />
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text style={onHero}>{t(greetingKey(new Date().getHours()))}</Text>
            <Text variant="h1" numberOfLines={1} style={onHero}>
              {profile?.name}
            </Text>
          </View>
          <PressableScale
            onPress={() => router.navigate('/worker/profile')}
            accessibilityLabel={t('tabs.profile')}
          >
            <Avatar name={profile?.name ?? ''} uri={profile?.photoUri} />
          </PressableScale>
        </View>
        <PressableScale
          onPress={() => router.push('/worker/earnings')}
          accessibilityLabel={t('earnings.title')}
          className="flex-row rounded-lg px-2 py-3"
          style={{ backgroundColor: SHADE }}
        >
          <Stat
            icon="wallet"
            value={summary && formatRupees(summary.earnedLast30Days)}
            label={t('earnings.last30')}
          />
          <Stat icon="job" value={summary && String(summary.shiftsDone)} label={t('home.shifts')} />
          <Stat icon="star" value={summary?.rating.toFixed(1)} label={t('home.rating')} />
        </PressableScale>
      </LinearGradient>
      <View className="px-4" style={{ marginTop: -OVERLAP }}>
        <AvailabilityCard available={summary?.available ?? false} />
      </View>
    </View>
  );
}

const Circle = ({ size, top, right }: { size: number; top: number; right: number }) => (
  <View
    aria-hidden
    style={{
      position: 'absolute',
      top,
      right,
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: SHADE,
      opacity: 0.7,
    }}
  />
);

function Stat({ icon, value, label }: { icon: IconName; value?: string; label: string }) {
  return (
    <View className="flex-1 items-center gap-0.5 px-1">
      <View className="flex-row items-center gap-1.5">
        <Icon name={icon} size={16} tint={onGradient} />
        <Text variant="price" tabular style={onHero}>
          {value ?? '–'}
        </Text>
      </View>
      <Text variant="caption" align="center" style={onHero}>
        {label}
      </Text>
    </View>
  );
}

function AvailabilityCard({ available }: { available: boolean }) {
  const { t } = useTranslation();
  const { shadows } = useTheme();
  const save = useSetAvailable();
  const on = save.isPending ? save.variables : available;

  return (
    <View
      className="flex-row items-center gap-3 rounded-lg border border-border bg-surface p-4"
      style={{ boxShadow: shadows.raised }}
    >
      <View className={`h-3 w-3 rounded-full ${on ? 'bg-success' : 'bg-borderStrong'}`} />
      <View className="flex-1">
        <Text variant="bodyStrong">{t(on ? 'home.available' : 'home.notAvailable')}</Text>
        <Text variant="caption" color="textSecondary">
          {t(on ? 'home.availableBody' : 'home.notAvailableBody')}
        </Text>
      </View>
      <Toggle value={on} onChange={save.mutate} accessibilityLabel={t('home.available')} />
    </View>
  );
}
