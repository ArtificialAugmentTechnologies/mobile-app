import { View } from 'react-native';
import { Icon, PressableScale, Text, type IconName } from '@/components/ui';

interface MenuRowProps {
  icon: IconName;
  label: string;
  /** The current setting, e.g. the language in use. */
  value?: string;
  onPress: () => void;
}

export function MenuRow({ icon, label, value, onPress }: MenuRowProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={value ? `${label}, ${value}` : label}
      className="min-h-[56px] flex-row items-center gap-3 px-4 py-2"
    >
      <View className="h-10 w-10 items-center justify-center rounded-sm bg-primarySoft">
        <Icon name={icon} size={20} color="primaryText" />
      </View>
      <Text variant="bodyStrong" style={{ flex: 1 }}>
        {label}
      </Text>
      {value && (
        <Text variant="label" color="textSecondary">
          {value}
        </Text>
      )}
      <Icon name="chevronRight" color="textSecondary" />
    </PressableScale>
  );
}
