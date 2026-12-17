import type { Session } from '@app/shared';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

type Tokens = Pick<Session, 'accessToken' | 'refreshToken'>;
const KEY = 'session-tokens';

// SecureStore has no web version. The browser build is only a preview, so it keeps no tokens.
const supported = Platform.OS !== 'web';

/** Tokens live in Android's encrypted storage, never alongside ordinary settings. */
export async function saveTokens({ accessToken, refreshToken }: Tokens): Promise<void> {
  if (supported) await SecureStore.setItemAsync(KEY, JSON.stringify({ accessToken, refreshToken }));
}

export async function clearTokens(): Promise<void> {
  if (supported) await SecureStore.deleteItemAsync(KEY);
}
