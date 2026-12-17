import {
  jobRoleById,
  parseDay,
  shiftPay,
  shiftTimeOf,
  type JobListing,
  type JobMatch,
  type MatchReason,
  type Profile,
} from '@app/shared';

/** The seam for the future AI matching agent: same inputs and outputs as the rules below. */
export interface JobMatcher {
  rank(worker: Profile<'worker'>, jobs: JobListing[]): JobMatch[];
}

const WEIGHTS: Record<MatchReason, number> = { skills: 4, availability: 3, nearby: 2, pay: 1 };
const NEARBY_M = 3000;

export function isWhenFree(
  availability: Profile<'worker'>['availability'],
  job: JobListing,
): boolean {
  const day = parseDay(job.date).getDay();
  if (job.tags.includes('festival') && availability.includes('festivals')) return true;
  if (day === 0 || day === 6) return availability.includes('weekends');
  return availability.includes(
    shiftTimeOf(job.startsAt) === 'morning' ? 'weekdayDays' : 'weekdayEvenings',
  );
}

export const ruleBasedMatcher: JobMatcher = {
  rank(worker, jobs) {
    return jobs
      .map((job) => {
        const skill = jobRoleById(job.roleId)?.skill;
        const fits: Record<MatchReason, boolean> = {
          skills: !!skill && worker.skills.includes(skill),
          availability: isWhenFree(worker.availability, job),
          nearby: job.distanceM <= NEARBY_M,
          pay: shiftPay(job) >= worker.expectedPay,
        };
        const reasons = (Object.keys(WEIGHTS) as MatchReason[]).filter((reason) => fits[reason]);
        const score = reasons.reduce((total, reason) => total + WEIGHTS[reason], 0);
        return { job, reasons, score };
      })
      .filter(({ reasons }) => reasons.includes('skills'))
      .sort((a, b) => b.score - a.score || a.job.distanceM - b.job.distanceM)
      .map(({ job, reasons }) => ({ job, reasons }));
  },
};
