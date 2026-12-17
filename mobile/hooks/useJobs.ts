import type { JobFilters } from '@app/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { showToast } from '@/components/ui';
import { jobsApi } from '@/services/api';
import { errorCode } from '@/services/errors';
import { useSession } from '@/store/session';

const useUserId = () => useSession((state) => state.user?.id ?? '');

export function useJobList(filters: JobFilters) {
  const userId = useUserId();
  return useInfiniteQuery({
    queryKey: ['jobs', userId, 'list', filters],
    queryFn: ({ pageParam }) => jobsApi.list(userId, filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (page) => page.nextPage,
    // Keeps the old results on screen while a new filter loads, instead of flashing skeletons.
    placeholderData: (previous) => previous,
  });
}

export function useRecommended() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['jobs', userId, 'recommended'],
    queryFn: () => jobsApi.recommended(userId),
  });
}

export function useJob(jobId: string) {
  const userId = useUserId();
  return useQuery({
    queryKey: ['jobs', userId, 'job', jobId],
    queryFn: () => jobsApi.get(userId, jobId),
  });
}

export function useSavedJobs() {
  const userId = useUserId();
  return useQuery({ queryKey: ['jobs', userId, 'saved'], queryFn: () => jobsApi.saved(userId) });
}

export function useApplications() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['jobs', userId, 'applications'],
    queryFn: () => jobsApi.applications(userId),
  });
}

/** One application, read from the same cache as the list so both always agree. */
export function useApplication(id: string) {
  const query = useApplications();
  return { ...query, application: query.data?.find((item) => item.id === id) };
}

export function useWorkerSummary() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['jobs', userId, 'summary'],
    queryFn: () => jobsApi.summary(userId),
  });
}

/** Any change can affect several screens, so all job data refreshes before it counts as done. */
function useJobMutation<Input, Output>(run: (userId: string, input: Input) => Promise<Output>) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (input: Input) => run(userId, input),
    onError: (error) => showToast(t(`apiErrors.${errorCode(error)}`), 'error'),
    onSettled: () => client.invalidateQueries({ queryKey: ['jobs', userId] }),
  });
}

export const useSaveJob = (jobId: string) =>
  useJobMutation((userId, saved: boolean) => jobsApi.setSaved(userId, jobId, saved));
export const useApply = (jobId: string) =>
  useJobMutation((userId, note: string) => jobsApi.apply(userId, jobId, note));
export const useWithdraw = (applicationId: string) =>
  useJobMutation((userId, _: void) => jobsApi.withdraw(userId, applicationId));
export const useRespondToInvite = (applicationId: string) =>
  useJobMutation((userId, accept: boolean) =>
    jobsApi.respondToInvite(userId, applicationId, accept),
  );
export const useCheckIn = (applicationId: string) =>
  useJobMutation((userId, _: void) => jobsApi.checkIn(userId, applicationId));
export const useCheckOut = (applicationId: string) =>
  useJobMutation((userId, _: void) => jobsApi.checkOut(userId, applicationId));
export const useSetAvailable = () =>
  useJobMutation((userId, available: boolean) => jobsApi.setAvailable(userId, available));
export const useRateBusiness = (applicationId: string) =>
  useJobMutation((userId, stars: number) => jobsApi.rateBusiness(userId, applicationId, stars));
