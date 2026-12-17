import { formatRupees } from '@app/shared';
import { View } from 'react-native';
import { Text } from '@/components/ui';

export function BillRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text
        variant={strong ? 'bodyStrong' : 'body'}
        color={strong ? 'textPrimary' : 'textSecondary'}
        style={{ flexShrink: 1 }}
      >
        {label}
      </Text>
      <Text
        variant={strong ? 'price' : 'bodyStrong'}
        color={strong ? 'accentText' : 'textPrimary'}
        tabular
      >
        {formatRupees(value)}
      </Text>
    </View>
  );
}
