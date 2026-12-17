import type { FieldValues } from 'react-hook-form';
import { Stepper } from '@/components/ui';
import { useField, type FieldProps } from './useField';

interface StepperFieldProps<T extends FieldValues> extends FieldProps<T> {
  min: number;
  max: number;
  step: number;
  format?: (value: number) => string;
}

export function StepperField<T extends FieldValues>({
  control,
  name,
  ...stepper
}: StepperFieldProps<T>) {
  const { field, error } = useField({ control, name });
  return <Stepper {...stepper} value={field.value} onChange={field.onChange} error={error} />;
}
