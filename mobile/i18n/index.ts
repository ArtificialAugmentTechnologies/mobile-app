import { isLocale, type Locale } from '@app/shared';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import { useSettings } from '@/store/settings';
import en from './locales/en.json';
import hi from './locales/hi.json';
import ta from './locales/ta.json';
import te from './locales/te.json';

export function deviceLocale(): Locale {
  return (
    getLocales()
      .map((locale) => locale.languageCode)
      .find(isLocale) ?? 'en'
  );
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ta: { translation: ta },
    te: { translation: te },
    hi: { translation: hi },
  },
  lng: deviceLocale(),
  fallbackLng: 'en',
  // By default i18next finishes starting up a moment later and would overwrite the saved language.
  initAsync: false,
  interpolation: { escapeValue: false },
});

function applySavedLanguage() {
  const next = useSettings.getState().language ?? deviceLocale();
  if (next !== i18n.language) void i18n.changeLanguage(next);
}
// Saved settings can finish loading before or after this file runs, so handle both.
useSettings.subscribe(applySavedLanguage);
applySavedLanguage();

export function useLocale(): Locale {
  const { i18n: instance } = useTranslation();
  return isLocale(instance.language) ? instance.language : 'en';
}

export default i18n;
