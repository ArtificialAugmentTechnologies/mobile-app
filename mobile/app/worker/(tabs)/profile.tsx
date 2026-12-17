import { LOCALE_NAMES, LOCALES } from '@app/shared';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MenuRow } from '@/components/features/MenuRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import {
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Chip,
  RatingStars,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { useWorkerSummary } from '@/hooks/useJobs';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';
import { useSettings } from '@/store/settings';
import { spacing } from '@/theme/tokens';

export default function WorkerProfile() {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const { user, signOut } = useSession();
  const { themeMode, setThemeMode, setLanguage } = useSettings();
  const { data: summary } = useWorkerSummary();
  const [sheet, setSheet] = useState<'language' | 'theme' | null>(null);
  const profile = user?.profiles.worker;
  if (!profile) return null;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingTop: insets.top + spacing[6],
        paddingHorizontal: spacing[4],
        paddingBottom: bottom,
        gap: spacing[6],
      }}
    >
      <View className="items-center gap-2">
        <Avatar name={profile.name} uri={profile.photoUri} size="lg" online={summary?.available} />
        <Text variant="h1" align="center">
          {profile.name}
        </Text>
        <Text color="textSecondary" align="center">
          {profile.occupation}
        </Text>
        {summary && <RatingStars value={summary.rating} count={summary.ratingCount} />}
        <View className="items-center">
          <Badge
            tone={profile.idPhotoUri ? 'warning' : 'neutral'}
            icon="idCard"
            label={t(profile.idPhotoUri ? 'profile.idChecking' : 'profile.idMissing')}
          />
        </View>
        <View className="flex-row flex-wrap justify-center gap-2 pt-1">
          {profile.skills.map((skill) => (
            <Badge key={skill} tone="primary" label={t(`skills.${skill}`)} />
          ))}
        </View>
      </View>

      <Group>
        <MenuRow
          icon="person"
          label={t('home.editProfile')}
          onPress={() => router.push({ pathname: '/profile/[role]', params: { role: 'worker' } })}
        />
        <MenuRow
          icon="wallet"
          label={t('earnings.title')}
          onPress={() => router.push('/worker/earnings')}
        />
        <MenuRow
          icon="bookmark"
          label={t('saved.title')}
          onPress={() => router.push('/worker/saved')}
        />
      </Group>
      <Group>
        <MenuRow
          icon="languages"
          label={t('profile.language')}
          value={LOCALE_NAMES[locale]}
          onPress={() => setSheet('language')}
        />
        <MenuRow
          icon="palette"
          label={t('theme.title')}
          value={t(`theme.${themeMode}`)}
          onPress={() => setSheet('theme')}
        />
        <MenuRow icon="swap" label={t('home.switchRole')} onPress={() => router.push('/role')} />
      </Group>
      <Button
        variant="ghost"
        icon="logout"
        label={t('home.logout')}
        onPress={() => void signOut().then(() => router.replace('/'))}
      />

      <BottomSheet
        open={sheet === 'language'}
        onClose={() => setSheet(null)}
        title={t('profile.language')}
      >
        <View className="flex-row flex-wrap gap-2">
          {LOCALES.map((code) => (
            <Chip
              key={code}
              label={LOCALE_NAMES[code]}
              selected={code === locale}
              onPress={() => setLanguage(code)}
            />
          ))}
        </View>
      </BottomSheet>
      <BottomSheet open={sheet === 'theme'} onClose={() => setSheet(null)} title={t('theme.title')}>
        <SegmentedControl
          accessibilityLabel={t('theme.title')}
          value={themeMode}
          onChange={setThemeMode}
          options={(['system', 'light', 'dark'] as const).map((value) => ({
            value,
            label: t(`theme.${value}`),
          }))}
        />
      </BottomSheet>
    </ScrollView>
  );
}

const Group = ({ children }: { children: ReactNode }) => (
  <View className="overflow-hidden rounded-lg border border-border bg-surface py-1">
    {children}
  </View>
);
