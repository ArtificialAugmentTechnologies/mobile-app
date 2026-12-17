import { z } from 'zod';
import {
  BRING_ITEMS,
  DRESS_CODES,
  JOB_TAGS,
  jobRoleById,
  shiftPay,
  type JobPost,
  type PayUnit,
  type Skill,
} from './jobs';
import type { LocalizedText } from './locales';
import { DEFAULT_COMMISSION_RATE } from './money';
import type { Profile } from './profiles';
import type { ApplicationStatus, PaymentStatus } from './status';

/** A worker as businesses see them. No phone number: calls go through the platform later. */
export interface WorkerCard extends Pick<
  Profile<'worker'>,
  'name' | 'occupation' | 'localityId' | 'languages' | 'skills' | 'availability' | 'expectedPay'
> {
  id: string;
  verified: boolean;
  rating: number;
  ratingCount: number;
  jobsDone: number;
  available: boolean;
  distanceM: number;
  favourite: boolean;
}

export interface Candidate {
  id: string;
  worker: WorkerCard;
  status: ApplicationStatus;
  note: string;
  /** When they reached this status. */
  at: string;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  noShow: boolean;
  /** Stars the business gave after the shift. */
  stars: number | null;
  payment: { amount: number; status: PaymentStatus } | null;
}

export interface JobAd {
  job: JobPost;
  candidates: Candidate[];
}

export interface BusinessOverview {
  applicationsToday: number;
  spentLast30Days: number;
  staffNeeded: number;
  staffConfirmed: number;
  planId: PlanId;
}

export interface TalentFilters {
  query: string;
  skill: Skill | null;
  availableOnly: boolean;
  favouritesOnly: boolean;
}

export type Decision = 'shortlist' | 'reject' | 'invite';
export type AttendanceMark = 'in' | 'out' | 'noShow' | 'undo';

export interface BusinessApi {
  overview(userId: string): Promise<BusinessOverview>;
  ads(userId: string): Promise<JobAd[]>;
  /** Creates one ad per date. */
  post(userId: string, draft: JobDraft): Promise<JobPost[]>;
  decide(userId: string, jobId: string, candidateIds: string[], decision: Decision): Promise<void>;
  talent(userId: string, filters: TalentFilters): Promise<WorkerCard[]>;
  inviteWorker(userId: string, jobId: string, workerId: string): Promise<void>;
  setFavourite(userId: string, workerId: string, favourite: boolean): Promise<void>;
  mark(userId: string, jobId: string, candidateId: string, mark: AttendanceMark): Promise<void>;
  rate(userId: string, jobId: string, candidateId: string, stars: number): Promise<void>;
  pay(userId: string, jobId: string): Promise<void>;
  choosePlan(userId: string, planId: PlanId): Promise<void>;
}

const MIN_SHIFT_PAY = 200;

interface PayOffer {
  pay: number;
  payUnit: PayUnit;
  startsAt: number;
  hours: number;
}
export const draftShiftPay = (offer: PayOffer): number =>
  shiftPay({ ...offer, endsAt: offer.startsAt + offer.hours * 60 });

export const jobDraftSchema = z
  .object({
    roleId: z.string('errors.choose').min(1, 'errors.choose'),
    openings: z.number().int().min(1).max(100),
    dates: z.array(z.string(), 'errors.chooseDay').min(1, 'errors.chooseDay'),
    /** 1 posts the chosen days once; 4 repeats them for four weeks. */
    weeks: z.number().int().min(1).max(8),
    startsAt: z.number().int().min(0).max(1440),
    hours: z.number().min(1).max(14),
    pay: z.number().int().min(50).max(5000),
    payUnit: z.enum(['perShift', 'perHour']),
    tags: z.array(z.enum(JOB_TAGS)),
    dressCode: z.enum(DRESS_CODES, 'errors.choose'),
    bring: z.array(z.enum(BRING_ITEMS)),
    description: z
      .string('errors.describe')
      .trim()
      .min(20, 'errors.describe')
      .max(600, 'errors.tooLong'),
    address: z.string('errors.address').trim().min(8, 'errors.address').max(200, 'errors.tooLong'),
    localityId: z.string('errors.choose').min(1, 'errors.choose'),
    boosted: z.boolean(),
  })
  // Catches picking "per hour" and leaving a per-shift amount, or the reverse.
  .refine((draft) => draftShiftPay(draft) >= MIN_SHIFT_PAY, {
    path: ['pay'],
    message: 'errors.payLow',
    // Zod skips this check while other fields are unfinished; the pay step needs it right away.
    when: () => true,
  });

export type JobDraft = z.output<typeof jobDraftSchema>;
export type JobDraftInput = z.input<typeof jobDraftSchema>;

