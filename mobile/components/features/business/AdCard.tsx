import { jobRoleById, type JobAd } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, Card, ProgressBar, Text } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useLocale } from '@/i18n';
import { RoleTile } from '../jobs/JobCard';

export const waiting = ({ candidates }: JobAd) =>
  candidates.filter(({ status }) => status === 'applied').length;

export function AdCard({ ad }: { ad: JobAd }) {
  const locale = useLocale();
  const { day } = useDateText();
  const { id, roleId, date } = ad.job;
  return (
    <Card
      accessibilityLabel={`${jobRoleById(roleId)?.name[locale]}, ${day(date)}`}
      onPress={() => router.push({ pathname: '/business/ad/[id]', params: { id } })}
    >
      <AdBody ad={ad} />
    </Card>
  );
}

/** The same facts at the top of the ad's own page, where there is nowhere further to go. */
export const AdSummary = ({ ad }: { ad: JobAd }) => (
  <Card>
    <AdBody ad={ad} />
  </Card>
);

function AdBody({ ad }: { ad: JobAd }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { day, hours } = useDateText();
  const { job } = ad;
  const fresh = waiting(ad);

  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-3">
        <RoleTile job={job} size={48} />
        <View className="flex-1 gap-0.5">
          <Text variant="h3">{jobRoleById(job.roleId)?.name[locale]}</Text>
          <Text variant="label" color="textSecondary" tabular>
            {`${day(job.date)} · ${hours(job)}`}
          </Text>
        </View>
      </View>
      <View className="gap-1.5">
        <Text variant="label" tabular>
          {t('ads.staffed', { number: job.filled, total: job.openings })}
        </Text>
        <ProgressBar
          value={job.filled / job.openings}
          tone={job.filled >= job.openings ? 'success' : 'primary'}
        />
      </View>
      {(fresh > 0 || job.boosted) && (
        <View className="flex-row flex-wrap gap-1.5">
          {fresh > 0 && (
            <Badge tone="warning" icon="person" label={t('ads.toReview', { number: fresh })} />
          )}
          {job.boosted && <Badge tone="accent" icon="sparkles" label={t('jobs.boosted')} />}
        </View>
      )}
    </View>
  );
}
