import { LOCALE_NAMES, LOCALES } from '@app/shared';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet, Button, Chip, SegmentedControl } from '@/components/ui';
import { useLocale } from '@/i18n';
import { useSession } from '@/store/session';
import { useSettings } from '@/store/settings';
import { MenuRow } from './MenuRow';

export const MenuGroup = ({ children }: { children: ReactNode }) => (
  <View className="overflow-hidden rounded-lg border border-border bg-surface py-1">
    {children}
  </View>
);

/** The part of a profile tab that is the same for every role. */
export function AccountMenu() {
  const { t } = useTranslation();
  const locale = useLocale();
  const signOut = useSession((state) => state.signOut);
  const { themeMode, setThemeMode, setLanguage } = useSettings();
  const [sheet, setSheet] = useState<'language' | 'theme' | null>(null);

  return (
    <>
      <MenuGroup>
        <MenuRow
          icon="languages"
          label={t('profile.language')}
          value={LOCALE_NAMES[locale]}
          onPress={() => setSheet('language')}
        />
        <MenuRow
          icon="palette"
          label={t('theme.title')}
          value={t(`theme.${themeMode}`)}
          onPress={() => setSheet('theme')}
        />
        <MenuRow icon="swap" label={t('home.switchRole')} onPress={() => router.push('/role')} />
      </MenuGroup>
      <Button
        variant="ghost"
        icon="logout"
        label={t('home.logout')}
        onPress={() => void signOut().then(() => router.replace('/'))}
      />

      <BottomSheet
        open={sheet === 'language'}
        onClose={() => setSheet(null)}
        title={t('profile.language')}
      >
        <View className="flex-row flex-wrap gap-2">
          {LOCALES.map((code) => (
            <Chip
              key={code}
              label={LOCALE_NAMES[code]}
              selected={code === locale}
              onPress={() => setLanguage(code)}
            />
          ))}
        </View>
      </BottomSheet>
      <BottomSheet open={sheet === 'theme'} onClose={() => setSheet(null)} title={t('theme.title')}>
        <SegmentedControl
          accessibilityLabel={t('theme.title')}
          value={themeMode}
          onChange={setThemeMode}
          options={(['system', 'light', 'dark'] as const).map((value) => ({
            value,
            label: t(`theme.${value}`),
          }))}
        />
      </BottomSheet>
    </>
  );
}
