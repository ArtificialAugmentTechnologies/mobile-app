import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  billFor,
  dayKey,
  DEFAULT_JOB_FILTERS,
  jobDraftSchema,
  SEED_WORKERS,
  type JobDraft,
} from '@app/shared';
import { ApiError } from '@/services/errors';
import { mockAuthApi } from '@/services/mock/auth';
import { ANSWER_MS, mockBusinessApi as api } from '@/services/mock/business';
import { mockJobsApi } from '@/services/mock/jobs';

const USER = 'user-9876543210';
const draft: JobDraft = {
  roleId: 'server',
  openings: 2,
  dates: [dayKey(new Date(Date.now() + 2 * 86_400_000))],
  weeks: 1,
  startsAt: 18 * 60,
  hours: 5,
  pay: 800,
  payUnit: 'perShift',
  tags: ['food'],
  dressCode: 'blackWhite',
  bring: ['idCard'],
  description: 'Serve dinner for 400 guests',
  address: '12 Omalur Main Road',
  localityId: 'fairlands',
  boosted: false,
};

beforeEach(async () => {
  await AsyncStorage.clear();
  await mockAuthApi.saveProfile(USER, 'business', {
    businessName: 'Test Caterers',
    businessType: 'catering',
    contactName: 'Selvi',
    address: '12 Omalur Main Road',
    localityId: 'fairlands',
    gst: '',
  });
});
afterEach(() => jest.restoreAllMocks());

const ad = async (id: string) => {
  const found = (await api.ads(USER)).find(({ job }) => job.id === id);
  if (!found) throw new Error(`No ad ${id}`);
  return found;
};
const letTimePass = () => jest.spyOn(Date, 'now').mockReturnValue(Date.now() + ANSWER_MS + 1000);

it('seeds 30 workers and ads that need attention', async () => {
  expect(SEED_WORKERS).toHaveLength(30);
  const overview = await api.overview(USER);
  expect(overview.staffNeeded).toBeGreaterThan(overview.staffConfirmed);
  expect((await ad('demo2')).candidates.map(({ status }) => status)).toContain('applied');
});

it('adds the platform fee on top of full pay', () => {
  expect(billFor([800, 800, 750])).toEqual({ wages: 2350, commission: 235, total: 2585 });
});

describe('posting', () => {
  it('makes one ad per day, without repeats that overlap', async () => {
    const [first = ''] = draft.dates;
    const weekLater = dayKey(new Date(Date.parse(`${first}T12:00:00`) + 7 * 86_400_000));
    const jobs = await api.post(USER, { ...draft, dates: [first, weekLater], weeks: 2 });
    expect(new Set(jobs.map((job) => job.date)).size).toBe(3);
    expect(jobs).toHaveLength(3);
  });

  it('shows the new job to workers', async () => {
    const [job] = await api.post(USER, draft);
    const { items } = await mockJobsApi.list(
      USER,
      { ...DEFAULT_JOB_FILTERS, query: 'Test Caterers' },
      0,
    );
    expect(items.map(({ id }) => id)).toEqual([job?.id]);
  });

  it('catches pay that is too low for the shift', () => {
    const result = jobDraftSchema.safeParse({ ...draft, pay: 50 });
    expect(result.error?.issues).toMatchObject([{ path: ['pay'], message: 'errors.payLow' }]);
  });
});

describe('choosing people', () => {
  it('invites several at once, and they answer', async () => {
    const ids = (await ad('demo2')).candidates
      .filter(({ status }) => status === 'applied')
      .map(({ id }) => id);
    await api.decide(USER, 'demo2', ids, 'invite');
    expect((await ad('demo2')).candidates.filter((c) => c.status === 'invited')).toHaveLength(3);

    letTimePass();
    const after = await ad('demo2');
    expect(after.candidates.some(({ status }) => status === 'invited')).toBe(false);
    expect(after.job.filled).toBeGreaterThan(2);
  });

  it('never confirms more people than there are places', async () => {
    const [job] = await api.post(USER, { ...draft, openings: 1 });
    const id = job?.id ?? '';
    for (const worker of ['w1', 'w3', 'w7']) await api.inviteWorker(USER, id, worker);
    letTimePass();
    expect((await ad(id)).job.filled).toBe(1);
  });

  it('will not reject someone already confirmed, or invite them twice', async () => {
    const confirmed = (await ad('demo1')).candidates[0];
    const refuse = new ApiError('not_allowed');
    await expect(api.decide(USER, 'demo1', [confirmed?.id ?? ''], 'reject')).rejects.toEqual(
      refuse,
    );
    await expect(api.inviteWorker(USER, 'demo1', confirmed?.worker.id ?? '')).rejects.toEqual(
      refuse,
    );
  });
});

describe('shift day', () => {
  it('goes from arrival to rating to paid', async () => {
    const id = (await ad('demo1')).candidates[0]?.id ?? '';
    const person = async () => (await ad('demo1')).candidates.find((c) => c.id === id);

    await expect(api.mark(USER, 'demo1', id, 'out')).rejects.toEqual(new ApiError('not_allowed'));
    await api.mark(USER, 'demo1', id, 'in');
    await api.mark(USER, 'demo1', id, 'out');
    expect(await person()).toMatchObject({
      status: 'completed',
      payment: { amount: 800, status: 'pending' },
    });

    await api.rate(USER, 'demo1', id, 5);
    await api.pay(USER, 'demo1');
    expect(await person()).toMatchObject({ stars: 5, payment: { status: 'paid' } });
    // Paid is final: attendance can no longer be undone.
    await expect(api.mark(USER, 'demo1', id, 'undo')).rejects.toEqual(new ApiError('not_allowed'));
    await expect(api.pay(USER, 'demo1')).rejects.toEqual(new ApiError('not_allowed'));
  });

  it('does not pay someone who never came', async () => {
    const id = (await ad('demo1')).candidates[0]?.id ?? '';
    await api.mark(USER, 'demo1', id, 'noShow');
    const person = (await ad('demo1')).candidates.find((c) => c.id === id);
    expect(person).toMatchObject({ noShow: true, payment: null });
  });
});

it('finds favourites and skills', async () => {
  const everyone = { query: '', skill: null, availableOnly: false, favouritesOnly: false };
  await api.setFavourite(USER, 'w2', true);
  const favourites = await api.talent(USER, { ...everyone, favouritesOnly: true });
  expect(favourites.map(({ id }) => id).sort()).toEqual(['w1', 'w2', 'w6']);
  const cooks = await api.talent(USER, { ...everyone, skill: 'cookingHelp' });
  expect(cooks.every(({ skills }) => skills.includes('cookingHelp'))).toBe(true);
});
