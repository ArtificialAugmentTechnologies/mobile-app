import type { Profile, Role } from '@app/shared';
import { useMutation } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import type { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { BackHandler, Keyboard, Platform, View } from 'react-native';
import { Button, hideToast, Screen, showToast, StepProgress, Text } from '@/components/ui';
import { authApi } from '@/services/api';
import { errorCode } from '@/services/errors';
import { goHome } from '@/services/navigation';
import { useSession } from '@/store/session';
import { SuccessAnimation } from '../SuccessAnimation';

interface Step<T extends FieldValues> {
  title: string;
  /** Checked before moving on. */
  fields: FieldPath<T>[];
  content: ReactNode;
}

interface ProfileWizardProps<R extends Role, T extends FieldValues> {
  role: R;
  form: UseFormReturn<T, unknown, Profile<R>>;
  steps: [Step<T>, ...Step<T>[]];
}

/** Shared by all four roles: progress, per-step checks, saving and the success screen. */
export function ProfileWizard<R extends Role, T extends FieldValues>({
  role,
  form,
  steps,
}: ProfileWizardProps<R, T>) {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  const setUser = useSession((state) => state.setUser);
  const [index, setIndex] = useState(0);
  const step = steps[index] ?? steps[0];
  const isLast = index === steps.length - 1;

  const save = useMutation({
    mutationFn: (profile: Profile<R>) => {
      if (!user) throw new Error('Signed out while saving a profile');
      return authApi.saveProfile(user.id, role, profile);
    },
    onSuccess: (updated) => setUser(updated, role),
    onError: (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
  });
  const { isPending, isSuccess } = save;

  const back = useCallback(() => {
    if (isPending) return;
    if (isSuccess) goHome();
    else if (index > 0) setIndex(index - 1);
    else if (router.canGoBack()) router.back();
    else router.replace('/role');
  }, [index, isPending, isSuccess]);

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
    if (isLast) await form.handleSubmit((profile) => save.mutate(profile))();
    else setIndex(index + 1);
  };

  if (isSuccess) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-background px-6">
        <SuccessAnimation />
        <Text variant="h1" align="center">
          {t('setup.doneTitle')}
        </Text>
        <Text color="textSecondary" align="center">
          {t(`setup.doneBody.${role as Role}`)}
        </Text>
        <View className="mt-4 self-stretch">
          <Button hero label={t('setup.start')} onPress={goHome} />
        </View>
      </View>
    );
  }

  return (
    <Screen
      // A new step starts at the top rather than at the last scroll position.
      key={index}
      title={step.title}
      onBack={back}
      top={<StepProgress compact steps={steps.map((item) => item.title)} current={index} />}
      footer={
        <Button
          hero
          label={isLast ? t('setup.finish') : t('common.next')}
          onPress={() => void next()}
          loading={isPending}
        />
      }
    >
      {step.content}
    </Screen>
  );
}
