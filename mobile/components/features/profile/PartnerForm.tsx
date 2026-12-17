import { zodResolver } from '@hookform/resolvers/zod';
import { partnerProfileSchema, type Profile, type ProfileInput } from '@app/shared';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { PhotoField, StepperField, TextField } from '@/components/form';
import { formatTime } from '@/services/format';
import { AddressField, LocalityField } from './fields';
import { ProfileWizard } from './ProfileWizard';
import { ServicesField } from './ServicesField';

const DAY = 24 * 60;

export function PartnerForm({ saved }: { saved?: Profile<'partner'> }) {
  const { t } = useTranslation();
  const form = useForm<ProfileInput<'partner'>, unknown, Profile<'partner'>>({
    resolver: zodResolver(partnerProfileSchema),
    defaultValues: saved ?? {
      shopName: '',
      ownerName: '',
      address: '',
      services: [],
      opensAt: 8 * 60,
      closesAt: 20 * 60,
      serviceRadiusKm: 5,
    },
  });
  const { control } = form;

  const yourShop = (
    <>
      <PhotoField
        control={control}
        name="photoUri"
        label={t('photo.shop')}
        hint={t('photo.shopHint')}
      />
      <TextField control={control} name="shopName" label={t('fields.shopName')} />
      <TextField
        control={control}
        name="ownerName"
        label={t('fields.ownerName')}
        autoComplete="name"
      />
      <AddressField control={control} name="address" />
      <LocalityField control={control} name="localityId" />
    </>
  );

  const hoursArea = (
    <>
      <StepperField
        control={control}
        name="opensAt"
        label={t('fields.opensAt')}
        min={0}
        max={DAY}
        step={30}
        format={formatTime}
      />
      <StepperField
        control={control}
        name="closesAt"
        label={t('fields.closesAt')}
        min={0}
        max={DAY}
        step={30}
        format={formatTime}
      />
      <StepperField
        control={control}
        name="serviceRadiusKm"
        label={t('fields.radius')}
        min={0}
        max={20}
        step={1}
        format={(km) => (km === 0 ? t('fields.shopOnly') : t('common.distanceKm', { value: km }))}
      />
      <PhotoField
        shape="card"
        control={control}
        name="idPhotoUri"
        label={t('photo.id')}
        hint={t('photo.partnerIdHint')}
      />
    </>
  );

  return (
    <ProfileWizard
      role="partner"
      form={form}
      steps={[
        {
          title: t('setup.yourShop'),
          fields: ['shopName', 'ownerName', 'address', 'localityId'],
          content: yourShop,
        },
        {
          title: t('setup.servicesPrices'),
          fields: ['services'],
          content: <ServicesField control={control} />,
        },
        {
          title: t('setup.hoursArea'),
          fields: ['opensAt', 'closesAt', 'serviceRadiusKm'],
          content: hoursArea,
        },
      ]}
    />
  );
}
