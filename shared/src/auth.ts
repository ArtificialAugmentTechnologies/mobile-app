import type { Profile, Profiles } from './profiles';
import type { Role } from './roles';

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;

export interface User {
  id: string;
  phone: string;
  /** A role is held once its profile exists. One account can hold several. */
  profiles: Profiles;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export const API_ERROR_CODES = [
  'otp_invalid',
  'otp_locked',
  'job_full',
  'invite_expired',
  'not_allowed',
  'not_found',
  'network',
  'unknown',
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

/** The contract the mock implements now and the HTTP client implements in Phase 7. */
export interface AuthApi {
  requestOtp(phone: string): Promise<void>;
  verifyOtp(phone: string, code: string): Promise<Session>;
  saveProfile<R extends Role>(userId: string, role: R, profile: Profile<R>): Promise<User>;
}
