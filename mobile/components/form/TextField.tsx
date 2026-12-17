import type { FieldValues } from 'react-hook-form';
import { Input, type InputProps } from '@/components/ui';
import { useField, type FieldProps } from './useField';

type TextFieldProps<T extends FieldValues> = FieldProps<T> &
  Omit<InputProps, 'label' | 'value' | 'onChangeText' | 'onBlur' | 'error'>;

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  ...input
}: TextFieldProps<T>) {
  const { field, error } = useField({ control, name });
  return (
    <Input
      {...input}
      label={label}
      value={field.value ?? ''}
      onChangeText={field.onChange}
      onBlur={field.onBlur}
      error={error}
    />
  );
}
