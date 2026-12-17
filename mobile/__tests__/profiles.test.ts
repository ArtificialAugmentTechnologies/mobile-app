import {
  businessProfileSchema,
  customerProfileSchema,
  partnerProfileSchema,
  phoneSchema,
  workerProfileSchema,
} from '@app/shared';
import en from '@/i18n/locales/en.json';

const worker = {
  name: 'Priya Raman',
  ageRange: '18-20',
  occupation: 'Govt Arts College',
  localityId: 'fairlands',
  languages: ['ta'],
  skills: ['serving'],
  availability: ['weekends'],
  expectedPay: 600,
  emergencyPhone: '9876543210',
};
const partner = {
  shopName: 'Selvam Tyres',
  ownerName: 'Selvam',
  address: '12 Omalur Main Road',
  localityId: 'five_roads',
  services: [{ serviceTypeId: 'tube_puncture', price: 100 }],
  opensAt: 480,
  closesAt: 1200,
  serviceRadiusKm: 5,
};
const customer = { name: 'Arun', localityId: 'gugai', vehicleNumber: '', vehicleModel: '' };

it('accepts Indian mobile numbers only', () => {
  expect(phoneSchema.safeParse('9876543210').success).toBe(true);
  for (const bad of ['1234567890', '98765', '98765432101', 'abcdefghij']) {
    expect(phoneSchema.safeParse(bad).success).toBe(false);
  }
});

it('blocks anyone under 18 from a worker profile', () => {
  expect(workerProfileSchema.safeParse(worker).success).toBe(true);
  const result = workerProfileSchema.safeParse({ ...worker, ageRange: 'under18' });
  expect(result.error?.issues[0]?.message).toBe('errors.under18');
});

it.each([
  ['tn 30 ab 1234', 'TN30AB1234'],
  ['TN-30-1234', 'TN301234'],
  ['22 BH 1234 AA', '22BH1234AA'],
  ['', ''],
])('tidies the bike number %s', (typed, stored) => {
  expect(customerProfileSchema.parse({ ...customer, vehicleNumber: typed }).vehicleNumber).toBe(
    stored,
  );
});

it('rejects a bike number that cannot be real', () => {
  expect(customerProfileSchema.safeParse({ ...customer, vehicleNumber: 'HELLO' }).success).toBe(
    false,
  );
});

it('needs closing time after opening time', () => {
  expect(partnerProfileSchema.safeParse(partner).success).toBe(true);
  const result = partnerProfileSchema.safeParse({ ...partner, closesAt: 480 });
  expect(result.error?.issues[0]).toMatchObject({ path: ['closesAt'], message: 'errors.hours' });
});

it('makes GST optional but checks its shape', () => {
  const gst = businessProfileSchema.shape.gst;
  expect(gst.parse('')).toBe('');
  expect(gst.parse('33abcde1234f1z5')).toBe('33ABCDE1234F1Z5');
  expect(gst.safeParse('33ABC').success).toBe(false);
});

it('has a translation for every message the forms can show', () => {
  const longText = 'x'.repeat(500);
  const attempts = [
    workerProfileSchema.safeParse({}),
    workerProfileSchema.safeParse({ ...worker, name: longText, ageRange: 'under18', skills: [] }),
    businessProfileSchema.safeParse({ gst: 'bad', address: '' }),
    customerProfileSchema.safeParse({ ...customer, name: '', vehicleNumber: 'bad' }),
    partnerProfileSchema.safeParse({ ...partner, services: [], closesAt: 0 }),
    partnerProfileSchema.safeParse({ ...partner, closesAt: 0 }),
  ];
  // Sliders and steppers cannot produce a missing or out-of-range number, so those are skipped.
  const typed = attempts
    .flatMap((attempt) => attempt.error?.issues ?? [])
    .filter((issue) => issue.path[0] !== 'expectedPay');
  expect(typed.length).toBeGreaterThan(10);
  for (const { message, path } of typed) {
    const key = message.replace('errors.', '');
    expect([path, message, key in en.errors]).toEqual([path, message, true]);
  }
});
