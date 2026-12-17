import { useState } from 'react';
import type { FieldValues } from 'react-hook-form';
import { Keyboard, Pressable, View } from 'react-native';
import { BottomSheet, Icon, PressableScale, Text } from '@/components/ui';
import { useField, type FieldProps } from './useField';

interface SelectFieldProps<T extends FieldValues> extends FieldProps<T> {
  options: readonly { value: string; label: string }[];
  placeholder: string;
}

/** For lists too long for chips. */
export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder,
}: SelectFieldProps<T>) {
  const { field, error } = useField({ control, name });
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.value === field.value);

  return (
    <View className="gap-1.5">
      <Text variant="label">{label}</Text>
      <PressableScale
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        accessibilityLabel={`${label}, ${current?.label ?? placeholder}`}
        className={`min-h-[52px] flex-row items-center justify-between gap-2 rounded-sm border bg-surface px-4 py-3 ${
          error ? 'border-error' : 'border-borderStrong'
        }`}
      >
        <Text color={current ? 'textPrimary' : 'textSecondary'} style={{ flexShrink: 1 }}>
          {current?.label ?? placeholder}
        </Text>
        <Icon name="chevronDown" color="textSecondary" />
      </PressableScale>
      {error && (
        <Text variant="caption" color="errorText" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
        <View accessibilityRole="radiogroup">
          {options.map((option) => {
            const checked = option.value === field.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked }}
                aria-checked={checked}
                onPress={() => {
                  field.onChange(option.value);
                  setOpen(false);
                }}
                className="min-h-[52px] flex-row items-center justify-between gap-2 border-b border-border py-3"
              >
                <Text
                  variant={checked ? 'bodyStrong' : 'body'}
                  color={checked ? 'primaryText' : 'textPrimary'}
                  style={{ flexShrink: 1 }}
                >
                  {option.label}
                </Text>
                {checked && <Icon name="check" color="primaryText" />}
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
}
