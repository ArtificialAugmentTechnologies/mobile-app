import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';
import { Text } from './Text';

interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
}

const INSET = spacing[1];

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors, shadows } = useTheme();
  const [width, setWidth] = useState(0);
  const segment = Math.max(0, (width - INSET * 2) / options.length);
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  const position = useSharedValue(index);
  useEffect(() => {
    position.set(withTiming(index, { duration: 200 }));
  }, [index, position]);
  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: position.get() * segment }],
  }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      className="flex-row rounded-md bg-surfaceAlt p-1"
    >
      {width > 0 && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: INSET,
              bottom: INSET,
              left: INSET,
              width: segment,
              borderRadius: radii.sm,
              backgroundColor: colors.surfaceRaised,
              boxShadow: shadows.card,
            },
            thumb,
          ]}
        />
      )}
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            aria-checked={checked}
            className="min-h-[48px] flex-1 items-center justify-center px-1 py-2"
          >
            <Text variant="label" align="center" color={checked ? 'primaryText' : 'textSecondary'}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
