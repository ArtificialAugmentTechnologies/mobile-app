import {
  DEFAULT_JOB_FILTERS,
  distanceMetres,
  jobRoleById,
  localityById,
  parseDay,
  SEED_BUSINESSES,
  seedJobs,
  shiftPay,
  type JobFilters,
  type JobListing,
  type Profile,
} from '@app/shared';
import { ruleBasedMatcher } from '@/ai/matching';
import { filterJobs } from '@/services/mock/filterJobs';

// A Thursday, so "weekend" is neither today nor empty.
const TODAY = new Date(2026, 11, 17, 9, 0);

const jobs: JobListing[] = seedJobs(TODAY).map((job) => {
  const business = SEED_BUSINESSES.find(({ id }) => id === job.businessId);
  const from = localityById('fairlands');
  const to = localityById(job.localityId);
  if (!business || !from || !to) throw new Error(`Seed job ${job.id} points at something missing`);
  return {
    ...job,
    business,
    distanceM: distanceMetres(from.centre, to.centre),
    saved: false,
    application: null,
  };
});
const search = (filters: Partial<JobFilters>, today = TODAY) =>
  filterJobs(jobs, { ...DEFAULT_JOB_FILTERS, ...filters }, today);

const worker: Profile<'worker'> = {
  name: 'Priya',
  ageRange: '18-20',
  occupation: 'Student',
  localityId: 'fairlands',
  languages: ['ta'],
  skills: ['packing'],
  availability: ['weekends'],
  expectedPay: 600,
  emergencyPhone: '9876543210',
};

describe('seed data', () => {
  it('has at least 25 upcoming jobs, all with a real role and free places', () => {
    const upcoming = search({});
    expect(upcoming.length).toBeGreaterThanOrEqual(25);
    for (const job of upcoming) {
      expect(jobRoleById(job.roleId)).toBeDefined();
      expect(job.filled).toBeLessThan(job.openings);
      expect(job.endsAt).toBeGreaterThan(job.startsAt);
    }
  });
});

describe('filters', () => {
  it('never shows jobs from the past', () => {
    expect(search({}).every((job) => job.date >= '2026-12-17')).toBe(true);
  });

  it.each([
    ['a Thursday', TODAY, ['2026-12-19', '2026-12-20']],
    ['a Saturday', new Date(2026, 11, 19), ['2026-12-19', '2026-12-20']],
    ['a Sunday', new Date(2026, 11, 20), ['2026-12-20']],
  ])('finds this weekend when today is %s', (_name, today, days) => {
    const found = [...new Set(search({ dates: 'weekend' }, today).map((job) => job.date))].sort();
    expect(found).toEqual(days);
  });

  it('finds a role by its Tamil name, whatever language the app is in', () => {
    const found = search({ query: 'கவுண்டர்' });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((job) => job.roleId === 'counter')).toBe(true);
  });

  it('compares hourly and per-shift jobs by what the whole shift pays', () => {
    const found = search({ minPay: 800, sort: 'highestPay' });
    const pays = found.map(shiftPay);
    expect(Math.min(...pays)).toBeGreaterThanOrEqual(800);
    expect(pays).toEqual([...pays].sort((a, b) => b - a));
    expect(found.some((job) => job.payUnit === 'perHour')).toBe(true);
  });

  it('combines filters', () => {
    const found = search({ verticalId: 'catering', food: true, shiftTimes: ['morning'] });
    expect(found.length).toBeGreaterThan(0);
    for (const job of found) {
      expect(job.verticalId).toBe('catering');
      expect(job.tags).toContain('food');
      expect(job.startsAt).toBeLessThan(12 * 60);
    }
  });
});

describe('matching', () => {
  it('only suggests work the person can do', () => {
    const matches = ruleBasedMatcher.rank(worker, search({}));
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.every(({ job }) => jobRoleById(job.roleId)?.skill === 'packing')).toBe(true);
  });

  it('puts a weekend job first for someone free at weekends', () => {
    const [best] = ruleBasedMatcher.rank(worker, search({}));
    expect(best?.reasons).toContain('availability');
    expect([0, 6]).toContain(parseDay(best?.job.date ?? '').getDay());
  });
});

it('measures distance sensibly', () => {
  const a = { lat: 11.66, lng: 78.14 };
  expect(distanceMetres(a, a)).toBe(0);
  // One hundredth of a degree of latitude is about 1.11 km everywhere.
  expect(distanceMetres(a, { lat: 11.67, lng: 78.14 })).toBeCloseTo(1112, -1);
});
