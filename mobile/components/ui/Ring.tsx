import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';

interface RingProps {
  /** From 0 to 1. */
  value: number;
  size: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}

/** A progress circle with room for text inside. */
export function Ring({ value, size, stroke = 14, color, track, children }: RingProps) {
  const { colors } = useTheme();
  const radius = (size - stroke) / 2;
  const length = 2 * Math.PI * radius;
  const circle = { cx: size / 2, cy: size / 2, r: radius, strokeWidth: stroke, fill: 'none' };

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle {...circle} stroke={track ?? colors.surfaceAlt} />
        {value > 0 && (
          <Circle
            {...circle}
            stroke={color ?? colors.success}
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={length * (1 - Math.min(1, value))}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      {children}
    </View>
  );
}
