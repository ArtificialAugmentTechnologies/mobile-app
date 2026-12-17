import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDays,
  dayKey,
  distanceMetres,
  localityById,
  SEED_BUSINESSES,
  seedJobs,
  shiftHours,
  type Application,
  type ApplicationStatus,
  type JobListing,
  type JobsApi,
  type Profile,
} from '@app/shared';
import { ruleBasedMatcher } from '@/ai/matching';
import { ApiError } from '../errors';
import { loadUser, wait } from './auth';
import { postedJobs } from './board';
import { filterJobs } from './filterJobs';

type StoredApplication = Omit<Application, 'job'> & { jobId: string };
interface WorkerState {
  applications: StoredApplication[];
  saved: string[];
  available: boolean;
}

const PAGE_SIZE = 8;
const storageKey = (userId: string) => `mock:worker:${userId}`;
const hoursFromNow = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();

function seeded(
  id: string,
  jobId: string,
  statuses: ApplicationStatus[],
  extra: Partial<StoredApplication> = {},
): StoredApplication {
  return {
    id,
    jobId,
    status: statuses[statuses.length - 1] ?? 'applied',
    note: '',
    history: statuses.map((status, index) => ({
      status,
      at: hoursFromNow(-9 * (statuses.length - index)),
    })),
    respondBy: null,
    checkedInAt: null,
    checkedOutAt: null,
    payment: null,
    stars: null,
    ...extra,
  };
}

/** A shift worked `daysAgo`, with dates to match. */
function finished(id: string, jobId: string, daysAgo: number, amount: number, paid: boolean) {
  const at = (hours: number) => hoursFromNow(-24 * daysAgo + hours);
  return seeded(id, jobId, ['completed'], {
    history: [
      { status: 'applied', at: at(-72) },
      { status: 'confirmed', at: at(-48) },
      { status: 'completed', at: at(0) },
    ],
    checkedInAt: at(-6),
    checkedOutAt: at(0),
    payment: { amount, status: paid ? 'paid' : 'pending' },
  });
}

/** Starts every new worker with one of everything, so no screen in the demo is empty. */
const freshState = (): WorkerState => ({
  applications: [
    seeded('a1', 'j3', ['invited'], { respondBy: hoursFromNow(6) }),
    seeded('a2', 'j1', ['applied', 'shortlisted', 'confirmed']),
    seeded('a3', 'j9', ['applied', 'shortlisted']),
    finished('a4', 'j27', 3, 850, false),
    finished('a5', 'j28', 6, 650, true),
    finished('a6', 'j29', 10, 800, true),
    seeded('a7', 'j30', ['applied', 'rejected']),
  ],
  saved: ['j17'],
  available: true,
});

async function load(userId: string): Promise<WorkerState> {
  const saved = await AsyncStorage.getItem(storageKey(userId));
  if (saved) return JSON.parse(saved) as WorkerState;
  const state = freshState();
  await save(userId, state);
  return state;
}
const save = (userId: string, state: WorkerState) =>
  AsyncStorage.setItem(storageKey(userId), JSON.stringify(state));

async function workerProfile(userId: string): Promise<Profile<'worker'> | undefined> {
  return (await loadUser(userId.replace('user-', ''))).profiles.worker;
}

async function listings(userId: string, state: WorkerState): Promise<JobListing[]> {
  const home = localityById((await workerProfile(userId))?.localityId ?? 'new_bus_stand');
  const posted = await postedJobs();
  const businesses = [...SEED_BUSINESSES, ...posted.map(({ business }) => business)];
  const jobs = [...posted.map(({ job }) => job), ...seedJobs(new Date())];
  return jobs.flatMap((job) => {
    const business = businesses.find(({ id }) => id === job.businessId);
    const venue = localityById(job.localityId);
    if (!business || !venue) return [];
    const application = state.applications.find(({ jobId }) => jobId === job.id);
    return {
      ...job,
      business,
      // Jobs in the worker's own area still need a believable distance.
      distanceM: (home ? distanceMetres(home.centre, venue.centre) : 0) + 400,
      saved: state.saved.includes(job.id),
      application: application ? { id: application.id, status: application.status } : null,
    };
  });
}

function withJobs(applications: StoredApplication[], jobs: JobListing[]): Application[] {
  return applications.flatMap(({ jobId, ...application }) => {
    const job = jobs.find(({ id }) => id === jobId);
    return job ? { ...application, job } : [];
  });
}

/** Loads one application, changes it, and saves. `change` throws to refuse. */
async function update(
  userId: string,
  applicationId: string,
  change: (application: StoredApplication) => Partial<StoredApplication>,
): Promise<Application> {
  await wait();
  const state = await load(userId);
  const current = state.applications.find(({ id }) => id === applicationId);
  if (!current) throw new ApiError('not_found');
  const changes = change(current);
  const next: StoredApplication = { ...current, ...changes };
  if (next.status !== current.status) {
    next.history = [...current.history, { status: next.status, at: hoursFromNow(0) }];
  }
  state.applications = state.applications.map((item) => (item.id === applicationId ? next : item));
  await save(userId, state);
  const [result] = withJobs([next], await listings(userId, state));
  if (!result) throw new ApiError('not_found');
  return result;
}

