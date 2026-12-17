import { billFor, formatRupees, type BusinessOverview, type JobAd } from '@app/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Icon,
  PressableScale,
  Ring,
  Text,
  type IconName,
} from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing } from '@/theme/tokens';

const onHero = { color: onGradient };

export function DashboardHero({ overview }: { overview?: BusinessOverview }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { textGradient } = useTheme();
  const profile = useSession((state) => state.user?.profiles.business);
  const { staffConfirmed = 0, staffNeeded = 0 } = overview ?? {};

  return (
    <LinearGradient
      colors={textGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        paddingTop: insets.top + spacing[5],
        paddingHorizontal: spacing[5],
        paddingBottom: spacing[6],
        borderBottomLeftRadius: radii.xl,
        borderBottomRightRadius: radii.xl,
        gap: spacing[5],
      }}
    >
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Text style={onHero}>{t('home.hello', { name: profile?.contactName })}</Text>
          <Text variant="h1" numberOfLines={1} style={onHero}>
            {profile?.businessName}
          </Text>
        </View>
        <Avatar name={profile?.businessName ?? ''} uri={profile?.photoUri} />
      </View>
      <View className="flex-row items-center gap-5">
        <Ring
          size={128}
          stroke={12}
          value={staffNeeded ? staffConfirmed / staffNeeded : 0}
          color={onGradient}
          track="rgba(15, 18, 34, 0.22)"
        >
          <Text variant="h1" tabular accessibilityRole="none" style={onHero}>
            {overview ? `${staffConfirmed}/${staffNeeded}` : '–'}
          </Text>
          <Text variant="caption" align="center" style={[onHero, { maxWidth: 88 }]}>
            {t('dashboard.staffReady')}
          </Text>
        </Ring>
        <View className="flex-1 gap-4">
          <HeroStat
            value={overview && String(overview.applicationsToday)}
            label={t('dashboard.applicationsToday')}
          />
          <HeroStat
            value={overview && formatRupees(overview.spentLast30Days)}
            label={t('dashboard.spent30')}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const HeroStat = ({ value = '–', label }: { value?: string; label: string }) => (
  <View>
    <Text variant="priceLarge" tabular style={onHero}>
      {value}
    </Text>
    <Text variant="caption" style={onHero}>
      {label}
    </Text>
  </View>
);

export function TodayCard({ ad: { job, candidates } }: { ad: JobAd }) {
  const { t } = useTranslation();
  const { hours } = useDateText();
  const { colors } = useTheme();
  const staff = candidates.filter(({ status }) => status === 'confirmed' || status === 'completed');
  const arrived = staff.filter(({ checkedInAt }) => checkedInAt).length;

  return (
    <Card stripe={colors.success}>
      <View className="gap-4">
        <View className="gap-1">
          <Text variant="caption" color="successText">
            {t('dashboard.todaysShift')}
          </Text>
          <Text variant="h3" tabular>
            {hours(job)}
          </Text>
        </View>
        <View className="flex-row flex-wrap items-center justify-between gap-3">
          <View className="flex-row">
            {staff.slice(0, 4).map(({ id, worker }, index) => (
              <View
                key={id}
                style={{ marginLeft: index ? -spacing[2] : 0 }}
                className="rounded-full border-2 border-surface"
              >
                <Avatar size="sm" name={worker.name} />
              </View>
            ))}
          </View>
          <Badge
            tone="success"
            icon="checkIn"
            label={t('attendance.arrived', { number: arrived, total: staff.length })}
          />
        </View>
        <Button
          label={t('attendance.open')}
          onPress={() => router.push({ pathname: '/business/shift/[id]', params: { id: job.id } })}
        />
      </View>
    </Card>
  );
}

export const unpaid = ({ candidates }: JobAd) =>
  candidates.flatMap(({ payment }) => (payment?.status === 'pending' ? [payment.amount] : []));

export function PayCard({ ad }: { ad: JobAd }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { day } = useDateText();
  const due = unpaid(ad);
  const label = t('pay.due', { number: due.length, amount: formatRupees(billFor(due).total) });
  return (
    <Card
      stripe={colors.accent}
      accessibilityLabel={label}
      onPress={() => router.push({ pathname: '/business/pay/[id]', params: { id: ad.job.id } })}
    >
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-accentSoft">
          <Icon name="wallet" size={24} color="accentText" />
        </View>
        <View className="flex-1 gap-0.5">
          <Text variant="bodyStrong" tabular>
            {label}
          </Text>
          <Text variant="caption" color="textSecondary">
            {t('pay.shiftOn', { day: day(ad.job.date) })}
          </Text>
        </View>
        <Icon name="chevronRight" color="textSecondary" />
      </View>
    </Card>
  );
}

interface ShortcutProps {
  icon: IconName;
  label: string;
  onPress: () => void;
}

export const Shortcut = ({ icon, label, onPress }: ShortcutProps) => (
  <PressableScale
    onPress={onPress}
    accessibilityLabel={label}
    containerStyle={{ flex: 1 }}
    className="min-h-[92px] justify-between gap-2 rounded-lg border border-border bg-surface p-4"
  >
    <Icon name={icon} size={24} color="primaryText" />
    <Text variant="bodyStrong">{label}</Text>
  </PressableScale>
);
