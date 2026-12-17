import { formatRupees, SERVICE_TYPES, type ProfileInput } from '@app/shared';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useField } from '@/components/form/useField';
import { Chip, Stepper, Text } from '@/components/ui';
import { useLocale } from '@/i18n';

type PartnerInput = ProfileInput<'partner'>;

/** Pick a service, then set its price. */
export function ServicesField({ control }: { control: Control<PartnerInput> }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { field, error } = useField({ control, name: 'services' });
  const services = field.value as PartnerInput['services'];

  return (
    <View className="gap-4">
      <Text color="textSecondary">{t('fields.servicesHint')}</Text>
      {SERVICE_TYPES.map(({ id, name, indicativePrice }) => {
        const offered = services.find((service) => service.serviceTypeId === id);
        const others = services.filter((service) => service.serviceTypeId !== id);
        const setPrice = (price: number) =>
          field.onChange([...others, { serviceTypeId: id, price }]);
        return (
          <View key={id} className="gap-2">
            <View className="self-start">
              <Chip
                label={name[locale]}
                icon={offered ? 'check' : 'plus'}
                selected={!!offered}
                onPress={() => (offered ? field.onChange(others) : setPrice(indicativePrice))}
              />
            </View>
            {offered && (
              <Stepper
                label={`${name[locale]}: ${t('fields.priceFrom')}`}
                value={offered.price}
                onChange={setPrice}
                min={10}
                max={10000}
                step={10}
                format={formatRupees}
              />
            )}
          </View>
        );
      })}
      {error && (
        <Text variant="caption" color="errorText" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}
