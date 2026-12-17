import type { MotiView } from 'moti';
import type { ComponentProps } from 'react';

type MotionConfig =
  | { type: 'timing'; duration: number; delay?: number; loop?: boolean; repeatReverse?: boolean }
  | { type: 'spring'; damping?: number; stiffness?: number; delay?: number };

/**
 * Moti 0.30's `transition` type collapses to `any` keys under React Native 0.88 and rejects valid
 * settings, so the checking happens here instead. Remove once Moti's types catch up.
 */
export const transition = (config: MotionConfig) =>
  config as unknown as ComponentProps<typeof MotiView>['transition'];
