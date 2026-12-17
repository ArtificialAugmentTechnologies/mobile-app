import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDays,
  dayDifference,
  dayKey,
  distanceMetres,
  hasSkillFor,
  JOB_TEMPLATES,
  localityById,
  parseDay,
  SEED_WORKERS,
  shiftHours,
  type ApplicationStatus,
  type Business,
  type BusinessApi,
  type Candidate,
  type JobAd,
  type JobDraft,
  type JobPost,
  type JobTemplate,
  type PlanId,
  type WorkerCard,
} from '@app/shared';
import { ApiError } from '../errors';
import { loadUser, wait } from './auth';
import { publish } from './board';

type StoredCandidate = Omit<Candidate, 'worker'> & { workerId: string };
interface StoredAd {
  job: JobPost;
  candidates: StoredCandidate[];
  demo: boolean;
}
interface BusinessState {
  ads: StoredAd[];
  favourites: string[];
  planId: PlanId;
  /** The day the demo ads were last dated from. */
  day: string;
}

/** How long an invited demo worker "thinks" before answering. */
export const ANSWER_MS = 6000;

const storageKey = (userId: string) => `mock:business:${userId}`;
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

async function profileOf(userId: string) {
  const profile = (await loadUser(userId.replace('user-', ''))).profiles.business;
  if (!profile) throw new ApiError('not_allowed');
  return profile;
}

async function businessOf(userId: string, jobsPosted: number): Promise<Business> {
  const profile = await profileOf(userId);
  return {
    id: `biz-${userId}`,
    name: profile.businessName,
    verticalId: profile.businessType === 'other' ? 'catering' : profile.businessType,
    localityId: profile.localityId,
    rating: 4.7,
    ratingCount: 12,
    verified: false,
    jobsPosted,
  };
}

function candidate(
  workerId: string,
  status: ApplicationStatus,
  extra: Partial<StoredCandidate> = {},
): StoredCandidate {
  return {
    id: `c-${workerId}`,
    workerId,
    status,
    note: '',
    at: hoursAgo(3),
    checkedInAt: null,
    checkedOutAt: null,
    noShow: false,
    stars: null,
    payment: null,
    ...extra,
  };
}

/** Four ads at different stages, so every business screen has something to show on day one. */
async function freshState(userId: string): Promise<BusinessState> {
  const business = await businessOf(userId, 0);
  const { address } = await profileOf(userId);
  const [main, other] = JOB_TEMPLATES.filter(
    ({ verticalId }) => verticalId === business.verticalId,
  );
  if (!main || !other) throw new ApiError('unknown');
  const now = new Date();

  const ad = (
    id: string,
    template: JobTemplate,
    days: number,
    openings: number,
    people: (skilled: string[], pay: number) => StoredCandidate[],
  ): StoredAd => {
    const { hours, ...draft } = template.draft;
    const job: JobPost = {
      ...draft,
      id,
      businessId: business.id,
      verticalId: business.verticalId,
      openings,
      filled: 0,
      date: dayKey(addDays(now, days)),
      endsAt: draft.startsAt + hours * 60,
      localityId: business.localityId,
      address,
      description: template.name.en,
      boosted: id === 'demo2',
    };
    const skilled = SEED_WORKERS.filter((worker) => hasSkillFor(worker, job.roleId));
    return {
      job,
      demo: true,
      candidates: people(
        skilled.map((worker) => worker.id),
        job.payUnit === 'perShift' ? job.pay : job.pay * hours,
      ),
    };
  };

  return {
    ads: [
      ad('demo1', main, 0, 4, (ids) =>
        ids.slice(0, 4).map((id) => candidate(id, 'confirmed', { at: hoursAgo(30) })),
      ),
      ad('demo2', main, 2, 6, (ids) => [
        ...ids.slice(0, 3).map((id, index) =>
          candidate(id, 'applied', {
            at: hoursAgo(index + 0.1),
            note: index === 0 ? 'I worked for you last month. Happy to come early.' : '',
          }),
        ),
        ...ids.slice(3, 4).map((id) => candidate(id, 'shortlisted')),
        ...ids.slice(4, 6).map((id) => candidate(id, 'confirmed', { at: hoursAgo(20) })),
      ]),
      ad('demo3', other, 4, 3, (ids) =>
        ids.slice(0, 3).map((id, index) => candidate(id, 'applied', { at: hoursAgo(index + 2) })),
      ),
      ad('demo4', main, -1, 3, (ids, amount) =>
        ids.slice(2, 5).map((id) =>
          candidate(id, 'completed', {
            at: hoursAgo(24),
            checkedInAt: hoursAgo(30),
            checkedOutAt: hoursAgo(24),
            payment: { amount, status: 'pending' },
          }),
        ),
      ),
    ],
    favourites: ['w1', 'w6'],
    planId: 'free',
    day: dayKey(now),
  };
}

