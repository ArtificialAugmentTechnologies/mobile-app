import { View } from 'react-native';

interface ProgressBarProps {
  /** From 0 to 1. */
  value: number;
  tone?: 'primary' | 'warning' | 'success';
}

const tones = { primary: 'bg-primary', warning: 'bg-warning', success: 'bg-success' };

/** Decorative: always put the numbers in text beside it. */
export function ProgressBar({ value, tone = 'primary' }: ProgressBarProps) {
  return (
    <View aria-hidden className="h-1.5 overflow-hidden rounded-full bg-surfaceAlt">
      <View
        className={`h-full rounded-full ${tones[tone]}`}
        style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }}
      />
    </View>
  );
}
