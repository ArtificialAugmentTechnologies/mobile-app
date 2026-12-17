import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Locale } from '@app/shared';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeMode = 'system' | 'light' | 'dark';

interface SettingsState {
  themeMode: ThemeMode;
  /** `null` follows the phone's language. */
  language: Locale | null;
  onboardingSeen: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (language: Locale) => void;
  finishOnboarding: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'system',
      language: null,
      onboardingSeen: false,
      setThemeMode: (themeMode) => set({ themeMode }),
      setLanguage: (language) => set({ language }),
      finishOnboarding: () => set({ onboardingSeen: true }),
    }),
    { name: 'settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
