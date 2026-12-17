import type { ReactNode } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';

/** Past this, list items are being scrolled to, and animating them feels slow. */
const MAX_STAGGERED = 6;

/** Slides content up into place, each item a beat after the one before. */
export function Appear({ index = 0, children }: { index?: number; children: ReactNode }) {
  if (index >= MAX_STAGGERED) return children;
  return (
    <Animated.View entering={FadeInDown.duration(320).delay(index * 60)}>{children}</Animated.View>
  );
}
