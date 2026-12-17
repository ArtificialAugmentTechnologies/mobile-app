import { formatRupees, PLANS, type PlanId, type SubscriptionPlan } from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Appear,
  Badge,
  Button,
  Card,
  ErrorState,
  Icon,
  Screen,
  showToast,
  Skeleton,
  Text,
} from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';
import { useChoosePlan, useOverview } from '@/hooks/useBusiness';
import { useTheme } from '@/theme/ThemeProvider';

export default function Plans() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: overview, error, refetch } = useOverview();
  const choose = useChoosePlan();
  const stripes: Record<PlanId, string | undefined> = {
    free: undefined,
    pro: colors.primary,
    premium: colors.accent,
  };

  const features = ({ adsPerMonth, boostsPerMonth, prioritySupport }: SubscriptionPlan) => [
    {
      on: true,
      text: adsPerMonth ? t('plans.ads', { number: adsPerMonth }) : t('plans.adsNoLimit'),
    },
    {
      on: boostsPerMonth > 0,
      text: boostsPerMonth ? t('plans.boosts', { number: boostsPerMonth }) : t('plans.noBoosts'),
    },
    { on: prioritySupport, text: t('plans.support') },
  ];

  return (
    <Screen
      title={t('plans.title')}
      subtitle={t('plans.subtitle')}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/business/dashboard'))}
    >
      {USE_MOCK_API && <Badge tone="info" icon="info" label={t('plans.testOnly')} />}
      {error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !overview ? (
        <>
          <Skeleton height={200} />
          <Skeleton height={200} />
        </>
      ) : (
        PLANS.map((plan, index) => {
          const current = plan.id === overview.planId;
          const name = t(`plans.names.${plan.id}`);
          return (
            <Appear key={plan.id} index={index}>
              <Card stripe={stripes[plan.id]}>
                <View className="gap-4">
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="flex-1">
                      <Text variant="h2">{name}</Text>
                      <View className="flex-row items-baseline gap-1">
                        <Text variant="priceLarge" color="accentText" tabular>
                          {formatRupees(plan.monthlyPrice)}
                        </Text>
                        <Text variant="caption" color="textSecondary">
                          {t('plans.perMonth')}
                        </Text>
                      </View>
                    </View>
                    {current ? (
                      <Badge tone="success" icon="check" label={t('plans.current')} />
                    ) : (
                      plan.id === 'premium' && (
                        <Badge tone="accent" icon="sparkles" label={t('plans.best')} />
                      )
                    )}
                  </View>
                  <View className="gap-2">
                    {features(plan).map(({ on, text }) => (
                      <View key={text} className="flex-row items-center gap-2">
                        <Icon
                          name={on ? 'check' : 'minus'}
                          size={18}
                          color={on ? 'successText' : 'textSecondary'}
                        />
                        <Text color={on ? 'textPrimary' : 'textSecondary'} style={{ flex: 1 }}>
                          {text}
                        </Text>
                      </View>
                    ))}
                  </View>
                  {!current && (
                    <Button
                      variant={plan.id === 'free' ? 'secondary' : 'primary'}
                      label={t('plans.choose', { plan: name })}
                      loading={choose.isPending && choose.variables === plan.id}
                      disabled={choose.isPending && choose.variables !== plan.id}
                      onPress={() =>
                        choose.mutate(plan.id, {
                          onSuccess: () => showToast(t('plans.changed'), 'success'),
                        })
                      }
                    />
                  )}
                </View>
              </Card>
            </Appear>
          );
        })
      )}
    </Screen>
  );
}
