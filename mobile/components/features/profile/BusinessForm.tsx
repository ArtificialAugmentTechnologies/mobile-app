import { zodResolver } from '@hookform/resolvers/zod';
import { businessProfileSchema, VERTICALS, type Profile, type ProfileInput } from '@app/shared';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ChipsField, PhotoField, TextField } from '@/components/form';
import { useLocale } from '@/i18n';
import { AddressField, LocalityField } from './fields';
import { ProfileWizard } from './ProfileWizard';

export function BusinessForm({ saved }: { saved?: Profile<'business'> }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const form = useForm<ProfileInput<'business'>, unknown, Profile<'business'>>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: saved ?? { businessName: '', contactName: '', address: '', gst: '' },
  });
  const { control } = form;

  const businessTypes = [
    ...VERTICALS.filter(({ type }) => type === 'staffing').map(({ id, name }) => ({
      value: id,
      label: name[locale],
    })),
    { value: 'other', label: t('fields.other') },
  ];

  return (
    <ProfileWizard
      role="business"
      form={form}
      steps={[
        {
          title: t('setup.yourBusiness'),
          fields: ['businessName', 'businessType', 'contactName'],
          content: (
            <>
              <PhotoField
                control={control}
                name="photoUri"
                label={t('photo.logo')}
                hint={t('photo.logoHint')}
              />
              <TextField control={control} name="businessName" label={t('fields.businessName')} />
              <ChipsField
                control={control}
                name="businessType"
                label={t('fields.businessType')}
                options={businessTypes}
              />
              <TextField
                control={control}
                name="contactName"
                label={t('fields.contactName')}
                autoComplete="name"
              />
            </>
          ),
        },
        {
          title: t('setup.location'),
          fields: ['address', 'localityId', 'gst'],
          content: (
            <>
              <AddressField control={control} name="address" />
              <LocalityField control={control} name="localityId" />
              <TextField
                control={control}
                name="gst"
                label={t('fields.gst')}
                placeholder="33ABCDE1234F1Z5"
                autoCapitalize="characters"
                maxLength={15}
              />
            </>
          ),
        },
      ]}
    />
  );
}
