import type { Control, FieldPath, FieldValues } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { SelectField, TextField } from '@/components/form';
import { useLocalityOptions } from '@/hooks/useLocalityOptions';

interface SharedFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
}

export function LocalityField<T extends FieldValues>({ control, name }: SharedFieldProps<T>) {
  const { t } = useTranslation();
  return (
    <SelectField
      control={control}
      name={name}
      label={t('fields.locality')}
      placeholder={t('fields.localityPlaceholder')}
      options={useLocalityOptions()}
    />
  );
}

export function AddressField<T extends FieldValues>({ control, name }: SharedFieldProps<T>) {
  const { t } = useTranslation();
  return (
    <TextField
      control={control}
      name={name}
      label={t('fields.address')}
      placeholder={t('fields.addressPlaceholder')}
      autoComplete="street-address"
      multiline
    />
  );
}

export function PersonNameField<T extends FieldValues>({ control, name }: SharedFieldProps<T>) {
  const { t } = useTranslation();
  return (
    <TextField
      control={control}
      name={name}
      label={t('fields.name')}
      placeholder={t('fields.namePlaceholder')}
      autoComplete="name"
    />
  );
}
