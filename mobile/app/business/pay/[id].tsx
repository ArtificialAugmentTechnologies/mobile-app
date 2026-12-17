import { billFor, formatRupees } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BillRow } from '@/components/features/business/BillRow';
import { SuccessAnimation } from '@/components/features/SuccessAnimation';
import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Screen,
  Skeleton,
  StatusPill,
  Text,
} from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';
import { useAd, usePayStaff } from '@/hooks/useBusiness';
import { useDateText } from '@/hooks/useDateText';
import { useSession } from '@/store/session';

/** Pays everyone who worked the shift; afterwards the same page is the invoice. */
export default function PayStaff() {
  const { t } = useTranslation();
  const { day, hours } = useDateText();
  const { id } = useLocalSearchParams<{ id: string }>();
  const business = useSession((state) => state.user?.profiles.business);
  const { ad, isPending, error, refetch } = useAd(id);
  const pay = usePayStaff(id);
  const [confirming, setConfirming] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/business/dashboard'));

  const people = ad?.candidates.flatMap(({ id: key, worker, payment }) =>
    payment ? [{ key, name: worker.name, ...payment }] : [],
  );
  if (!ad || !people?.length) {
    return (
      <Screen title={t('pay.title')} onBack={back}>
        {isPending ? (
          <Skeleton height={280} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <EmptyState icon="wallet" title={t('pay.nothing')} />
        )}
      </Screen>
    );
  }

  const due = people.filter(({ status }) => status === 'pending');
  const settled = due.length === 0;
  const bill = billFor((settled ? people : due).map(({ amount }) => amount));

  return (
    <Screen
      title={t(settled ? 'pay.invoice' : 'pay.title')}
      subtitle={`${day(ad.job.date)} · ${hours(ad.job)}`}
      onBack={back}
      footer={
        settled ? undefined : (
          <Button
            hero
            label={t('pay.payNow', { amount: formatRupees(bill.total) })}
            onPress={() => setConfirming(true)}
          />
        )
      }
    >
      {pay.isSuccess && settled && (
        <View className="items-center">
          <SuccessAnimation />
          <Text variant="h2" align="center">
            {t('pay.done')}
          </Text>
        </View>
      )}
      {settled && (
        <View className="gap-0.5">
          <Text variant="bodyStrong">{business?.businessName}</Text>
          <Text variant="caption" color="textSecondary">
            {business?.address}
          </Text>
          {!!business?.gst && (
            <Text variant="caption" color="textSecondary">{`GST ${business.gst}`}</Text>
          )}
        </View>
      )}
      <Card>
        <View className="gap-4">
          {people.map(({ key, name, amount, status }) => (
            <View key={key} className="flex-row items-center gap-3">
              <Avatar name={name} size="sm" />
              <View className="flex-1 gap-1">
                <Text variant="bodyStrong">{name}</Text>
                <StatusPill status={status} />
              </View>
              <Text variant="price" tabular>
                {formatRupees(amount)}
              </Text>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <View className="gap-2">
          <BillRow label={t('pay.wages')} value={bill.wages} />
          <BillRow label={t('pay.commission')} value={bill.commission} />
          <View className="border-t border-border pt-2">
            <BillRow strong label={t('pay.total')} value={bill.total} />
          </View>
        </View>
      </Card>
      <Text variant="caption" color="textSecondary">
        {t('pay.fullPay')}
      </Text>

      <BottomSheet
        open={confirming}
        onClose={() => setConfirming(false)}
        title={t('pay.confirmTitle', { amount: formatRupees(bill.total) })}
      >
        <Text color="textSecondary">{t('pay.confirmBody', { number: due.length })}</Text>
        {USE_MOCK_API && (
          <Text variant="label" color="infoText">
            {t('pay.testOnly')}
          </Text>
        )}
        <Button
          hero
          label={t('pay.payUpi')}
          loading={pay.isPending}
          onPress={() => pay.mutate(undefined, { onSuccess: () => setConfirming(false) })}
        />
        <Button variant="ghost" label={t('pay.notYet')} onPress={() => setConfirming(false)} />
      </BottomSheet>
    </Screen>
  );
}
