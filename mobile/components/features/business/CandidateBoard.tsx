import type { ApplicationStatus, Decision, JobAd } from '@app/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { Appear, Button, Chip, EmptyState, showToast, Text } from '@/components/ui';
import { USE_MOCK_API } from '@/config/app';
import { useDecide } from '@/hooks/useBusiness';
import { spacing } from '@/theme/tokens';
import { CandidateRow } from './CandidateRow';
import { CompareSheet } from './CompareSheet';

const TABS = ['applied', 'shortlisted', 'invited', 'confirmed', 'rejected'] as const;
type Tab = (typeof TABS)[number];
const MAX_COMPARE = 3;

/** Finished staff belong with the confirmed ones: both are people who got the job. */
const tabOf = (status: ApplicationStatus): Tab => (status === 'completed' ? 'confirmed' : status);

/** Everyone attached to one ad: filter, decide one by one, or pick several at once. */
export function CandidateBoard({ ad }: { ad: JobAd }) {
  const { t } = useTranslation();
  const decide = useDecide(ad.job.id);
  const [filter, setFilter] = useState<Tab>('applied');
  /** Candidate ids while picking several, otherwise `null`. */
  const [picked, setPicked] = useState<string[] | null>(null);
  const [comparing, setComparing] = useState(false);

  const inTab = (tab: Tab) => ad.candidates.filter(({ status }) => tabOf(status) === tab);
  const shown = inTab(filter);
  const canPick = (filter === 'applied' || filter === 'shortlisted') && shown.length > 1;
  const chosen = shown.filter(({ id }) => picked?.includes(id));

  const act = (ids: string[], decision: Decision) =>
    decide.mutate(
      { ids, decision },
      {
        onSuccess: () => {
          setPicked(null);
          setComparing(false);
          showToast(t(`decide.done.${decision}`), decision === 'reject' ? 'info' : 'success');
        },
      },
    );
  const toggle = (id: string) =>
    setPicked((current) =>
      current?.includes(id) ? current.filter((item) => item !== id) : [...(current ?? []), id],
    );

  return (
    <View className="gap-4">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing[2] }}
      >
        {TABS.map((tab) => {
          const count = inTab(tab).length;
          const label = t(`candidates.${tab}`);
          return (
            <Chip
              key={tab}
              label={count ? `${label} · ${count}` : label}
              selected={filter === tab}
              onPress={() => {
                setFilter(tab);
                setPicked(null);
              }}
            />
          );
        })}
      </ScrollView>

      {canPick && (
        <Button
          variant="ghost"
          compact
          label={t(picked ? 'candidates.stopPicking' : 'candidates.pickSeveral')}
          onPress={() => setPicked(picked ? null : [])}
        />
      )}
      {canPick && picked && (
        <View className="gap-2">
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Button
                variant="secondary"
                label={t('compare.button')}
                disabled={chosen.length < 2 || chosen.length > MAX_COMPARE}
                onPress={() => setComparing(true)}
              />
            </View>
            <View className="flex-1">
              <Button
                label={t('decide.inviteNumber', { number: chosen.length })}
                disabled={chosen.length === 0}
                loading={decide.isPending}
                onPress={() =>
                  act(
                    chosen.map(({ id }) => id),
                    'invite',
                  )
                }
              />
            </View>
          </View>
          <Text variant="caption" color="textSecondary">
            {t('compare.hint')}
          </Text>
        </View>
      )}

      {filter === 'invited' && shown.length > 0 && USE_MOCK_API && (
        <Text variant="caption" color="textSecondary">
          {t('candidates.demoAnswers')}
        </Text>
      )}

      {shown.length === 0 ? (
        <EmptyState
          icon="people"
          title={t('candidates.emptyTitle')}
          body={t('candidates.emptyBody')}
        />
      ) : (
        shown.map((candidate, index) => (
          <Appear key={candidate.id} index={index}>
            <CandidateRow
              job={ad.job}
              candidate={candidate}
              busy={decide.isPending}
              onDecide={(decision) => act([candidate.id], decision)}
              selection={
                picked
                  ? {
                      selected: picked.includes(candidate.id),
                      toggle: () => toggle(candidate.id),
                    }
                  : undefined
              }
            />
          </Appear>
        ))
      )}

      <CompareSheet
        open={comparing}
        onClose={() => setComparing(false)}
        people={chosen}
        onInvite={({ id }) => act([id], 'invite')}
      />
    </View>
  );
}
