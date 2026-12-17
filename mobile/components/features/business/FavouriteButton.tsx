import type { WorkerCard } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { Icon, PressableScale } from '@/components/ui';
import { useSetFavourite } from '@/hooks/useBusiness';

export function FavouriteButton({ worker }: { worker: WorkerCard }) {
  const { t } = useTranslation();
  const save = useSetFavourite(worker.id);
  // Shows the new state at once; falls back to the real one if saving fails.
  const on = save.isPending ? save.variables : worker.favourite;
  return (
    <PressableScale
      onPress={() => save.mutate(!on)}
      accessibilityLabel={t(on ? 'workers.unfavourite' : 'workers.favourite')}
      accessibilityState={{ selected: on }}
      className="h-12 w-12 items-center justify-center rounded-full bg-surface"
    >
      <Icon name="heart" size={22} color={on ? 'error' : 'textSecondary'} filled={on} />
    </PressableScale>
  );
}