export interface JobTemplate {
  id: string;
  name: LocalizedText;
  icon: string;
  verticalId: string;
  draft: Pick<
    JobDraft,
    | 'roleId'
    | 'openings'
    | 'startsAt'
    | 'hours'
    | 'pay'
    | 'payUnit'
    | 'tags'
    | 'dressCode'
    | 'bring'
  >;
}

/** Starting points for a new ad. Data, like verticals: add one here and it appears in the app. */
export const JOB_TEMPLATES: readonly JobTemplate[] = [
  {
    id: 'wedding_servers',
    name: {
      en: 'Wedding serving staff',
      ta: 'திருமணப் பந்தி பரிமாறுபவர்கள்',
      te: 'పెళ్ళి వడ్డన సిబ్బంది',
      hi: 'शादी में परोसने वाला स्टाफ़',
    },
    icon: 'serving',
    verticalId: 'catering',
    draft: {
      roleId: 'server',
      openings: 10,
      startsAt: 17 * 60,
      hours: 6,
      pay: 800,
      payUnit: 'perShift',
      tags: ['food', 'travel'],
      dressCode: 'blackWhite',
      bring: ['idCard', 'closedShoes'],
    },
  },
  {
    id: 'kitchen_help',
    name: {
      en: 'Kitchen helpers',
      ta: 'சமையல் உதவியாளர்கள்',
      te: 'వంటగది సహాయకులు',
      hi: 'रसोई सहायक',
    },
    icon: 'cooking',
    verticalId: 'catering',
    draft: {
      roleId: 'kitchen_helper',
      openings: 5,
      startsAt: 5 * 60,
      hours: 7,
      pay: 750,
      payUnit: 'perShift',
      tags: ['food'],
      dressCode: 'neatCasual',
      bring: ['idCard', 'hairCover'],
    },
  },
  {
    id: 'festival_packers',
    name: {
      en: 'Festival sweet packers',
      ta: 'பண்டிகை இனிப்பு பேக்கிங்',
      te: 'పండుగ స్వీట్ ప్యాకర్లు',
      hi: 'त्योहार के मिठाई पैकर',
    },
    icon: 'packing',
    verticalId: 'sweet_shop',
    draft: {
      roleId: 'packer',
      openings: 8,
      startsAt: 9 * 60,
      hours: 8,
      pay: 650,
      payUnit: 'perShift',
      tags: ['food', 'festival'],
      dressCode: 'neatCasual',
      bring: ['idCard', 'hairCover'],
    },
  },
  {
    id: 'counter_rush',
    name: {
      en: 'Counter staff for the rush',
      ta: 'கூட்ட நேர கவுண்டர் ஊழியர்கள்',
      te: 'రద్దీ సమయ కౌంటర్ సిబ్బంది',
      hi: 'भीड़ के समय काउंटर स्टाफ़',
    },
    icon: 'billing',
    verticalId: 'sweet_shop',
    draft: {
      roleId: 'counter',
      openings: 3,
      startsAt: 15 * 60,
      hours: 6,
      pay: 110,
      payUnit: 'perHour',
      tags: ['festival'],
      dressCode: 'uniformGiven',
      bring: ['idCard'],
    },
  },
];

export const PLAN_IDS = ['free', 'pro', 'premium'] as const;
export type PlanId = (typeof PLAN_IDS)[number];
export interface SubscriptionPlan {
  id: PlanId;
  monthlyPrice: number;
  /** `null` means no limit. */
  adsPerMonth: number | null;
  boostsPerMonth: number;
  prioritySupport: boolean;
}

/** Placeholder prices and limits, shown but not enforced: to be decided before launch. */
export const PLANS: readonly SubscriptionPlan[] = [
  { id: 'free', monthlyPrice: 0, adsPerMonth: 10, boostsPerMonth: 0, prioritySupport: false },
  { id: 'pro', monthlyPrice: 499, adsPerMonth: 40, boostsPerMonth: 5, prioritySupport: false },
  {
    id: 'premium',
    monthlyPrice: 1499,
    adsPerMonth: null,
    boostsPerMonth: 20,
    prioritySupport: true,
  },
];
/** Placeholder price for boosting one ad. */
export const BOOST_PRICE = 99;

export interface Bill {
  wages: number;
  commission: number;
  total: number;
}

/** Commission goes on top, so workers always receive the full pay the ad promised. */
export function billFor(payments: number[], rate = DEFAULT_COMMISSION_RATE): Bill {
  const wages = payments.reduce((sum, amount) => sum + amount, 0);
  const commission = Math.round(wages * rate);
  return { wages, commission, total: wages + commission };
}

export const hasSkillFor = (worker: Pick<WorkerCard, 'skills'>, roleId: string) => {
  const skill = jobRoleById(roleId)?.skill;
  return !!skill && worker.skills.includes(skill);
};
