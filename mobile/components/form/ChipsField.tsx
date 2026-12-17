import type { FieldValues } from 'react-hook-form';
import { View } from 'react-native';
import { Chip, Text } from '@/components/ui';
import { useField, type FieldProps } from './useField';

interface ChipsFieldProps<T extends FieldValues> extends FieldProps<T> {
  options: readonly { value: string; label: string }[];
  /** Allows several choices; the value is then an array. */
  multiple?: boolean;
  hint?: string;
}

export function ChipsField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  multiple = false,
  hint,
}: ChipsFieldProps<T>) {
  const { field, error } = useField({ control, name });
  const selected: string[] = multiple ? (field.value ?? []) : field.value ? [field.value] : [];

  const toggle = (value: string) => {
    const isSelected = selected.includes(value);
    if (!multiple) field.onChange(isSelected ? undefined : value);
    else
      field.onChange(isSelected ? selected.filter((item) => item !== value) : [...selected, value]);
  };

  return (
    <View className="gap-2">
      <Text variant="label">{label}</Text>
      {hint && (
        <Text variant="caption" color="textSecondary">
          {hint}
        </Text>
      )}
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={selected.includes(option.value)}
            onPress={() => toggle(option.value)}
          />
        ))}
      </View>
      {error && (
        <Text variant="caption" color="errorText" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}
