import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type en from '@/i18n/locales/en.json';

export interface FieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
}

/** `useController`, with the schema's error key already translated. */
export function useField<T extends FieldValues>({
  control,
  name,
}: Pick<FieldProps<T>, 'control' | 'name'>) {
  const { t } = useTranslation();
  const { field, fieldState } = useController({ control, name });
  const key = fieldState.error?.message;
  // Schemas in @app/shared only use `errors.*` keys; a test checks each one is translated.
  const error = key ? t(key as `errors.${keyof typeof en.errors}`) : undefined;
  return { field, error };
}
