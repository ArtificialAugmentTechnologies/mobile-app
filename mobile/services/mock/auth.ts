import AsyncStorage from '@react-native-async-storage/async-storage';
import { phoneSchema, profileSchemas, type AuthApi, type User } from '@app/shared';
import { ApiError } from '../errors';

export const MOCK_OTP = '123456';
const MAX_ATTEMPTS = 5;
const LATENCY_MS = process.env.NODE_ENV === 'test' ? 0 : 600;

export const wait = () => new Promise<void>((resolve) => setTimeout(resolve, LATENCY_MS));
const storageKey = (phone: string) => `mock:user:${phone}`;

export async function loadUser(phone: string): Promise<User> {
  const saved = await AsyncStorage.getItem(storageKey(phone));
  return saved ? (JSON.parse(saved) as User) : { id: `user-${phone}`, phone, profiles: {} };
}

const attempts = new Map<string, number>();

/** Keeps accounts on the phone, so logging out and back in brings the same profiles back. */
export const mockAuthApi: AuthApi = {
  async requestOtp(phone) {
    await wait();
    phoneSchema.parse(phone);
    attempts.set(phone, 0);
  },

  async verifyOtp(phone, code) {
    await wait();
    const tries = (attempts.get(phone) ?? 0) + 1;
    if (tries > MAX_ATTEMPTS) throw new ApiError('otp_locked');
    attempts.set(phone, tries);
    if (code !== MOCK_OTP)
      throw new ApiError(tries === MAX_ATTEMPTS ? 'otp_locked' : 'otp_invalid');
    attempts.delete(phone);
    return {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      user: await loadUser(phone),
    };
  },

  async saveProfile(userId, role, profile) {
    await wait();
    const user = await loadUser(userId.replace('user-', ''));
    const updated: User = {
      ...user,
      profiles: { ...user.profiles, [role]: profileSchemas[role].parse(profile) },
    };
    await AsyncStorage.setItem(storageKey(user.phone), JSON.stringify(updated));
    return updated;
  },
};
