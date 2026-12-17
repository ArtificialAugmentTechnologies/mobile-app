import { z } from 'zod';
import type { LocalizedText } from './locales';
import type { SKILLS } from './profiles';
import type { ApplicationStatus, PaymentStatus } from './status';

export type Skill = (typeof SKILLS)[number];

export interface JobRole {
  id: string;
  name: LocalizedText;
  icon: string;
  skill: Skill;
}

/** Like verticals, roles are data: new ones need no new screens. */
export const JOB_ROLES: readonly JobRole[] = (
  [
    [
      'server',
      'serving',
      'serving',
      'Serving staff',
      'பந்தி பரிமாறுபவர்',
      'వడ్డన సిబ్బంది',
      'परोसने वाला स्टाफ़',
    ],
    [
      'kitchen_helper',
      'cooking',
      'cookingHelp',
      'Kitchen helper',
      'சமையல் உதவியாளர்',
      'వంటగది సహాయకులు',
      'रसोई सहायक',
    ],
    [
      'cleaner',
      'cleaning',
      'cleaning',
      'Cleaning staff',
      'சுத்தம் செய்பவர்',
      'శుభ్రపరిచే సిబ్బంది',
      'सफ़ाई स्टाफ़',
    ],
    ['packer', 'packing', 'packing', 'Sweet packer', 'இனிப்பு பேக் செய்பவர்', 'స్వీట్ ప్యాకర్', 'मिठाई पैकर'],
    ['counter', 'billing', 'billing', 'Counter staff', 'கவுண்டர் ஊழியர்', 'కౌంటర్ సిబ్బంది', 'काउंटर स्टाफ़'],
    [
      'delivery',
      'delivery',
      'delivery',
      'Delivery helper',
      'டெலிவரி உதவியாளர்',
      'డెలివరీ సహాయకులు',
      'डिलीवरी सहायक',
    ],
  ] as const
).map(([id, icon, skill, en, ta, te, hi]) => ({ id, icon, skill, name: { en, ta, te, hi } }));

export const jobRoleById = (id: string) => JOB_ROLES.find((role) => role.id === id);

export const JOB_TAGS = [
  'urgent',
  'food',
  'travel',
  'sameDayPay',
  'festival',
  'womenOnly',
] as const;
export type JobTag = (typeof JOB_TAGS)[number];
export const DRESS_CODES = ['blackWhite', 'uniformGiven', 'neatCasual'] as const;
export const BRING_ITEMS = ['idCard', 'closedShoes', 'waterBottle', 'hairCover'] as const;
export type PayUnit = 'perShift' | 'perHour';

export interface Business {
  id: string;
  name: string;
  verticalId: string;
  localityId: string;
  rating: number;
  ratingCount: number;
  verified: boolean;
  jobsPosted: number;
}

export interface JobPost {
  id: string;
  businessId: string;
  verticalId: string;
  roleId: string;
  /** Local calendar day, "2026-12-24". */
  date: string;
  /** Minutes after midnight on `date`. `endsAt` passes 1440 for shifts that run overnight. */
  startsAt: number;
  endsAt: number;
  pay: number;
  payUnit: PayUnit;
  openings: number;
  filled: number;
  tags: JobTag[];
  dressCode: (typeof DRESS_CODES)[number];
  bring: (typeof BRING_ITEMS)[number][];
  localityId: string;
  address: string;
  /** Written by the business, in their own language. */
  description: string;
  boosted: boolean;
}

/** A job as one worker sees it. */
export interface JobListing extends JobPost {
  business: Business;
  distanceM: number;
  saved: boolean;
  application: { id: string; status: ApplicationStatus } | null;
}

export interface Application {
  id: string;
  job: JobListing;
  status: ApplicationStatus;
  note: string;
  /** Every status reached, oldest first. Times are ISO strings. */
  history: { status: ApplicationStatus; at: string }[];
  /** Only for invitations. */
  respondBy: string | null;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  /** Set when the shift ends. */
  payment: { amount: number; status: PaymentStatus } | null;
  /** Stars the worker gave the business. */
  stars: number | null;
}

export const SHIFT_TIMES = ['morning', 'evening', 'night'] as const;
export const DATE_RANGES = ['any', 'today', 'tomorrow', 'weekend', 'week'] as const;
export const JOB_SORTS = ['nearest', 'highestPay', 'soonest'] as const;
export const MAX_DISTANCE_KM = 15;

export const jobFiltersSchema = z.object({
  query: z.string().default(''),
  verticalId: z.string().nullable().default(null),
  dates: z.enum(DATE_RANGES).default('any'),
  shiftTimes: z.array(z.enum(SHIFT_TIMES)).default([]),
  /** For the whole shift, so hourly and per-shift jobs compare fairly. */
  minPay: z.number().default(0),
  maxDistanceKm: z.number().default(MAX_DISTANCE_KM),
  food: z.boolean().default(false),
  sameDayPay: z.boolean().default(false),
  sort: z.enum(JOB_SORTS).default('nearest'),
});
export type JobFilters = z.infer<typeof jobFiltersSchema>;
export const DEFAULT_JOB_FILTERS: JobFilters = jobFiltersSchema.parse({});

export const MATCH_REASONS = ['skills', 'nearby', 'availability', 'pay'] as const;
export type MatchReason = (typeof MATCH_REASONS)[number];
export interface JobMatch {
  job: JobListing;
  /** Strongest first. */
  reasons: MatchReason[];
}

export interface WorkerSummary {
  available: boolean;
  earnedLast30Days: number;
  pendingPay: number;
  shiftsDone: number;
  rating: number;
  ratingCount: number;
}

export interface JobPage {
  items: JobListing[];
  total: number;
  nextPage: number | null;
}

export interface JobsApi {
  list(userId: string, filters: JobFilters, page: number): Promise<JobPage>;
  recommended(userId: string): Promise<JobMatch[]>;
  get(userId: string, jobId: string): Promise<JobListing>;
  saved(userId: string): Promise<JobListing[]>;
  setSaved(userId: string, jobId: string, saved: boolean): Promise<void>;
  apply(userId: string, jobId: string, note: string): Promise<Application>;
  applications(userId: string): Promise<Application[]>;
  withdraw(userId: string, applicationId: string): Promise<void>;
  respondToInvite(userId: string, applicationId: string, accept: boolean): Promise<Application>;
  checkIn(userId: string, applicationId: string): Promise<Application>;
  checkOut(userId: string, applicationId: string): Promise<Application>;
  rateBusiness(userId: string, applicationId: string, stars: number): Promise<Application>;
  summary(userId: string): Promise<WorkerSummary>;
  setAvailable(userId: string, available: boolean): Promise<void>;
}

export const shiftHours = (job: Pick<JobPost, 'startsAt' | 'endsAt'>) =>
  (job.endsAt - job.startsAt) / 60;

/** What a full shift pays, whichever way the business quotes it. */
export const shiftPay = (job: Pick<JobPost, 'pay' | 'payUnit' | 'startsAt' | 'endsAt'>) =>
  job.payUnit === 'perShift' ? job.pay : Math.round(job.pay * shiftHours(job));

export function shiftTimeOf(startsAt: number): (typeof SHIFT_TIMES)[number] {
  if (startsAt < 12 * 60) return 'morning';
  return startsAt < 19 * 60 ? 'evening' : 'night';
}
