import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { detectScript, fontFamily } from '@/theme/fonts';
import { typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export interface InputProps extends Omit<TextInputProps, 'style' | 'className'> {
  label: string;
  hint?: string;
  error?: string;
  icon?: IconName;
  /** Fixed text before the value, e.g. "+91". */
  prefix?: string;
}

export function Input({ label, hint, error, icon, prefix, onFocus, onBlur, ...rest }: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const border = error ? 'border-error' : focused ? 'border-primary' : 'border-borderStrong';
  const message = error ?? hint;

  return (
    <View className="gap-1.5">
      <Text variant="label">{label}</Text>
      <View
        className={`min-h-[52px] flex-row items-center gap-2 rounded-sm border bg-surface px-4 ${border}`}
      >
        {icon && <Icon name={icon} color="textSecondary" />}
        {prefix && <Text color="textSecondary">{prefix}</Text>}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={message}
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.primary}
          {...rest}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          className="min-w-0 flex-1 py-3 outline-none"
          style={{
            color: colors.textPrimary,
            fontSize: typeScale.body.size,
            fontFamily: fontFamily(
              detectScript(rest.value || rest.placeholder || ''),
              'regular',
              false,
            ),
          }}
        />
      </View>
      {message && (
        <Text
          variant="caption"
          color={error ? 'errorText' : 'textSecondary'}
          accessibilityLiveRegion={error ? 'polite' : 'none'}
        >
          {message}
        </Text>
      )}
    </View>
  );
}
