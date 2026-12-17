import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { onGradient, type ColorToken } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** The indigo gradient. Use for the one main action on a screen. */
  hero?: boolean;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  /** Hug the label instead of filling the row. */
  compact?: boolean;
}

const variants: Record<ButtonVariant, { box: string; content: ColorToken }> = {
  primary: { box: 'bg-primary', content: 'onPrimary' },
  secondary: { box: 'bg-primarySoft', content: 'primaryText' },
  ghost: { box: 'bg-transparent', content: 'primaryText' },
  danger: { box: 'bg-error', content: 'onError' },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  hero = false,
  icon,
  loading = false,
  disabled = false,
  compact = false,
}: ButtonProps) {
  const { colors, textGradient } = useTheme();
  const { box, content } = variants[variant];
  const tint = hero ? onGradient : colors[content];
  const inactive = disabled || loading;

  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      containerStyle={compact ? { alignSelf: 'flex-start' } : undefined}
      className={`min-h-[52px] flex-row items-center justify-center overflow-hidden rounded-md px-5 py-3 ${
        hero ? '' : box
      } ${disabled ? 'opacity-50' : ''}`}
    >
      {hero && (
        <LinearGradient
          colors={textGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      {/* The label keeps its space while loading so the button never changes size. */}
      <View className={`shrink flex-row items-center gap-2 ${loading ? 'opacity-0' : ''}`}>
        {icon && <Icon name={icon} tint={tint} />}
        <Text variant="button" align="center" style={{ color: tint, flexShrink: 1 }}>
          {label}
        </Text>
      </View>
      {loading && (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator color={tint} />
        </View>
      )}
    </PressableScale>
  );
}
