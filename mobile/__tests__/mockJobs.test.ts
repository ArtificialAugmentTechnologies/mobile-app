import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_JOB_FILTERS } from '@app/shared';
import { ApiError } from '@/services/errors';
import { mockJobsApi as api } from '@/services/mock/jobs';

const USER = 'user-9876543210';
beforeEach(() => AsyncStorage.clear());

const find = async (id: string) =>
  (await api.applications(USER)).find((application) => application.id === id);

it('pages through every job without repeats', async () => {
  const seen: string[] = [];
  let page: number | null = 0;
  let total = 0;
  while (page !== null) {
    const result = await api.list(USER, DEFAULT_JOB_FILTERS, page);
    seen.push(...result.items.map((job) => job.id));
    total = result.total;
    page = result.nextPage;
  }
  expect(seen).toHaveLength(total);
  expect(new Set(seen).size).toBe(total);
});

it('applies once, then lets the worker withdraw', async () => {
  const application = await api.apply(USER, 'j24', '  I can start early ');
  expect(application).toMatchObject({ status: 'applied', note: 'I can start early' });
  await expect(api.apply(USER, 'j24', '')).rejects.toEqual(new ApiError('not_allowed'));

  await api.withdraw(USER, application.id);
  expect((await api.get(USER, 'j24')).application).toBeNull();
});

it('refuses a full job', async () => {
  // j27 is a finished, full shift; free it from the seeded history first.
  const key = `mock:worker:${USER}`;
  await api.applications(USER);
  const state = JSON.parse((await AsyncStorage.getItem(key)) ?? '{}');
  await AsyncStorage.setItem(key, JSON.stringify({ ...state, applications: [] }));
  await expect(api.apply(USER, 'j27', '')).rejects.toEqual(new ApiError('job_full'));
});

it('confirms an accepted invitation and cannot answer it twice', async () => {
  expect((await api.respondToInvite(USER, 'a1', true)).status).toBe('confirmed');
  await expect(api.respondToInvite(USER, 'a1', false)).rejects.toEqual(new ApiError('not_allowed'));
});

it('refuses an invitation that has run out', async () => {
  await api.applications(USER);
  jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 7 * 3_600_000);
  await expect(api.respondToInvite(USER, 'a1', true)).rejects.toEqual(
    new ApiError('invite_expired'),
  );
  jest.restoreAllMocks();
});

it('runs a shift from check-in to pending pay', async () => {
  const before = await api.summary(USER);
  await expect(api.checkOut(USER, 'a2')).rejects.toEqual(new ApiError('not_allowed'));
  await api.checkIn(USER, 'a2');
  await expect(api.checkIn(USER, 'a2')).rejects.toEqual(new ApiError('not_allowed'));
  await api.checkOut(USER, 'a2');

  expect(await find('a2')).toMatchObject({
    status: 'completed',
    payment: { amount: 800, status: 'pending' },
  });
  const after = await api.summary(USER);
  expect(after.pendingPay).toBe(before.pendingPay + 800);
  expect(after.shiftsDone).toBe(before.shiftsDone + 1);
});

it('remembers saved jobs and availability', async () => {
  await api.setSaved(USER, 'j5', true);
  await api.setSaved(USER, 'j17', false);
  expect((await api.saved(USER)).map((job) => job.id)).toEqual(['j5']);
  await api.setAvailable(USER, false);
  expect((await api.summary(USER)).available).toBe(false);
});
