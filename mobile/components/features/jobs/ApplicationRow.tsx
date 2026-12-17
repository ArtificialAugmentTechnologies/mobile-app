import { jobRoleById, shiftPay, type Application } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, PriceTag, StatusPill, Text } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useLocale } from '@/i18n';
import { RoleTile } from './JobCard';

interface ApplicationRowProps {
  application: Application;
  /** Defaults to opening the application, or the invitation if it needs an answer. */
  onPress?: () => void;
}

export function ApplicationRow({ application, onPress }: ApplicationRowProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { day, hours } = useDateText();
  const { id, job, status, payment } = application;
  const role = jobRoleById(job.roleId)?.name[locale] ?? '';

  return (
    <Card
      accessibilityLabel={`${role}, ${job.business.name}, ${t(`status.${status}`)}`}
      onPress={
        onPress ??
        (() =>
          status === 'invited'
            ? router.push({ pathname: '/worker/invite/[id]', params: { id } })
            : router.push({ pathname: '/worker/application/[id]', params: { id } }))
      }
    >
      <View className="gap-3">
        <View className="flex-row items-center gap-3">
          <RoleTile job={job} size={48} />
          <View className="flex-1 gap-0.5">
            <Text variant="h3">{role}</Text>
            <Text variant="label" color="textSecondary">
              {job.business.name}
            </Text>
          </View>
          <PriceTag amount={payment?.amount ?? shiftPay(job)} />
        </View>
        <Text variant="label" tabular>{`${day(job.date)} · ${hours(job)}`}</Text>
        <View className="flex-row flex-wrap gap-1.5">
          <StatusPill status={status} />
          {payment && <StatusPill status={payment.status} />}
        </View>
      </View>
    </Card>
  );
}
