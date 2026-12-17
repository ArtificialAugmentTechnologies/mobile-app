import { zodResolver } from '@hookform/resolvers/zod';
import {
  billFor,
  BOOST_PRICE,
  BRING_ITEMS,
  draftShiftPay,
  DRESS_CODES,
  formatRupees,
  JOB_ROLES,
  JOB_TAGS,
  JOB_TEMPLATES,
  jobDraftSchema,
  type JobDraft,
  type JobDraftInput,
  type JobTemplate,
} from '@app/shared';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BillRow } from '@/components/features/business/BillRow';
import { AdPreview, DraftStrip } from '@/components/features/business/AdPreview';
import { LocalityField, AddressField } from '@/components/features/profile/fields';
import { Success } from '@/components/features/Success';
import {
  ChipsField,
  DaysField,
  StepperField,
  TextField,
  ToggleField,
  Wizard,
} from '@/components/form';
import { Button, Card, Chip, Icon, Text, toIconName } from '@/components/ui';
import { usePostJob } from '@/hooks/useBusiness';
import { useLocale } from '@/i18n';
import { formatTime } from '@/services/format';
import { useSession } from '@/store/session';

export default function PostJob() {
  const { t } = useTranslation();
  const locale = useLocale();
  const business = useSession((state) => state.user?.profiles.business);
  const post = usePostJob();
  const [templateId, setTemplateId] = useState<string | null>(null);

  const form = useForm<JobDraftInput, unknown, JobDraft>({
    resolver: zodResolver(jobDraftSchema),
    defaultValues: {
      openings: 5,
      dates: [],
      weeks: 1,
      startsAt: 9 * 60,
      hours: 6,
      pay: 700,
      payUnit: 'perShift',
      tags: [],
      dressCode: 'neatCasual',
      bring: ['idCard'],
      description: '',
      address: business?.address ?? '',
      localityId: business?.localityId,
      boosted: false,
    },
  });
  const { control, setValue, reset, getValues } = form;
  const draft = useWatch({ control });

  const exit = useCallback(
    () => (router.canGoBack() ? router.back() : router.replace('/business/dashboard')),
    [],
  );

  if (post.isSuccess) {
    return (
      <Success title={t('post.doneTitle')} body={t('post.doneBody', { number: post.data.length })}>
        <Button hero label={t('setup.start')} onPress={exit} />
        <Button
          variant="ghost"
          label={t('dashboard.findWorkers')}
          onPress={() =>
            router.replace({ pathname: '/business/talent', params: { jobId: post.data[0]?.id } })
          }
        />
      </Success>
    );
  }

  const applyTemplate = (template: JobTemplate) => {
    setTemplateId(template.id);
    // Keeps the days, place and words already entered.
    reset({ ...getValues(), ...template.draft });
  };
  // The business's own kind of work first.
  const templates = [...JOB_TEMPLATES].sort(
    (a, b) =>
      Number(b.verticalId === business?.businessType) -
      Number(a.verticalId === business?.businessType),
  );

  const who = (
    <>
      <View className="gap-3">
        <Text variant="label">{t('post.template')}</Text>
        {templates.map((template) => (
          <Card
            key={template.id}
            onPress={() => applyTemplate(template)}
            accessibilityLabel={template.name[locale]}
          >
            <View className="flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-md bg-primarySoft">
                <Icon name={toIconName(template.icon)} size={24} color="primaryText" />
              </View>
              <Text variant="bodyStrong" style={{ flex: 1 }}>
                {template.name[locale]}
              </Text>
              <Icon
                name={templateId === template.id ? 'success' : 'chevronRight'}
                color={templateId === template.id ? 'success' : 'textSecondary'}
              />
            </View>
          </Card>
        ))}
      </View>
      <ChipsField
        control={control}
        name="roleId"
        label={t('post.role')}
        options={JOB_ROLES.map(({ id, name }) => ({ value: id, label: name[locale] }))}
      />
      <StepperField
        control={control}
        name="openings"
        label={t('post.people')}
        min={1}
        max={100}
        step={1}
      />
    </>
  );

  const when = (
    <>
      <DaysField control={control} name="dates" label={t('post.days')} />
      <StepperField
        control={control}
        name="startsAt"
        label={t('post.startsAt')}
        min={0}
        max={23 * 60 + 30}
        step={30}
        format={formatTime}
      />
      <StepperField
        control={control}
        name="hours"
        label={t('jobs.length')}
        min={1}
        max={14}
        step={1}
        format={(hours) => t('jobs.hours', { hours })}
      />
      <StepperField
        control={control}
        name="weeks"
        label={t('post.repeat')}
        min={1}
        max={8}
        step={1}
        format={(weeks) => (weeks === 1 ? t('post.once') : t('post.weeks', { weeks }))}
      />
    </>
  );

  const payUnit = draft.payUnit ?? 'perShift';
  const switchUnit = (unit: typeof payUnit) => {
    if (unit === payUnit) return;
    const { pay, hours } = getValues();
    // Converts, so ₹800 a shift doesn't turn into ₹800 an hour.
    const converted = unit === 'perHour' ? pay / hours : pay * hours;
    const step = unit === 'perHour' ? 5 : 50;
    setValue('payUnit', unit);
    setValue('pay', Math.min(5000, Math.max(50, Math.round(converted / step) * step)));
  };
  const perPerson = draftShiftPay({
    pay: draft.pay ?? 0,
    payUnit,
    startsAt: draft.startsAt ?? 0,
    hours: draft.hours ?? 1,
  });
  const bill = billFor(Array<number>(draft.openings ?? 1).fill(perPerson));

  const pay = (
    <>
      <View className="flex-row gap-2">
        {(['perShift', 'perHour'] as const).map((unit) => (
          <Chip
            key={unit}
            label={t(`post.${unit}`)}
            selected={payUnit === unit}
            onPress={() => switchUnit(unit)}
          />
        ))}
      </View>
      <StepperField
        control={control}
        name="pay"
        label={t('post.payEach')}
        min={50}
        max={5000}
        step={payUnit === 'perHour' ? 5 : 50}
        format={formatRupees}
      />
      <ChipsField
        multiple
        control={control}
        name="tags"
        label={t('post.perks')}
        options={JOB_TAGS.map((value) => ({ value, label: t(`tags.${value}`) }))}
      />
      <Card>
        <View className="gap-2">
          <BillRow label={t('pay.wages')} value={bill.wages} />
          <BillRow label={t('pay.commission')} value={bill.commission} />
          <View className="border-t border-border pt-2">
            <BillRow strong label={t('post.costPerShift')} value={bill.total} />
          </View>
        </View>
      </Card>
    </>
  );

  const details = (
    <>
      <TextField
        control={control}
        name="description"
        label={t('post.describe')}
        placeholder={t('post.describePlaceholder')}
        multiline
        maxLength={600}
      />
      <ChipsField
        control={control}
        name="dressCode"
        label={t('jobs.dress')}
        options={DRESS_CODES.map((value) => ({ value, label: t(`dress.${value}`) }))}
      />
      <ChipsField
        multiple
        control={control}
        name="bring"
        label={t('jobs.bring')}
        options={BRING_ITEMS.map((value) => ({ value, label: t(`bring.${value}`) }))}
      />
      <AddressField control={control} name="address" />
      <LocalityField control={control} name="localityId" />
    </>
  );

  return (
    <Wizard
      form={form}
      submitLabel={t('post.publish')}
      submitting={post.isPending}
      onSubmit={(value) => post.mutate(value)}
      onExit={exit}
      preview={<DraftStrip draft={draft} />}
      steps={[
        { title: t('post.whoTitle'), fields: ['roleId', 'openings'], content: who },
        {
          title: t('post.whenTitle'),
          fields: ['dates', 'startsAt', 'hours', 'weeks'],
          content: when,
        },
        { title: t('post.payTitle'), fields: ['pay', 'payUnit', 'tags'], content: pay },
        {
          title: t('post.detailsTitle'),
          fields: ['description', 'dressCode', 'bring', 'address', 'localityId'],
          content: details,
        },
        {
          title: t('post.reviewTitle'),
          fields: ['boosted'],
          content: (
            <>
              <AdPreview draft={draft} />
              <Card>
                <ToggleField
                  control={control}
                  name="boosted"
                  label={t('post.boost', { price: formatRupees(BOOST_PRICE) })}
                  hint={t('post.boostHint')}
                />
              </Card>
            </>
          ),
        },
      ]}
    />
  );
}
