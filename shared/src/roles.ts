export const ROLES = ['worker', 'business', 'customer', 'partner'] as const;
export type Role = (typeof ROLES)[number];
export const isRole = (value: unknown): value is Role =>
  (ROLES as readonly unknown[]).includes(value);
