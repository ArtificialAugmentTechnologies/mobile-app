import { formatRupees } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from './Text';

interface PriceTagProps {
  amount: number;
  unit?: 'perShift' | 'perHour';
  size?: 'md' | 'lg';
}

export function PriceTag({ amount, unit, size = 'md' }: PriceTagProps) {
  const { t } = useTranslation();
  return (
    <View className="flex-row flex-wrap items-baseline gap-1">
      <Text variant={size === 'lg' ? 'priceLarge' : 'price'} color="accentText" tabular>
        {formatRupees(amount)}
      </Text>
      {unit && (
        <Text variant="caption" color="textSecondary">
          {t(`pay.${unit}`)}
        </Text>
      )}
    </View>
  );
}
