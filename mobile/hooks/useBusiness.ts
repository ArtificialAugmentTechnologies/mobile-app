import type { AttendanceMark, Decision, JobDraft, PlanId, TalentFilters } from '@app/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { showToast } from '@/components/ui';
import { businessApi } from '@/services/api';
import { errorCode } from '@/services/errors';
import { useSession } from '@/store/session';

const useUserId = () => useSession((state) => state.user?.id ?? '');

export function useOverview() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['business', userId, 'overview'],
    queryFn: () => businessApi.overview(userId),
  });
}

export function useAds() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['business', userId, 'ads'],
    queryFn: () => businessApi.ads(userId),
    // While someone is deciding on an invitation, check back for their answer.
    refetchInterval: ({ state }) =>
      state.data?.some(({ candidates }) => candidates.some(({ status }) => status === 'invited'))
        ? 4000
        : false,
  });
}

/** One ad, from the same cache as the list so both always agree. */
export function useAd(jobId: string) {
  const query = useAds();
  return { ...query, ad: query.data?.find(({ job }) => job.id === jobId) };
}

export function useTalent(filters: TalentFilters) {
  const userId = useUserId();
  return useQuery({
    queryKey: ['business', userId, 'talent', filters],
    queryFn: () => businessApi.talent(userId, filters),
    placeholderData: (previous) => previous,
  });
}

function useBusinessMutation<Input, Output>(
  run: (userId: string, input: Input) => Promise<Output>,
) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (input: Input) => run(userId, input),
    onError: (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ['business', userId] }),
        // New ads also appear in the worker's feed.
        client.invalidateQueries({ queryKey: ['jobs', userId] }),
      ]),
  });
}

export const usePostJob = () =>
  useBusinessMutation((userId, draft: JobDraft) => businessApi.post(userId, draft));
export const useDecide = (jobId: string) =>
  useBusinessMutation((userId, { ids, decision }: { ids: string[]; decision: Decision }) =>
    businessApi.decide(userId, jobId, ids, decision),
  );
export const useInviteWorker = (workerId: string) =>
  useBusinessMutation((userId, jobId: string) => businessApi.inviteWorker(userId, jobId, workerId));
export const useSetFavourite = (workerId: string) =>
  useBusinessMutation((userId, favourite: boolean) =>
    businessApi.setFavourite(userId, workerId, favourite),
  );
export const useMark = (jobId: string) =>
  useBusinessMutation((userId, { id, mark }: { id: string; mark: AttendanceMark }) =>
    businessApi.mark(userId, jobId, id, mark),
  );
export const useRateWorker = (jobId: string) =>
  useBusinessMutation((userId, { id, stars }: { id: string; stars: number }) =>
    businessApi.rate(userId, jobId, id, stars),
  );
export const usePayStaff = (jobId: string) =>
  useBusinessMutation((userId, _: void) => businessApi.pay(userId, jobId));
export const useChoosePlan = () =>
  useBusinessMutation((userId, planId: PlanId) => businessApi.choosePlan(userId, planId));
