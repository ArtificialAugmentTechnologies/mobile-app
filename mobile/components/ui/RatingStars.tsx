import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

const STARS = [1, 2, 3, 4, 5] as const;

interface RatingStarsProps {
  value: number;
  /** Number of reviews, shown in brackets. */
  count?: number;
  /** Makes the stars tappable. */
  onChange?: (value: number) => void;
}

export function RatingStars({ value, count, onChange }: RatingStarsProps) {
  const { t } = useTranslation();

  if (onChange) {
    return (
      <View className="flex-row">
        {STARS.map((star) => (
          <PressableScale
            key={star}
            onPress={() => onChange(star)}
            accessibilityLabel={t('common.rateStar', { value: star })}
            accessibilityState={{ selected: star === value }}
            className="h-12 w-12 items-center justify-center"
          >
            <Icon
              name="star"
              size={30}
              color={star <= value ? 'accent' : 'borderStrong'}
              filled={star <= value}
            />
          </PressableScale>
        ))}
      </View>
    );
  }

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('common.rating', { value: value.toFixed(1) })}
      className="flex-row items-center gap-1"
    >
      <Icon name="star" size={16} color="accent" filled />
      <Text variant="label" tabular>
        {value.toFixed(1)}
      </Text>
      {count !== undefined && (
        <Text variant="caption" color="textSecondary" tabular>{`(${count})`}</Text>
      )}
    </View>
  );
}
