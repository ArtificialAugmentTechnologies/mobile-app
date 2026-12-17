import type { JobListing } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { Icon, PressableScale } from '@/components/ui';
import { useSaveJob } from '@/hooks/useJobs';

export function BookmarkButton({ job }: { job: JobListing }) {
  const { t } = useTranslation();
  const save = useSaveJob(job.id);
  // Shows the new state at once; falls back to the real one if saving fails.
  const saved = save.isPending ? save.variables : job.saved;

  return (
    <PressableScale
      onPress={() => save.mutate(!saved)}
      accessibilityLabel={t(saved ? 'jobs.unsave' : 'jobs.save')}
      accessibilityState={{ selected: saved }}
      className="h-12 w-12 items-center justify-center rounded-full bg-surface"
    >
      <Icon
        name={saved ? 'bookmarked' : 'bookmark'}
        size={22}
        color={saved ? 'primaryText' : 'textSecondary'}
      />
    </PressableScale>
  );
}
