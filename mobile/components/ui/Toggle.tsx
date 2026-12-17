import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';

const TRACK = { width: 52, height: 32 };
const KNOB = 24;
const INSET = (TRACK.height - KNOB) / 2;

interface ToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
}

export function Toggle({ value, onChange, accessibilityLabel }: ToggleProps) {
  const { colors, shadows } = useTheme();
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.set(withTiming(value ? 1 : 0, { duration: 180 }));
  }, [progress, value]);

  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.get(),
      [0, 1],
      [colors.borderStrong, colors.success],
    ),
  }));
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * (TRACK.width - KNOB - INSET * 2) }],
  }));

  return (
    <Pressable
      onPress={() => onChange(!value)}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value }}
      aria-checked={value}
    >
      <Animated.View style={[{ ...TRACK, borderRadius: TRACK.height / 2, padding: INSET }, track]}>
        <Animated.View
          style={[
            {
              width: KNOB,
              height: KNOB,
              borderRadius: KNOB / 2,
              backgroundColor: 'white',
              boxShadow: shadows.card,
            },
            knob,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}
