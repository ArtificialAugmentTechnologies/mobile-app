/* eslint-disable @typescript-eslint/no-require-imports -- fresh copies need a runtime require */
import type { Locale } from '@app/shared';
import type I18n from 'i18next';

// Each restart loads every module again, which is slow before Jest has cached them.
jest.setTimeout(30_000);

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

/** Loads fresh copies of the modules, as an app restart does. */
function restart() {
  jest.resetModules();
  const { useSettings } = require('@/store/settings') as typeof import('@/store/settings');
  const startI18n = () => (require('@/i18n') as { default: typeof I18n }).default;
  return { setLanguage: (code: Locale) => useSettings.setState({ language: code }), startI18n };
}

it('uses the saved language when settings load before translations', async () => {
  const { setLanguage, startI18n } = restart();
  setLanguage('ta');
  const i18n = startI18n();
  await tick();
  expect(i18n.language).toBe('ta');
});

it('uses the saved language when settings load right after translations', async () => {
  const { setLanguage, startI18n } = restart();
  const i18n = startI18n();
  setLanguage('te');
  await tick();
  expect(i18n.language).toBe('te');
});
