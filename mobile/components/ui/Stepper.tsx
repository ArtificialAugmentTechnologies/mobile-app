import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { IconButton } from './IconButton';
import { Text } from './Text';

interface StepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  format?: (value: number) => string;
  error?: string;
}

/** Plus and minus buttons for small number ranges: quicker than a keyboard, and can't be mistyped. */
export function Stepper({
  label,
  value,
  onChange,
  min,
  max,
  step,
  format = String,
  error,
}: StepperProps) {
  const { t } = useTranslation();
  const shown = format(value);
  const change = (by: number) => onChange(Math.min(max, Math.max(min, value + by)));

  return (
    <View className="gap-1.5">
      <View
        className={`flex-row items-center gap-2 rounded-sm border bg-surface p-2 pl-4 ${
          error ? 'border-error' : 'border-borderStrong'
        }`}
      >
        <View className="flex-1">
          <Text variant="label" color="textSecondary">
            {label}
          </Text>
          <Text variant="bodyStrong" tabular accessibilityLiveRegion="polite">
            {shown}
          </Text>
        </View>
        <IconButton
          icon="minus"
          label={t('common.decrease', { label })}
          onPress={() => change(-step)}
          disabled={value <= min}
        />
        <IconButton
          icon="plus"
          label={t('common.increase', { label })}
          onPress={() => change(step)}
          disabled={value >= max}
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
