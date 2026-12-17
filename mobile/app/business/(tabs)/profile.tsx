import { localityById } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountMenu, MenuGroup } from '@/components/features/AccountMenu';
import { MenuRow } from '@/components/features/MenuRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Avatar, Badge, Text } from '@/components/ui';
import { useOverview } from '@/hooks/useBusiness';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';
import { spacing } from '@/theme/tokens';

export default function BusinessProfile() {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const profile = useSession((state) => state.user?.profiles.business);
  const { data: overview } = useOverview();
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
        <Avatar name={profile.businessName} uri={profile.photoUri} size="lg" />
        <Text variant="h1" align="center">
          {profile.businessName}
        </Text>
        <Text color="textSecondary" align="center">
          {`${profile.address}, ${localityById(profile.localityId)?.name[locale] ?? ''}`}
        </Text>
        <View>
          <Badge tone="warning" icon="clock" label={t('profile.businessChecking')} />
        </View>
      </View>
      <MenuGroup>
        <MenuRow
          icon="shop"
          label={t('home.editProfile')}
          onPress={() => router.push({ pathname: '/profile/[role]', params: { role: 'business' } })}
        />
        <MenuRow
          icon="people"
          label={t('dashboard.findWorkers')}
          onPress={() => router.push('/business/talent')}
        />
        <MenuRow
          icon="sparkles"
          label={t('plans.title')}
          value={overview && t(`plans.names.${overview.planId}`)}
          onPress={() => router.push('/business/plans')}
        />
      </MenuGroup>
      <AccountMenu />
    </ScrollView>
  );
}
