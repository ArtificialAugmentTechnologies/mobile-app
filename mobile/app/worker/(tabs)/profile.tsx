import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountMenu, MenuGroup } from '@/components/features/AccountMenu';
import { MenuRow } from '@/components/features/MenuRow';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Avatar, Badge, RatingStars, Text } from '@/components/ui';
import { useWorkerSummary } from '@/hooks/useJobs';
import { useSession } from '@/store/session';
import { spacing } from '@/theme/tokens';

export default function WorkerProfile() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const user = useSession((state) => state.user);
  const { data: summary } = useWorkerSummary();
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

      <MenuGroup>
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
      </MenuGroup>
      <AccountMenu />
    </ScrollView>
  );
}
