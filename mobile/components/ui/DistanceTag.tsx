import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon } from './Icon';
import { Text } from './Text';

/** GPS is not accurate to the metre, so round to 50 m, and to 0.1 km beyond that. */
export function roundDistance(metres: number): { unit: 'm' | 'km'; value: string } {
  const rounded = Math.max(50, Math.round(metres / 50) * 50);
  if (rounded < 1000) return { unit: 'm', value: String(rounded) };
  const km = metres / 1000;
  return { unit: 'km', value: km < 10 ? String(Math.round(km * 10) / 10) : String(Math.round(km)) };
}

export function DistanceTag({ metres }: { metres: number }) {
  const { t } = useTranslation();
  const { unit, value } = roundDistance(metres);
  return (
    <View className="flex-row items-center gap-1">
      <Icon name="pin" size={15} color="secondaryText" />
      <Text variant="label" color="textSecondary" tabular>
        {t(unit === 'km' ? 'common.distanceKm' : 'common.distanceM', { value })}
      </Text>
    </View>
  );
}
