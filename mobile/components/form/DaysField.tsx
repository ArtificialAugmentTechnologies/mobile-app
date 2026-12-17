import { addDays, dayKey } from '@app/shared';
import { useState } from 'react';
import type { FieldValues } from 'react-hook-form';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui';
import { useLocale } from '@/i18n';
import { spacing } from '@/theme/tokens';
import { useField, type FieldProps } from './useField';

const DAYS_AHEAD = 30;

/** A strip of days to tap: quicker than a calendar for shifts in the next few weeks. */
export function DaysField<T extends FieldValues>({ control, name, label }: FieldProps<T>) {
  const locale = useLocale();
  const { field, error } = useField({ control, name });
  const [today] = useState(() => new Date());
  const chosen: string[] = field.value ?? [];
  const part = (date: Date, options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString(`${locale}-IN`, options);

  return (
    <View className="gap-2">
      <Text variant="label">{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing[2] }}
      >
        {Array.from({ length: DAYS_AHEAD }, (_, index) => {
          const date = addDays(today, index);
          const key = dayKey(date);
          const selected = chosen.includes(key);
          const color = selected ? 'onPrimary' : 'textSecondary';
          return (
            <Pressable
              key={key}
              onPress={() =>
                field.onChange(
                  selected ? chosen.filter((day) => day !== key) : [...chosen, key].sort(),
                )
              }
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              accessibilityLabel={part(date, { weekday: 'long', day: 'numeric', month: 'long' })}
              className={`min-w-[60px] items-center rounded-md border px-2 py-2 ${
                selected ? 'border-primary bg-primary' : 'border-border bg-surface'
              }`}
            >
              <Text variant="caption" color={color}>
                {part(date, { weekday: 'short' })}
              </Text>
              <Text
                variant="h2"
                tabular
                accessibilityRole="none"
                color={selected ? 'onPrimary' : 'textPrimary'}
              >
                {String(date.getDate())}
              </Text>
              <Text variant="caption" color={color}>
                {part(date, { month: 'short' })}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {error && (
        <Text variant="caption" color="errorText" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}
