import { View } from 'react-native';
import { onVerticalAccent } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: IconName;
  /** A vertical's accent, shown behind the icon. */
  accent?: string;
}

export function Chip({ label, selected = false, onPress, icon, accent }: ChipProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityState={{ selected }}
      aria-selected={selected}
      className={`min-h-[48px] flex-row items-center gap-2 rounded-full border px-4 py-2 ${
        selected ? 'border-primary bg-primary' : 'border-border bg-surface'
      }`}
    >
      {icon && accent && (
        <View
          className="-ml-1 h-7 w-7 items-center justify-center rounded-full"
          style={{ backgroundColor: accent }}
        >
          <Icon name={icon} size={16} tint={onVerticalAccent} />
        </View>
      )}
      {icon && !accent && (
        <Icon name={icon} size={18} color={selected ? 'onPrimary' : 'textSecondary'} />
      )}
      <Text variant="label" color={selected ? 'onPrimary' : 'textPrimary'}>
        {label}
      </Text>
    </PressableScale>
  );
}
