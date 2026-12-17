import {
  APPLICATION_STATUSES,
  LOCALE_NAMES,
  LOCALES,
  PAYMENT_STATUSES,
  SERVICE_PROGRESS,
  VERTICALS,
  type AnyStatus,
} from '@app/shared';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  Chip,
  DistanceTag,
  EmptyState,
  IconButton,
  Input,
  OtpInput,
  PriceTag,
  RatingStars,
  SegmentedControl,
  showToast,
  Skeleton,
  StatusPill,
  StepProgress,
  Text,
  toIconName,
  VerifiedBadge,
} from '@/components/ui';
import { useLocale } from '@/i18n';
import { useSettings } from '@/store/settings';
import { radii, spacing, typeScale, type TextVariant } from '@/theme/tokens';

/** Section names are component names, so they stay in English on purpose. */
function Section({ name, children }: { name: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text variant="label" color="textSecondary">
        {name}
      </Text>
      {children}
    </View>
  );
}

const Row = ({ children }: { children: ReactNode }) => (
  <View className="flex-row flex-wrap items-center gap-2">{children}</View>
);

const ALL_STATUSES: AnyStatus[] = [
  ...new Set<AnyStatus>([
    ...APPLICATION_STATUSES,
    ...SERVICE_PROGRESS,
    'cancelled',
    ...PAYMENT_STATUSES,
  ]),
];

const noop = () => undefined;

