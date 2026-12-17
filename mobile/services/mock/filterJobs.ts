import {
  addDays,
  dayDifference,
  jobRoleById,
  localityById,
  parseDay,
  shiftPay,
  shiftTimeOf,
  type JobFilters,
  type JobListing,
} from '@app/shared';

function inDateRange(job: JobListing, range: JobFilters['dates'], today: Date): boolean {
  const days = dayDifference(today, parseDay(job.date));
  if (days < 0) return false;
  switch (range) {
    case 'any':
      return true;
    case 'today':
      return days === 0;
    case 'tomorrow':
      return days === 1;
    case 'week':
      return days < 7;
    case 'weekend': {
      // The coming Saturday and Sunday, or just today when it is already Sunday.
      const weekday = today.getDay();
      const sunday = addDays(today, (7 - weekday) % 7);
      const untilSunday = dayDifference(parseDay(job.date), sunday);
      return untilSunday === 0 || untilSunday === 1;
    }
  }
}

/** Matches the role in any language, the business, and the area. */
function matchesQuery(job: JobListing, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [
    ...Object.values(jobRoleById(job.roleId)?.name ?? {}),
    ...Object.values(localityById(job.localityId)?.name ?? {}),
    job.business.name,
  ].some((text) => text.toLowerCase().includes(needle));
}

const sorters: Record<JobFilters['sort'], (a: JobListing, b: JobListing) => number> = {
  nearest: (a, b) => a.distanceM - b.distanceM,
  highestPay: (a, b) => shiftPay(b) - shiftPay(a),
  soonest: (a, b) => a.date.localeCompare(b.date) || a.startsAt - b.startsAt,
};

export function filterJobs(jobs: JobListing[], filters: JobFilters, today: Date): JobListing[] {
  return jobs
    .filter(
      (job) =>
        inDateRange(job, filters.dates, today) &&
        matchesQuery(job, filters.query) &&
        (!filters.verticalId || job.verticalId === filters.verticalId) &&
        (filters.shiftTimes.length === 0 ||
          filters.shiftTimes.includes(shiftTimeOf(job.startsAt))) &&
        shiftPay(job) >= filters.minPay &&
        job.distanceM <= filters.maxDistanceKm * 1000 &&
        (!filters.food || job.tags.includes('food')) &&
        (!filters.sameDayPay || job.tags.includes('sameDayPay')),
    )
    .sort(sorters[filters.sort]);
}
