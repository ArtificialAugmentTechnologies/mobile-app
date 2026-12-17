export const APPLICATION_STATUSES = [
  'applied',
  'shortlisted',
  'invited',
  'confirmed',
  'completed',
  'rejected',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** In the order a booking moves through them; `cancelled` can happen at any point. */
export const SERVICE_PROGRESS = [
  'requested',
  'accepted',
  'onTheWay',
  'arrived',
  'fixing',
  'completed',
] as const;
export type ServiceRequestStatus = (typeof SERVICE_PROGRESS)[number] | 'cancelled';

export const PAYMENT_STATUSES = ['pending', 'paid'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type AnyStatus = ApplicationStatus | ServiceRequestStatus | PaymentStatus;
