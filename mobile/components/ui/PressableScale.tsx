import * as Haptics from 'expo-haptics';
import {
  Platform,
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

export interface PressableScaleProps extends PressableProps {
  className?: string;
  /** Layout of the outer, animated box (flex, width, margin). */
  containerStyle?: StyleProp<ViewStyle>;
  haptic?: boolean;
}

const SPRING = { damping: 18, stiffness: 320 };

/** Base for everything tappable: shrinks slightly and gives a light haptic tick. */
export function PressableScale({
  containerStyle,
  haptic = true,
  onPress,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const handlePress = (event: GestureResponderEvent) => {
    if (haptic && Platform.OS !== 'web') {
      // Some phones have no vibration motor; a missing tick must never block the tap.
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
    onPress?.(event);
  };

  return (
    <Animated.View style={[containerStyle, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        {...rest}
        onPress={onPress ? handlePress : undefined}
        onPressIn={(event) => {
          scale.set(withSpring(0.97, SPRING));
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          scale.set(withSpring(1, SPRING));
          onPressOut?.(event);
        }}
      />
    </Animated.View>
  );
}