const isHired = ({ status }: { status: ApplicationStatus }) =>
  status === 'confirmed' || status === 'completed';
const hiredCount = (ad: StoredAd) => ad.candidates.filter(isHired).length;

/** Invited demo workers answer by themselves: most say yes, a few say no. */
function answerInvites(ads: StoredAd[]): void {
  for (const ad of ads) {
    for (const person of ad.candidates) {
      if (person.status !== 'invited' || Date.now() - Date.parse(person.at) < ANSWER_MS) continue;
      const declines = Number(person.workerId.slice(1)) % 5 === 0;
      person.status = declines || hiredCount(ad) >= ad.job.openings ? 'rejected' : 'confirmed';
    }
  }
}

const save = (userId: string, state: BusinessState) =>
  AsyncStorage.setItem(storageKey(userId), JSON.stringify(state));

async function load(userId: string): Promise<BusinessState> {
  const saved = await AsyncStorage.getItem(storageKey(userId));
  const state = saved ? (JSON.parse(saved) as BusinessState) : await freshState(userId);
  const today = dayKey(new Date());
  const moved = dayDifference(parseDay(state.day), parseDay(today));
  // Slides the demo ads forward, so "today's shift" is always today.
  for (const { job, demo } of state.ads) {
    if (demo && moved > 0) job.date = dayKey(addDays(parseDay(job.date), moved));
  }
  state.day = today;
  answerInvites(state.ads);
  for (const ad of state.ads) ad.job.filled = hiredCount(ad);
  await save(userId, state);
  return state;
}

async function cards(userId: string, state: BusinessState): Promise<WorkerCard[]> {
  const home = localityById((await profileOf(userId)).localityId);
  return SEED_WORKERS.map((worker) => {
    const area = localityById(worker.localityId);
    return {
      ...worker,
      // People in the same area still need a believable distance.
      distanceM: (home && area ? distanceMetres(home.centre, area.centre) : 0) + 400,
      favourite: state.favourites.includes(worker.id),
    };
  });
}

/** Loads one ad, changes it, and saves. `change` throws to refuse, and nothing is kept. */
async function changeAd(
  userId: string,
  jobId: string,
  change: (ad: StoredAd) => void,
): Promise<void> {
  await wait();
  const state = await load(userId);
  const ad = state.ads.find(({ job }) => job.id === jobId);
  if (!ad) throw new ApiError('not_found');
  change(ad);
  ad.job.filled = hiredCount(ad);
  await save(userId, state);
}

function personIn(ad: StoredAd, candidateId: string): StoredCandidate {
  const found = ad.candidates.find(({ id }) => id === candidateId);
  if (!found) throw new ApiError('not_found');
  return found;
}

function jobsFrom(draft: JobDraft, business: Business): JobPost[] {
  const { dates, weeks, hours, ...details } = draft;
  const days = dates.flatMap((date) =>
    Array.from({ length: weeks }, (_, week) => dayKey(addDays(parseDay(date), week * 7))),
  );
  // Picking two Saturdays and repeating weekly would otherwise post the second one twice.
  return [...new Set(days)].sort().map((date, index) => ({
    ...details,
    id: `p${Date.now()}-${index}`,
    businessId: business.id,
    verticalId: business.verticalId,
    date,
    endsAt: details.startsAt + hours * 60,
    filled: 0,
  }));
}

const DECIDED = { shortlist: 'shortlisted', reject: 'rejected', invite: 'invited' } as const;

