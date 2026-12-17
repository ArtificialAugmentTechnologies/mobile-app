import { formatRupees, SPOKEN_LANGUAGE_NAMES, type Candidate, type WorkerCard } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { Avatar, BottomSheet, Button, Text } from '@/components/ui';
import { useDistanceText } from '../jobs/JobCard';

interface CompareSheetProps {
  open: boolean;
  onClose: () => void;
  people: Candidate[];
  onInvite: (candidate: Candidate) => void;
}

interface Row {
  label: string;
  show: (worker: WorkerCard) => string;
  /** Higher is better. Left out where there is no "best". */
  score?: (worker: WorkerCard) => number;
}

const COLUMN = 148;

/** Side by side, with the best value in each row picked out. */
export function CompareSheet({ open, onClose, people, onInvite }: CompareSheetProps) {
  const { t } = useTranslation();
  const distance = useDistanceText();

  const rows: Row[] = [
    { label: t('compare.rating'), show: (w) => w.rating.toFixed(1), score: (w) => w.rating },
    { label: t('compare.jobs'), show: (w) => String(w.jobsDone), score: (w) => w.jobsDone },
    {
      label: t('compare.distance'),
      show: (w) => distance(w.distanceM),
      score: (w) => -w.distanceM,
    },
    {
      label: t('compare.pay'),
      show: (w) => formatRupees(w.expectedPay),
      score: (w) => -w.expectedPay,
    },
    {
      label: t('compare.verified'),
      show: (w) => t(w.verified ? 'compare.yes' : 'compare.no'),
      score: (w) => Number(w.verified),
    },
    {
      label: t('compare.skills'),
      show: (w) => w.skills.map((skill) => t(`skills.${skill}`)).join(', '),
    },
    {
      label: t('compare.languages'),
      show: (w) => w.languages.map((code) => SPOKEN_LANGUAGE_NAMES[code]).join(', '),
    },
  ];

  return (
    <BottomSheet open={open} onClose={onClose} title={t('compare.title')}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="gap-4">
          <View className="flex-row gap-3">
            {people.map(({ id, worker }) => (
              <View key={id} style={{ width: COLUMN }} className="items-center gap-2">
                <Avatar name={worker.name} />
                <Text variant="bodyStrong" align="center" numberOfLines={2}>
                  {worker.name}
                </Text>
              </View>
            ))}
          </View>
          {rows.map(({ label, show, score }) => {
            const scores = score ? people.map(({ worker }) => score(worker)) : [];
            // With everyone equal there is no winner to point at.
            const best = new Set(scores).size > 1 ? Math.max(...scores) : null;
            return (
              <View key={label} className="gap-1">
                <Text variant="caption" color="textSecondary">
                  {label}
                </Text>
                <View className="flex-row gap-3">
                  {people.map(({ id, worker }) => {
                    const wins = best !== null && score?.(worker) === best;
                    return (
                      <View
                        key={id}
                        style={{ width: COLUMN }}
                        className={`justify-center rounded-sm p-3 ${
                          wins ? 'bg-successSoft' : 'bg-surfaceAlt'
                        }`}
                      >
                        <Text
                          variant={wins ? 'bodyStrong' : 'label'}
                          color={wins ? 'successText' : 'textPrimary'}
                          align="center"
                          tabular
                        >
                          {show(worker)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
          <View className="flex-row gap-3">
            {people.map((person) => (
              <View key={person.id} style={{ width: COLUMN }}>
                <Button label={t('decide.invite')} onPress={() => onInvite(person)} />
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </BottomSheet>
  );
}
