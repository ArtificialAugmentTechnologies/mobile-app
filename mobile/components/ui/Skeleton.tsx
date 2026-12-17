import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { useState } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { transition } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';

interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
}

export function Skeleton({ width = '100%', height = 16, radius = 6 }: SkeletonProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const [measured, setMeasured] = useState(0);

  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(event) => setMeasured(event.nativeEvent.layout.width)}
      className="overflow-hidden bg-surfaceAlt"
      style={{ width, height, borderRadius: radius }}
    >
      {measured > 0 && !reducedMotion && (
        <MotiView
          // Remount on resize: the sweep distance is fixed when the loop starts.
          key={measured}
          from={{ translateX: -measured }}
          animate={{ translateX: measured }}
          transition={transition({
            type: 'timing',
            duration: 1200,
            loop: true,
            repeatReverse: false,
          })}
          style={StyleSheet.absoluteFill}
        >
          <LinearGradient
            colors={[`${colors.border}00`, colors.border, `${colors.border}00`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </MotiView>
      )}
    </View>
  );
}
