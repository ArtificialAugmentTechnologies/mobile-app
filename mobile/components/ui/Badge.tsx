import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { ColorToken } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export type Tone =
  'neutral' | 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error' | 'info';

const tones: Record<Tone, { box: string; text: ColorToken }> = {
  neutral: { box: 'bg-surfaceAlt', text: 'textSecondary' },
  primary: { box: 'bg-primarySoft', text: 'primaryText' },
  secondary: { box: 'bg-secondarySoft', text: 'secondaryText' },
  accent: { box: 'bg-accentSoft', text: 'accentText' },
  success: { box: 'bg-successSoft', text: 'successText' },
  warning: { box: 'bg-warningSoft', text: 'warningText' },
  error: { box: 'bg-errorSoft', text: 'errorText' },
  info: { box: 'bg-infoSoft', text: 'infoText' },
};

interface BadgeProps {
  label: string;
  tone?: Tone;
  icon?: IconName;
  dot?: boolean;
}

export function Badge({ label, tone = 'neutral', icon, dot }: BadgeProps) {
  const { colors } = useTheme();
  const { box, text } = tones[tone];
  return (
    <View className={`flex-row items-center gap-1.5 self-start rounded-full px-3 py-1 ${box}`}>
      {dot && (
        <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors[text] }} />
      )}
      {icon && <Icon name={icon} size={14} color={text} />}
      <Text variant="caption" color={text} style={{ flexShrink: 1 }}>
        {label}
      </Text>
    </View>
  );
}
