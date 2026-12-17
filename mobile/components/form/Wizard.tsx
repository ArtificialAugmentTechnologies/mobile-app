import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { BackHandler, Keyboard, Platform } from 'react-native';
import { Button, hideToast, Screen, showToast, StepProgress } from '@/components/ui';

export interface WizardStep<T extends FieldValues> {
  title: string;
  /** Checked before moving on. */
  fields: FieldPath<T>[];
  content: ReactNode;
}

interface WizardProps<T extends FieldValues, Output> {
  form: UseFormReturn<T, unknown, Output>;
  steps: [WizardStep<T>, ...WizardStep<T>[]];
  submitLabel: string;
  submitting: boolean;
  onSubmit: (value: Output) => void;
  /** Back from the first step. */
  onExit: () => void;
  /** Shown above the main button on every step but the last. */
  preview?: ReactNode;
}

/** A long form in short steps, each checked before the next. */
export function Wizard<T extends FieldValues, Output>({
  form,
  steps,
  submitLabel,
  submitting,
  onSubmit,
  onExit,
  preview,
}: WizardProps<T, Output>) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const step = steps[index] ?? steps[0];
  const isLast = index === steps.length - 1;

  const back = useCallback(() => {
    if (submitting) return;
    if (index > 0) setIndex(index - 1);
    else onExit();
  }, [index, onExit, submitting]);

  // Once a field shows an error, re-check it on every change so the message goes as soon as it's fixed.
  useEffect(() => {
    const { unsubscribe } = form.watch((_values, { name }) => {
      if (name && form.getFieldState(name).error) void form.trigger(name);
    });
    return unsubscribe;
  }, [form]);

  // Android's back button steps through the form instead of throwing the answers away.
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        back();
        return true;
      });
      return () => subscription.remove();
    }, [back]),
  );

  const next = async () => {
    Keyboard.dismiss();
    if (!(await form.trigger(step.fields))) return showToast(t('setup.checkFields'), 'error');
    hideToast();
    if (isLast) await form.handleSubmit(onSubmit)();
    else setIndex(index + 1);
  };

  return (
    <Screen
      // A new step starts at the top rather than at the last scroll position.
      key={index}
      title={step.title}
      onBack={back}
      top={<StepProgress compact steps={steps.map((item) => item.title)} current={index} />}
      footer={
        <>
          {!isLast && preview}
          <Button
            hero
            label={isLast ? submitLabel : t('common.next')}
            onPress={() => void next()}
            loading={submitting}
          />
        </>
      }
    >
      {step.content}
    </Screen>
  );
}