/** Not started yet, and not something the worker has already moved forward on. */
function isOpen(job: JobListing): boolean {
  const now = new Date();
  const today = dayKey(now);
  const upcoming =
    job.date > today ||
    (job.date === today && job.startsAt > now.getHours() * 60 + now.getMinutes());
  return upcoming && (job.application === null || job.application.status === 'applied');
}

export const mockJobsApi: JobsApi = {
  async list(userId, filters, page) {
    await wait();
    const jobs = await listings(userId, await load(userId));
    const matches = filterJobs(jobs.filter(isOpen), filters, new Date());
    const end = (page + 1) * PAGE_SIZE;
    return {
      items: matches.slice(page * PAGE_SIZE, end),
      total: matches.length,
      nextPage: end < matches.length ? page + 1 : null,
    };
  },

  async recommended(userId) {
    await wait();
    const worker = await workerProfile(userId);
    if (!worker) return [];
    const jobs = await listings(userId, await load(userId));
    const open = jobs.filter((job) => isOpen(job) && !job.application);
    return ruleBasedMatcher.rank(worker, open).slice(0, 6);
  },

  async get(userId, jobId) {
    await wait();
    const job = (await listings(userId, await load(userId))).find(({ id }) => id === jobId);
    if (!job) throw new ApiError('not_found');
    return job;
  },

  async saved(userId) {
    await wait();
    return (await listings(userId, await load(userId))).filter((job) => job.saved);
  },

  async setSaved(userId, jobId, saved) {
    const state = await load(userId);
    const others = state.saved.filter((id) => id !== jobId);
    await save(userId, { ...state, saved: saved ? [...others, jobId] : others });
  },

  async apply(userId, jobId, note) {
    await wait();
    const state = await load(userId);
    const job = (await listings(userId, state)).find(({ id }) => id === jobId);
    if (!job) throw new ApiError('not_found');
    if (job.application) throw new ApiError('not_allowed');
    if (job.filled >= job.openings) throw new ApiError('job_full');
    const application: StoredApplication = {
      ...seeded(`a-${jobId}-${Date.now()}`, jobId, ['applied']),
      history: [{ status: 'applied', at: hoursFromNow(0) }],
      note: note.trim(),
    };
    state.applications = [application, ...state.applications];
    await save(userId, state);
    const [result] = withJobs([application], await listings(userId, state));
    if (!result) throw new ApiError('not_found');
    return result;
  },

  async applications(userId) {
    await wait();
    const state = await load(userId);
    return withJobs(state.applications, await listings(userId, state));
  },

  async withdraw(userId, applicationId) {
    await wait();
    const state = await load(userId);
    const application = state.applications.find(({ id }) => id === applicationId);
    if (!application) throw new ApiError('not_found');
    if (!['applied', 'shortlisted'].includes(application.status)) throw new ApiError('not_allowed');
    state.applications = state.applications.filter(({ id }) => id !== applicationId);
    await save(userId, state);
  },

  respondToInvite: (userId, applicationId, accept) =>
    update(userId, applicationId, ({ status, respondBy }) => {
      if (status !== 'invited') throw new ApiError('not_allowed');
      if (accept && respondBy && Date.parse(respondBy) < Date.now()) {
        throw new ApiError('invite_expired');
      }
      return { status: accept ? 'confirmed' : 'rejected', respondBy: null };
    }),

  checkIn: (userId, applicationId) =>
    update(userId, applicationId, ({ status, checkedInAt }) => {
      if (status !== 'confirmed' || checkedInAt) throw new ApiError('not_allowed');
      return { checkedInAt: hoursFromNow(0) };
    }),

  async checkOut(userId, applicationId) {
    const jobs = await listings(userId, await load(userId));
    return update(userId, applicationId, ({ jobId, checkedInAt, checkedOutAt }) => {
      const job = jobs.find(({ id }) => id === jobId);
      if (!job || !checkedInAt || checkedOutAt) throw new ApiError('not_allowed');
      const worked = (Date.now() - Date.parse(checkedInAt)) / 3_600_000;
      const amount =
        job.payUnit === 'perShift'
          ? job.pay
          : Math.round(job.pay * Math.min(worked, shiftHours(job)));
      return {
        status: 'completed',
        checkedOutAt: hoursFromNow(0),
        payment: { amount, status: 'pending' },
      };
    });
  },

  rateBusiness: (userId, applicationId, stars) =>
    update(userId, applicationId, ({ status }) => {
      if (status !== 'completed') throw new ApiError('not_allowed');
      return { stars };
    }),

  async summary(userId) {
    await wait();
    const { applications, available } = await load(userId);
    const monthAgo = addDays(new Date(), -30).getTime();
    const done = applications.filter(({ payment }) => payment);
    const total = (items: StoredApplication[]) =>
      items.reduce((sum, { payment }) => sum + (payment?.amount ?? 0), 0);
    return {
      available,
      earnedLast30Days: total(
        done.filter(({ checkedOutAt }) => checkedOutAt && Date.parse(checkedOutAt) > monthAgo),
      ),
      pendingPay: total(done.filter(({ payment }) => payment?.status === 'pending')),
      shiftsDone: done.length,
      rating: 4.8,
      ratingCount: 3,
    };
  },

  async setAvailable(userId, available) {
    await save(userId, { ...(await load(userId)), available });
  },
};
