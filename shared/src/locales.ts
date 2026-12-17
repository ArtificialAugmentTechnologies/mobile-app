export const LOCALES = ['en', 'ta', 'te', 'hi'] as const;
export type Locale = (typeof LOCALES)[number];
export type LocalizedText = Record<Locale, string>;

/** Each language's own name, so people can find theirs whatever the UI language is. */
export const LOCALE_NAMES: LocalizedText = {
  en: 'English',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  hi: 'हिन्दी',
};

export const isLocale = (value: unknown): value is Locale =>
  (LOCALES as readonly unknown[]).includes(value);