export default function Gallery() {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const { themeMode, setThemeMode, setLanguage } = useSettings();
  const [vertical, setVertical] = useState(VERTICALS[0]?.id);
  const [shift, setShift] = useState<'morning' | 'evening' | 'night'>('evening');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('98765');
  const [otp, setOtp] = useState('123');
  const [stars, setStars] = useState(4);
  const [step, setStep] = useState(2);
  const [busy, setBusy] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const verticalChips = (
    <Row>
      {VERTICALS.map((item) => (
        <Chip
          key={item.id}
          label={item.name[locale]}
          icon={toIconName(item.icon)}
          accent={item.accent}
          selected={item.id === vertical}
          onPress={() => setVertical(item.id)}
        />
      ))}
    </Row>
  );

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center gap-3 px-4 py-2">
        <IconButton
          icon="back"
          label={t('common.back')}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        <Text variant="h2" style={{ flexShrink: 1 }}>
          {t('gallery.title')}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: spacing[4],
          paddingBottom: insets.bottom + spacing[10],
          gap: spacing[8],
        }}
      >
        <Section name="Theme and language">
          <SegmentedControl
            accessibilityLabel={t('theme.title')}
            value={themeMode}
            onChange={setThemeMode}
            options={(['system', 'light', 'dark'] as const).map((value) => ({
              value,
              label: t(`theme.${value}`),
            }))}
          />
          <Row>
            {LOCALES.map((code) => (
              <Chip
                key={code}
                label={LOCALE_NAMES[code]}
                selected={code === locale}
                onPress={() => setLanguage(code)}
              />
            ))}
          </Row>
        </Section>

        <Section name="Card, PriceTag, DistanceTag, Badge, RatingStars">
          <Card stripe={VERTICALS[0]?.accent} onPress={() => setSheetOpen(true)}>
            <View className="gap-3">
              <View className="flex-row items-center gap-3">
                <Avatar name="Murugan Caterers" />
                <View className="flex-1 gap-0.5">
                  <View className="flex-row items-center gap-1">
                    <Text variant="label" color="textSecondary" style={{ flexShrink: 1 }}>
                      Murugan Caterers
                    </Text>
                    <VerifiedBadge compact />
                  </View>
                  <Text variant="h3">{t('gallery.jobTitle')}</Text>
                </View>
              </View>
              <Text color="textSecondary">{t('gallery.jobMeta')}</Text>
              <View className="flex-row flex-wrap items-center justify-between gap-2">
                <PriceTag amount={750} unit="perShift" size="lg" />
                <DistanceTag metres={2340} />
              </View>
              <Row>
                <Badge label={t('gallery.urgent')} tone="error" icon="zap" />
                <Badge label={t('gallery.food')} tone="success" icon="catering" />
                <Badge label={t('gallery.boosted')} tone="accent" />
                <Badge label={t('gallery.festival')} />
              </Row>
              <View className="flex-row items-center justify-between gap-2">
                <RatingStars value={4.6} count={128} />
                <Text variant="caption" color="textSecondary" tabular>
                  {t('gallery.slots', { filled: 3, total: 10 })}
                </Text>
              </View>
            </View>
          </Card>
        </Section>

        <Section name="Button">
          <Button hero label={t('gallery.apply')} icon="check" onPress={noop} loading={busy} />
          <Button label={t('gallery.save')} onPress={noop} loading={busy} />
          <Button variant="secondary" label={t('gallery.skip')} onPress={noop} />
          <Button variant="danger" label={t('gallery.cancelShift')} onPress={noop} />
          <Button label={t('gallery.save')} onPress={noop} disabled />
          <Button
            variant="ghost"
            label={t('gallery.toggleLoading')}
            onPress={() => setBusy((value) => !value)}
          />
        </Section>

        <Section name="Chip">{verticalChips}</Section>

        <Section name="StatusPill">
          <Row>
            {ALL_STATUSES.map((status) => (
              <StatusPill key={status} status={status} />
            ))}
          </Row>
        </Section>

        <Section name="SegmentedControl">
          <SegmentedControl
            accessibilityLabel={t('gallery.evening')}
            value={shift}
            onChange={setShift}
            options={(['morning', 'evening', 'night'] as const).map((value) => ({
              value,
              label: t(`gallery.${value}`),
            }))}
          />
        </Section>

        <Section name="Input">
          <Input
            label={t('gallery.name')}
            placeholder={t('gallery.namePlaceholder')}
            hint={t('gallery.nameHint')}
            value={name}
            onChangeText={setName}
          />
          <Input
            label={t('gallery.phone')}
            prefix="+91"
            icon="phone"
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={setPhone}
            error={/^[6-9]\d{9}$/.test(phone) ? undefined : t('gallery.phoneError')}
          />
        </Section>

        <Section name="OtpInput">
          <OtpInput
            value={otp}
            onChange={setOtp}
            error={otp.length === 6 && otp !== '123456' ? t('gallery.otpError') : undefined}
          />
        </Section>

        <Section name="StepProgress">
          <StepProgress
            steps={SERVICE_PROGRESS.map((status) => t(`status.${status}`))}
            current={step}
          />
          <SegmentedControl
            accessibilityLabel="StepProgress"
            value={String(step)}
            onChange={(value) => setStep(Number(value))}
            options={['0', '2', '4', '6'].map((value) => ({ value, label: value }))}
          />
        </Section>

        <Section name="RatingStars (input)">
          <RatingStars value={stars} onChange={setStars} />
        </Section>

        <Section name="Avatar, VerifiedBadge">
          <Row>
            <Avatar name="Priya Raman" size="lg" online />
            <Avatar name="கார்த்திக் குமார்" />
            <Avatar name="Selvam" size="sm" />
            <View>
              <VerifiedBadge />
            </View>
          </Row>
        </Section>

        <Section name="Skeleton">
          <Card>
            <View className="gap-3">
              <View className="flex-row items-center gap-3">
                <Skeleton width={48} height={48} radius={radii.full} />
                <View className="flex-1 gap-2">
                  <Skeleton width="40%" height={12} />
                  <Skeleton width="75%" height={18} />
                </View>
              </View>
              <Skeleton />
              <Skeleton width="60%" />
            </View>
          </Card>
        </Section>

        <Section name="EmptyState">
          <EmptyState
            title={t('gallery.emptyTitle')}
            body={t('gallery.emptyBody')}
            actionLabel={t('gallery.emptyAction')}
            onAction={() => setSheetOpen(true)}
          />
        </Section>

        <Section name="BottomSheet, Toast">
          <Button
            variant="secondary"
            label={t('gallery.openSheet')}
            onPress={() => setSheetOpen(true)}
          />
          <Button
            variant="secondary"
            label={t('gallery.showToast')}
            onPress={() => showToast(t('gallery.toastSuccess'), 'success')}
          />
        </Section>

        <Section name="Text">
          {(Object.keys(typeScale) as TextVariant[]).map((variant) => (
            <View key={variant} className="gap-0.5">
              <Text variant="caption" color="textSecondary">
                {variant}
              </Text>
              <Text variant={variant}>{t('gallery.jobTitle')}</Text>
            </View>
          ))}
        </Section>
      </ScrollView>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={t('gallery.sheetTitle')}
      >
        {verticalChips}
        <Button
          hero
          label={t('gallery.save')}
          onPress={() => {
            setSheetOpen(false);
            showToast(t('gallery.toastError'), 'error');
          }}
        />
      </BottomSheet>
    </View>
  );
}