export const mockBusinessApi: BusinessApi = {
  async overview(userId) {
    await wait();
    const { ads, planId } = await load(userId);
    const today = dayKey(new Date());
    const upcoming = ads.filter(({ job }) => job.date >= today);
    const everyone = ads.flatMap(({ candidates }) => candidates);
    return {
      planId,
      applicationsToday: everyone.filter(
        ({ status, at }) => status === 'applied' && dayKey(new Date(at)) === today,
      ).length,
      spentLast30Days: everyone.reduce(
        (sum, { payment }) => sum + (payment?.status === 'paid' ? payment.amount : 0),
        0,
      ),
      staffNeeded: upcoming.reduce((sum, { job }) => sum + job.openings, 0),
      staffConfirmed: upcoming.reduce((sum, ad) => sum + hiredCount(ad), 0),
    };
  },

  async ads(userId) {
    await wait();
    const state = await load(userId);
    const workers = await cards(userId, state);
    return state.ads
      .map(({ job, candidates }): JobAd => ({
        job,
        candidates: candidates.flatMap(({ workerId, ...rest }) => {
          const worker = workers.find(({ id }) => id === workerId);
          return worker ? { ...rest, worker } : [];
        }),
      }))
      .sort((a, b) => a.job.date.localeCompare(b.job.date) || a.job.startsAt - b.job.startsAt);
  },

  async post(userId, draft) {
    await wait();
    const state = await load(userId);
    const business = await businessOf(userId, state.ads.length);
    const jobs = jobsFrom(draft, business);
    state.ads.push(...jobs.map((job) => ({ job, candidates: [], demo: false })));
    await save(userId, state);
    await publish(jobs.map((job) => ({ job, business })));
    return jobs;
  },

  decide: (userId, jobId, candidateIds, decision) =>
    changeAd(userId, jobId, (ad) => {
      for (const id of candidateIds) {
        const person = personIn(ad, id);
        // Someone already confirmed has made plans; they are not quietly moved back.
        if (isHired(person)) throw new ApiError('not_allowed');
        person.status = DECIDED[decision];
        person.at = hoursAgo(0);
      }
    }),

  async talent(userId, { query, skill, availableOnly, favouritesOnly }) {
    await wait();
    const needle = query.trim().toLowerCase();
    return (await cards(userId, await load(userId)))
      .filter(
        (worker) =>
          (!skill || worker.skills.includes(skill)) &&
          (!availableOnly || worker.available) &&
          (!favouritesOnly || worker.favourite) &&
          [worker.name, ...Object.values(localityById(worker.localityId)?.name ?? {})].some(
            (text) => text.toLowerCase().includes(needle),
          ),
      )
      .sort((a, b) => a.distanceM - b.distanceM || b.rating - a.rating);
  },

  inviteWorker: (userId, jobId, workerId) =>
    changeAd(userId, jobId, (ad) => {
      const existing = ad.candidates.find((person) => person.workerId === workerId);
      if (existing && (isHired(existing) || existing.status === 'invited')) {
        throw new ApiError('not_allowed');
      }
      ad.candidates = [
        candidate(workerId, 'invited', { at: hoursAgo(0) }),
        ...ad.candidates.filter((person) => person !== existing),
      ];
    }),

  async setFavourite(userId, workerId, favourite) {
    const state = await load(userId);
    const others = state.favourites.filter((id) => id !== workerId);
    await save(userId, { ...state, favourites: favourite ? [workerId, ...others] : others });
  },

  mark: (userId, jobId, candidateId, mark) =>
    changeAd(userId, jobId, (ad) => {
      const person = personIn(ad, candidateId);
      if (!isHired(person) || person.payment?.status === 'paid') throw new ApiError('not_allowed');
      switch (mark) {
        case 'in':
          person.checkedInAt = hoursAgo(0);
          person.noShow = false;
          break;
        case 'out': {
          if (!person.checkedInAt || person.checkedOutAt) throw new ApiError('not_allowed');
          const worked = (Date.now() - Date.parse(person.checkedInAt)) / 3_600_000;
          const { pay, payUnit } = ad.job;
          person.checkedOutAt = hoursAgo(0);
          person.status = 'completed';
          person.payment = {
            amount:
              payUnit === 'perShift' ? pay : Math.round(pay * Math.min(worked, shiftHours(ad.job))),
            status: 'pending',
          };
          break;
        }
        case 'noShow':
          person.noShow = true;
          person.checkedInAt = null;
          break;
        case 'undo':
          person.status = 'confirmed';
          person.noShow = false;
          person.checkedInAt = null;
          person.checkedOutAt = null;
          person.payment = null;
          person.stars = null;
      }
    }),

  rate: (userId, jobId, candidateId, stars) =>
    changeAd(userId, jobId, (ad) => {
      const person = personIn(ad, candidateId);
      if (person.status !== 'completed') throw new ApiError('not_allowed');
      person.stars = stars;
    }),

  pay: (userId, jobId) =>
    changeAd(userId, jobId, (ad) => {
      const due = ad.candidates.flatMap(({ payment }) =>
        payment?.status === 'pending' ? [payment] : [],
      );
      if (due.length === 0) throw new ApiError('not_allowed');
      for (const payment of due) payment.status = 'paid';
    }),

  async choosePlan(userId, planId) {
    await wait();
    await save(userId, { ...(await load(userId)), planId });
  },
};
