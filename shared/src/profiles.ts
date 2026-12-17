import { z } from 'zod';
import type { Role } from './roles';

/**
 * Every message is a translation key under `errors.` so the app can show it in any language and
 * the backend can return it unchanged.
 */
const text = (message: string, min = 2, max = 80) =>
  z.string(message).trim().min(min, message).max(max, 'errors.tooLong');
const choice = z.string('errors.choose').min(1, 'errors.choose');
const photo = z.string().optional();

export const phoneSchema = z
  .string('errors.phone')
  .trim()
  .regex(/^[6-9]\d{9}$/, 'errors.phone');

export const AGE_RANGES = ['under18', '18-20', '21-25', '26-35', '36plus'] as const;
export const GENDERS = ['female', 'male', 'other'] as const;
export const SPOKEN_LANGUAGES = ['ta', 'en', 'te', 'hi', 'kn', 'ml'] as const;
/** In each language's own script, like `LOCALE_NAMES`. */
export const SPOKEN_LANGUAGE_NAMES: Record<(typeof SPOKEN_LANGUAGES)[number], string> = {
  ta: 'தமிழ்',
  en: 'English',
  te: 'తెలుగు',
  hi: 'हिन्दी',
  kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം',
};
export const SKILLS = [
  'serving',
  'packing',
  'billing',
  'cleaning',
  'cookingHelp',
  'delivery',
] as const;
export const AVAILABILITY = ['weekdayDays', 'weekdayEvenings', 'weekends', 'festivals'] as const;

export const workerProfileSchema = z.object({
  photoUri: photo,
  name: text('errors.name'),
  ageRange: z
    .enum(AGE_RANGES, 'errors.choose')
    .refine((value) => value !== 'under18', 'errors.under18'),
  gender: z.enum(GENDERS).optional(),
  occupation: text('errors.required'),
  localityId: choice,
  languages: z.array(z.enum(SPOKEN_LANGUAGES), 'errors.chooseOne').min(1, 'errors.chooseOne'),
  skills: z.array(z.enum(SKILLS), 'errors.chooseOne').min(1, 'errors.chooseOne'),
  availability: z.array(z.enum(AVAILABILITY), 'errors.chooseOne').min(1, 'errors.chooseOne'),
  expectedPay: z.number().int().min(100).max(5000),
  idPhotoUri: photo,
  emergencyPhone: phoneSchema,
});

export const businessProfileSchema = z.object({
  photoUri: photo,
  businessName: text('errors.name'),
  /** A staffing vertical's id, or "other". */
  businessType: choice,
  contactName: text('errors.name'),
  address: text('errors.address', 8, 200),
  localityId: choice,
  gst: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d])?$/, 'errors.gst'),
});

export const customerProfileSchema = z.object({
  photoUri: photo,
  name: text('errors.name'),
  localityId: choice,
  /** Accepts "tn 30 ab 1234"; stored as "TN30AB1234". */
  vehicleNumber: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, '').toUpperCase())
    .pipe(
      z
        .string()
        .regex(/^([A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}|\d{2}BH\d{4}[A-Z]{1,2})?$/, 'errors.vehicle'),
    ),
  vehicleModel: z.string().trim().max(60, 'errors.tooLong'),
});

export const partnerProfileSchema = z
  .object({
    photoUri: photo,
    shopName: text('errors.name'),
    ownerName: text('errors.name'),
    address: text('errors.address', 8, 200),
    localityId: choice,
    services: z
      .array(z.object({ serviceTypeId: z.string(), price: z.number().int().min(10).max(10000) }))
      .min(1, 'errors.chooseOne'),
    /** Minutes after midnight. */
    opensAt: z.number().int().min(0).max(1440),
    closesAt: z.number().int().min(0).max(1440),
    /** 0 means customers come to the shop. */
    serviceRadiusKm: z.number().int().min(0).max(20),
    idPhotoUri: photo,
  })
  .refine((value) => value.closesAt > value.opensAt, {
    path: ['closesAt'],
    message: 'errors.hours',
  });

export const profileSchemas = {
  worker: workerProfileSchema,
  business: businessProfileSchema,
  customer: customerProfileSchema,
  partner: partnerProfileSchema,
} satisfies Record<Role, z.ZodType>;

export type ProfileInput<R extends Role> = z.input<(typeof profileSchemas)[R]>;
export type Profile<R extends Role> = z.output<(typeof profileSchemas)[R]>;
export type Profiles = { [R in Role]?: Profile<R> };
