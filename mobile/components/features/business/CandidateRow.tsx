import { jobRoleById, type Candidate, type Decision, type JobPost } from '@app/shared';
import { router } from 'expo-router';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Button, Card, Icon, PressableScale, StatusPill, Text } from '@/components/ui';
import { WorkerSummary } from './WorkerSummary';

interface CandidateRowProps {
  job: JobPost;
  candidate: Candidate;
  busy: boolean;
  onDecide: (decision: Decision) => void;
  /** Set while picking several people; tapping then selects instead of opening. */
  selection?: { selected: boolean; toggle: () => void };
}

/** Swipe right to shortlist, left to reject. The buttons do the same for anyone who can't swipe. */
export function CandidateRow({ job, candidate, busy, onDecide, selection }: CandidateRowProps) {
  const { t } = useTranslation();
  const swipe = useRef<SwipeableMethods>(null);
  const swiping = useRef(false);
  const { worker, status, note } = candidate;
  const undecided = status === 'applied' || status === 'shortlisted';
  const open = () => {
    // Lifting the finger at the end of a swipe also counts as a tap.
    if (swiping.current) return;
    router.push({
      pathname: '/business/worker/[id]',
      params: { id: worker.id, jobId: job.id },
    });
  };

  const card = (
    <Card
      accessibilityLabel={`${worker.name}, ${t(`status.${status}`)}`}
      onPress={selection?.toggle ?? open}
    >
      <View className="gap-3">
        <View className="flex-row gap-2">
          <View className="flex-1">
            <WorkerSummary worker={worker} skill={jobRoleById(job.roleId)?.skill} />
          </View>
          {selection && (
            <View
              className={`h-7 w-7 items-center justify-center rounded-full border-2 ${
                selection.selected ? 'border-primary bg-primary' : 'border-borderStrong'
              }`}
            >
              {selection.selected && <Icon name="check" size={16} color="onPrimary" />}
            </View>
          )}
        </View>
        {note !== '' && (
          <View className="rounded-sm bg-surfaceAlt p-3">
            <Text variant="label">{note}</Text>
          </View>
        )}
        {!undecided && <StatusPill status={status} />}
      </View>
    </Card>
  );

  if (selection || !undecided) return card;
  return (
    <View className="gap-2">
      <ReanimatedSwipeable
        ref={swipe}
        friction={1.6}
        leftThreshold={72}
        rightThreshold={72}
        overshootLeft={false}
        overshootRight={false}
        renderLeftActions={
          status === 'applied' ? () => <SwipeHint decision="shortlist" /> : undefined
        }
        renderRightActions={() => <SwipeHint decision="reject" />}
        onSwipeableOpenStartDrag={() => {
          swiping.current = true;
        }}
        onSwipeableClose={() => {
          swiping.current = false;
        }}
        onSwipeableOpen={(direction) => {
          swipe.current?.close();
          onDecide(direction === 'right' ? 'shortlist' : 'reject');
        }}
      >
        {card}
      </ReanimatedSwipeable>
      <View className="flex-row gap-2">
        <PressableScale
          onPress={() => onDecide('reject')}
          disabled={busy}
          accessibilityLabel={t('decide.reject')}
          className="h-[52px] w-[52px] items-center justify-center rounded-md bg-errorSoft"
        >
          <Icon name="close" color="errorText" />
        </PressableScale>
        {status === 'applied' && (
          <View className="flex-1">
            <Button
              variant="secondary"
              label={t('decide.shortlist')}
              disabled={busy}
              onPress={() => onDecide('shortlist')}
            />
          </View>
        )}
        <View className="flex-1">
          <Button label={t('decide.invite')} disabled={busy} onPress={() => onDecide('invite')} />
        </View>
      </View>
    </View>
  );
}

function SwipeHint({ decision }: { decision: 'shortlist' | 'reject' }) {
  const { t } = useTranslation();
  const reject = decision === 'reject';
  return (
    <View
      style={{ width: 112 }}
      className={`items-center justify-center gap-1 rounded-lg ${
        reject ? 'bg-errorSoft' : 'bg-successSoft'
      }`}
    >
      <Icon name={reject ? 'close' : 'check'} color={reject ? 'errorText' : 'successText'} />
      <Text variant="caption" align="center" color={reject ? 'errorText' : 'successText'}>
        {t(`decide.${decision}`)}
      </Text>
    </View>
  );
}
