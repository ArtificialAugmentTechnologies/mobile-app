import { ROLES, type Role } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Icon, Screen, Text, type IconName } from '@/components/ui';
import { goHome } from '@/services/navigation';
import { useSession } from '@/store/session';
import { onVerticalAccent, roleAccents } from '@/theme/tokens';

const icons: Record<Role, IconName> = {
  worker: 'job',
  business: 'shop',
  customer: 'bike',
  partner: 'wrench',
};

export default function RoleSelect() {
  const { t } = useTranslation();
  const { user, activeRole, switchRole, signOut } = useSession();

  const choose = (role: Role) => {
    if (user?.profiles[role]) {
      switchRole(role);
      goHome();
    } else {
      router.push({ pathname: '/profile/[role]', params: { role } });
    }
  };

  return (
    <Screen
      title={t('roles.title')}
      subtitle={t('roles.subtitle')}
      onBack={activeRole ? goHome : undefined}
    >
      <View className="gap-3">
        {ROLES.map((role) => (
          <Card
            key={role}
            onPress={() => choose(role)}
            accessibilityLabel={`${t(`roles.${role}.title`)}. ${t(`roles.${role}.body`)}`}
          >
            <View className="flex-row items-center gap-4">
              <View
                className="h-16 w-16 items-center justify-center rounded-md"
                style={{ backgroundColor: roleAccents[role] }}
              >
                <Icon name={icons[role]} size={32} tint={onVerticalAccent} />
              </View>
              <View className="flex-1 gap-0.5">
                <Text variant="h3">{t(`roles.${role}.title`)}</Text>
                <Text variant="label" color="textSecondary">
                  {t(`roles.${role}.body`)}
                </Text>
              </View>
              <Icon
                name={user?.profiles[role] ? 'success' : 'chevronRight'}
                color={user?.profiles[role] ? 'success' : 'textSecondary'}
              />
            </View>
          </Card>
        ))}
      </View>
      {!activeRole && (
        <Button
          variant="ghost"
          label={t('roles.changeNumber')}
          onPress={() => void signOut().then(() => router.replace('/'))}
        />
      )}
    </Screen>
  );
}
