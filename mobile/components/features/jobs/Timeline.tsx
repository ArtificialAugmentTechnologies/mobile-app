import type { Application, ApplicationStatus } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';

const STEPS: ApplicationStatus[] = ['applied', 'shortlisted', 'confirmed', 'completed'];

/** What has happened, then what is still to come. Nothing follows a rejection. */
function stepsFor({ history, status }: Application) {
  const done = history.map((entry) => ({ ...entry, at: entry.at as string | null }));
  if (status === 'rejected') return done;
  const reached = STEPS.indexOf(status);
  const next = STEPS.filter((step, index) =>
    status === 'invited' ? index >= STEPS.indexOf('confirmed') : index > reached,
  );
  return [...done, ...next.map((step) => ({ status: step, at: null }))];
}

export function Timeline({ application }: { application: Application }) {
  const { t } = useTranslation();
  const { moment } = useDateText();
  const steps = stepsFor(application);

  return (
    <View>
      {steps.map(({ status, at }, index) => {
        const failed = status === 'rejected';
        const last = index === steps.length - 1;
        return (
          <View key={status} className="flex-row gap-4">
            <View className="items-center">
              <View
                className={`h-8 w-8 items-center justify-center rounded-full ${
                  failed ? 'bg-errorSoft' : at ? 'bg-primary' : 'border-2 border-border bg-surface'
                }`}
              >
                {at && (
                  <Icon
                    name={failed ? 'close' : 'check'}
                    size={18}
                    color={failed ? 'errorText' : 'onPrimary'}
                  />
                )}
              </View>
              {!last && (
                <View
                  className={`w-0.5 flex-1 ${steps[index + 1]?.at ? 'bg-primary' : 'bg-border'}`}
                />
              )}
            </View>
            <View className={`flex-1 pt-1 ${last ? '' : 'pb-6'}`}>
              <Text variant="bodyStrong" color={at ? 'textPrimary' : 'textSecondary'}>
                {t(`status.${status}`)}
              </Text>
              <Text variant="caption" color="textSecondary" tabular>
                {at ? moment(at) : t('application.toCome')}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
