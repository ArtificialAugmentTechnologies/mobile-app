import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon } from './Icon';
import { Text } from './Text';

interface StepProgressProps {
  steps: readonly string[];
  /** Index of the step in progress. Use `steps.length` when everything is done. */
  current: number;
  /** Hides the step's name where the screen title already says it. */
  compact?: boolean;
}

/** Only the current step is named, so long Tamil or Telugu labels never collide. */
export function StepProgress({ steps, current, compact = false }: StepProgressProps) {
  const { t } = useTranslation();
  const shown = Math.min(current, steps.length - 1);
  const position = t('common.step', { current: shown + 1, total: steps.length });

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${position}: ${steps[shown] ?? ''}`}
      accessibilityValue={{ min: 0, max: steps.length, now: current }}
      className="gap-2"
    >
      <View className="flex-row items-center">
        {steps.map((step, index) => {
          const done = index < current;
          const active = index === current;
          const circle = done
            ? 'border-primary bg-primary'
            : active
              ? 'border-primary bg-primarySoft'
              : 'border-border bg-surface';
          return (
            <View key={step} className={`flex-row items-center ${index > 0 ? 'flex-1' : ''}`}>
              {index > 0 && (
                <View
                  className={`mx-1 h-0.5 flex-1 ${index <= current ? 'bg-primary' : 'bg-border'}`}
                />
              )}
              <View
                className={`h-7 w-7 items-center justify-center rounded-full border-2 ${circle}`}
              >
                {done ? (
                  <Icon name="check" size={15} color="onPrimary" />
                ) : (
                  <Text variant="caption" color={active ? 'primaryText' : 'textSecondary'} tabular>
                    {String(index + 1)}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
      <View className="flex-row items-center justify-between gap-2">
        {!compact && (
          <Text variant="bodyStrong" style={{ flexShrink: 1 }}>
            {steps[shown]}
          </Text>
        )}
        <Text variant="caption" color="textSecondary" tabular>
          {position}
        </Text>
      </View>
    </View>
  );
}
