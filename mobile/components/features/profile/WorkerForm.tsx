import { zodResolver } from '@hookform/resolvers/zod';
import {
  AGE_RANGES,
  AVAILABILITY,
  formatRupees,
  GENDERS,
  SKILLS,
  SPOKEN_LANGUAGE_NAMES,
  SPOKEN_LANGUAGES,
  workerProfileSchema,
  type Profile,
  type ProfileInput,
} from '@app/shared';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ChipsField, PhotoField, StepperField, TextField } from '@/components/form';
import { LocalityField, PersonNameField } from './fields';
import { ProfileWizard } from './ProfileWizard';

export function WorkerForm({ saved }: { saved?: Profile<'worker'> }) {
  const { t } = useTranslation();
  const form = useForm<ProfileInput<'worker'>, unknown, Profile<'worker'>>({
    resolver: zodResolver(workerProfileSchema),
    defaultValues: saved ?? {
      name: '',
      occupation: '',
      languages: [],
      skills: [],
      availability: [],
      expectedPay: 600,
      emergencyPhone: '',
    },
  });
  const { control } = form;

  const aboutYou = (
    <>
      <PhotoField
        control={control}
        name="photoUri"
        label={t('photo.yours')}
        hint={t('photo.yoursHint')}
      />
      <PersonNameField control={control} name="name" />
      <ChipsField
        control={control}
        name="ageRange"
        label={t('fields.age')}
        options={AGE_RANGES.map((value) => ({ value, label: t(`ages.${value}`) }))}
      />
      <ChipsField
        control={control}
        name="gender"
        label={t('fields.gender')}
        options={GENDERS.map((value) => ({ value, label: t(`genders.${value}`) }))}
      />
      <TextField
        control={control}
        name="occupation"
        label={t('fields.occupation')}
        placeholder={t('fields.occupationPlaceholder')}
      />
      <LocalityField control={control} name="localityId" />
    </>
  );

  const yourWork = (
    <>
      <ChipsField
        multiple
        control={control}
        name="skills"
        label={t('fields.skills')}
        hint={t('fields.chooseAll')}
        options={SKILLS.map((value) => ({ value, label: t(`skills.${value}`) }))}
      />
      <ChipsField
        multiple
        control={control}
        name="availability"
        label={t('fields.availability')}
        options={AVAILABILITY.map((value) => ({ value, label: t(`availability.${value}`) }))}
      />
      <ChipsField
        multiple
        control={control}
        name="languages"
        label={t('fields.languages')}
        options={SPOKEN_LANGUAGES.map((value) => ({ value, label: SPOKEN_LANGUAGE_NAMES[value] }))}
      />
      <StepperField
        control={control}
        name="expectedPay"
        label={t('fields.expectedPay')}
        min={100}
        max={5000}
        step={50}
        format={formatRupees}
      />
    </>
  );

  const safety = (
    <>
      <TextField
        control={control}
        name="emergencyPhone"
        label={t('fields.emergencyPhone')}
        hint={t('fields.emergencyHint')}
        prefix="+91"
        icon="phone"
        keyboardType="phone-pad"
        maxLength={10}
      />
      <PhotoField
        shape="card"
        control={control}
        name="idPhotoUri"
        label={t('photo.id')}
        hint={t('photo.workerIdHint')}
      />
    </>
  );

  return (
    <ProfileWizard
      role="worker"
      form={form}
      steps={[
        {
          title: t('setup.aboutYou'),
          fields: ['name', 'ageRange', 'occupation', 'localityId'],
          content: aboutYou,
        },
        {
          title: t('setup.yourWork'),
          fields: ['skills', 'availability', 'languages', 'expectedPay'],
          content: yourWork,
        },
        { title: t('setup.safety'), fields: ['emergencyPhone'], content: safety },
      ]}
    />
  );
}
