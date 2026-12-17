import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { waiting } from '@/components/features/business/AdCard';
import { FloatingTabBar } from '@/components/features/TabBar';
import type { IconName } from '@/components/ui';
import { useAds } from '@/hooks/useBusiness';
import { useTheme } from '@/theme/ThemeProvider';

const icons: Record<string, IconName> = {
  dashboard: 'home',
  applicants: 'people',
  new: 'plus',
  chat: 'chat',
  profile: 'shop',
};

export default function BusinessTabs() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: ads = [] } = useAds();
  const toReview = ads.reduce((sum, ad) => sum + waiting(ad), 0);

  return (
    <Tabs
      tabBar={(props) => (
        <FloatingTabBar
          {...props}
          icons={icons}
          action={{ route: 'new', onPress: () => router.push('/business/post') }}
        />
      )}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="dashboard" options={{ title: t('tabs.home') }} />
      <Tabs.Screen
        name="applicants"
        options={{ title: t('tabs.applicants'), tabBarBadge: toReview || undefined }}
      />
      <Tabs.Screen name="new" options={{ title: t('tabs.post') }} />
      <Tabs.Screen name="chat" options={{ title: t('tabs.chat') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile') }} />
    </Tabs>
  );
}
