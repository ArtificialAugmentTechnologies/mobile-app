import type { FieldValues } from 'react-hook-form';
import { View } from 'react-native';
import { Text, Toggle } from '@/components/ui';
import { useField, type FieldProps } from './useField';

export function ToggleField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
}: FieldProps<T> & { hint?: string }) {
  const { field } = useField({ control, name });
  return (
    <View className="flex-row items-center justify-between gap-4">
      <View className="flex-1">
        <Text variant="bodyStrong">{label}</Text>
        {hint && (
          <Text variant="caption" color="textSecondary">
            {hint}
          </Text>
        )}
      </View>
      <Toggle value={!!field.value} onChange={field.onChange} accessibilityLabel={label} />
    </View>
  );
}
