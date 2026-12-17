import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput, View } from 'react-native';
import { Text } from './Text';

interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  error?: string;
  autoFocus?: boolean;
}

/**
 * One invisible text field stretched over the boxes. Unlike a field per digit, this lets Android
 * fill the whole code from the SMS, and paste and delete just work.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  error,
  autoFocus,
}: OtpInputProps) {
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);

  const handleChange = (text: string) => {
    const code = text.replace(/\D/g, '').slice(0, length);
    if (code === value) return;
    onChange(code);
    if (code.length === length) onComplete?.(code);
  };

  return (
    <View className="gap-2">
      <View>
        <View
          className="flex-row gap-2"
          importantForAccessibility="no-hide-descendants"
          aria-hidden
        >
          {Array.from({ length }, (_, index) => {
            const active = focused && index === Math.min(value.length, length - 1);
            const border = error
              ? 'border-error'
              : active
                ? 'border-primary'
                : 'border-borderStrong';
            return (
              <View
                key={index}
                className={`h-14 flex-1 items-center justify-center rounded-sm border bg-surface ${border}`}
              >
                <Text variant="h2" tabular accessibilityRole="none">
                  {value[index] ?? ''}
                </Text>
              </View>
            );
          })}
        </View>
        <TextInput
          value={value}
          onChangeText={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoFocus={autoFocus}
          accessibilityLabel={t('otp.label')}
          accessibilityHint={error}
          keyboardType="number-pad"
          inputMode="numeric"
          autoComplete="sms-otp"
          textContentType="oneTimeCode"
          caretHidden
          className="absolute inset-0 opacity-0"
        />
      </View>
      {error && (
        <Text variant="caption" color="errorText" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}
