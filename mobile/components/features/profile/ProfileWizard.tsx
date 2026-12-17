import type { Profile, Role } from '@app/shared';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Wizard, type WizardStep } from '@/components/form';
import { Button, showToast } from '@/components/ui';
import { authApi } from '@/services/api';
import { errorCode } from '@/services/errors';
import { goHome } from '@/services/navigation';
import { useSession } from '@/store/session';
import { Success } from '../Success';

interface ProfileWizardProps<R extends Role, T extends FieldValues> {
  role: R;
  form: UseFormReturn<T, unknown, Profile<R>>;
  steps: [WizardStep<T>, ...WizardStep<T>[]];
}

/** Shared by all four roles: saving the profile and the success screen. */
export function ProfileWizard<R extends Role, T extends FieldValues>({
  role,
  form,
  steps,
}: ProfileWizardProps<R, T>) {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  const setUser = useSession((state) => state.setUser);

  const save = useMutation({
    mutationFn: (profile: Profile<R>) => {
      if (!user) throw new Error('Signed out while saving a profile');
      return authApi.saveProfile(user.id, role, profile);
    },
    onSuccess: (updated) => setUser(updated, role),
    onError: (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
  });

  const exit = useCallback(
    () => (router.canGoBack() ? router.back() : router.replace('/role')),
    [],
  );

  if (save.isSuccess) {
    return (
      <Success title={t('setup.doneTitle')} body={t(`setup.doneBody.${role as Role}`)}>
        <Button hero label={t('setup.start')} onPress={goHome} />
      </Success>
    );
  }
  return (
    <Wizard
      form={form}
      steps={steps}
      submitLabel={t('setup.finish')}
      submitting={save.isPending}
      onSubmit={(profile) => save.mutate(profile)}
      onExit={exit}
    />
  );
}
