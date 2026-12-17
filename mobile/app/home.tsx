import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Avatar, Button, Card, EmptyState, Screen, Text } from '@/components/ui';
import { useSession } from '@/store/session';

/** Holds the place of each role's own tabs, which arrive in Phases 3 to 5. */
export default function Home() {
  const { t } = useTranslation();
  const { user, activeRole, signOut } = useSession();
  if (!user || !activeRole) return null;

  const { worker, business, customer, partner } = user.profiles;
  const name = {
    worker: worker?.name,
    business: business?.businessName,
    customer: customer?.name,
    partner: partner?.shopName,
  }[activeRole];
  const photo = user.profiles[activeRole]?.photoUri;

  return (
    <Screen title={t('home.hello', { name })}>
      <Card
        onPress={() => router.push({ pathname: '/profile/[role]', params: { role: activeRole } })}
        accessibilityLabel={t('home.editProfile')}
      >
        <View className="flex-row items-center gap-4">
          <Avatar name={name ?? ''} uri={photo} />
          <View className="flex-1 gap-0.5">
            <Text variant="bodyStrong">{t(`roles.${activeRole}.title`)}</Text>
            <Text variant="label" color="primaryText">
              {t('home.editProfile')}
            </Text>
          </View>
        </View>
      </Card>
      <EmptyState icon="clock" title={t('home.soonTitle')} body={t('home.soonBody')} />
      <View className="mt-auto gap-2">
        <Button label={t('home.switchRole')} onPress={() => router.push('/role')} />
        <Button
          variant="secondary"
          label={t('gallery.title')}
          onPress={() => router.push('/gallery')}
        />
        <Button
          variant="ghost"
          icon="logout"
          label={t('home.logout')}
          onPress={() => void signOut().then(() => router.replace('/'))}
        />
      </View>
    </Screen>
  );
}
