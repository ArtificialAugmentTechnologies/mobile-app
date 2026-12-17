import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { FloatingTabBar } from '@/components/features/TabBar';
import type { IconName } from '@/components/ui';
import { useApplications } from '@/hooks/useJobs';
import { useTheme } from '@/theme/ThemeProvider';

const icons: Record<string, IconName> = {
  home: 'home',
  search: 'search',
  jobs: 'job',
  chat: 'chat',
  profile: 'person',
};

export default function WorkerTabs() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: applications = [] } = useApplications();
  const invites = applications.filter(({ status }) => status === 'invited').length;

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} icons={icons} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="home" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="search" options={{ title: t('tabs.search') }} />
      <Tabs.Screen
        name="jobs"
        options={{ title: t('tabs.jobs'), tabBarBadge: invites || undefined }}
      />
      <Tabs.Screen name="chat" options={{ title: t('tabs.chat') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile') }} />
    </Tabs>
  );
}
