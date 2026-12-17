import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import mark from '@/assets/brand/splash-mark.png';
import { Text } from '@/components/ui';
import { APP_NAME } from '@/config/app';
import { transition } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient } from '@/theme/tokens';

const HOLD_MS = 1100;
const FADE_MS = 300;

/** Picks up where the static splash ends, with the same mark at the same size. */
export function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const { textGradient } = useTheme();
  const reducedMotion = useReducedMotion();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const hold = reducedMotion ? 0 : HOLD_MS;
    const leave = setTimeout(() => setLeaving(true), hold);
    // A timer, not an animation callback, so the app can never get stuck behind the splash.
    const done = setTimeout(onDone, hold + FADE_MS);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
  }, [onDone, reducedMotion]);

  return (
    <MotiView
      from={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={transition({ type: 'timing', duration: FADE_MS })}
      style={StyleSheet.absoluteFill}
    >
      <LinearGradient
        colors={textGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        <MotiView
          from={{ scale: 1, translateY: 0 }}
          animate={{ scale: 0.8, translateY: -20 }}
          transition={transition({ type: 'timing', duration: 400, delay: 100 })}
        >
          <Image source={mark} style={{ width: 160, height: 160 }} contentFit="contain" />
        </MotiView>
        {/* Out of the layout, so the mark stays centred like the static splash. */}
        <View className="absolute inset-x-0 items-center" style={{ top: '50%', paddingTop: 64 }}>
          <MotiView
            from={{ opacity: 0, translateY: 16 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={transition({ type: 'timing', duration: 400, delay: 250 })}
          >
            <Text variant="display" style={{ color: onGradient }}>
              {APP_NAME}
            </Text>
          </MotiView>
        </View>
      </LinearGradient>
    </MotiView>
  );
}
