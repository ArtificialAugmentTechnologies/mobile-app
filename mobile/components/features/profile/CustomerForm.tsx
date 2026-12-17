import { zodResolver } from '@hookform/resolvers/zod';
import { customerProfileSchema, type Profile, type ProfileInput } from '@app/shared';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { PhotoField, TextField } from '@/components/form';
import { LocalityField, PersonNameField } from './fields';
import { ProfileWizard } from './ProfileWizard';

export function CustomerForm({ saved }: { saved?: Profile<'customer'> }) {
  const { t } = useTranslation();
  const form = useForm<ProfileInput<'customer'>, unknown, Profile<'customer'>>({
    resolver: zodResolver(customerProfileSchema),
    defaultValues: saved ?? { name: '', vehicleNumber: '', vehicleModel: '' },
  });
  const { control } = form;

  return (
    <ProfileWizard
      role="customer"
      form={form}
      steps={[
        {
          title: t('setup.aboutYou'),
          fields: ['name', 'localityId'],
          content: (
            <>
              <PhotoField control={control} name="photoUri" label={t('photo.yours')} />
              <PersonNameField control={control} name="name" />
              <LocalityField control={control} name="localityId" />
            </>
          ),
        },
        {
          title: t('setup.yourBike'),
          fields: ['vehicleNumber', 'vehicleModel'],
          content: (
            <>
              <TextField
                control={control}
                name="vehicleNumber"
                label={t('fields.vehicleNumber')}
                hint={t('fields.vehicleHint')}
                placeholder="TN 30 AB 1234"
                autoCapitalize="characters"
                maxLength={14}
              />
              <TextField
                control={control}
                name="vehicleModel"
                label={t('fields.vehicleModel')}
                placeholder="Honda Activa 6G"
              />
            </>
          ),
        },
      ]}
    />
  );
}
