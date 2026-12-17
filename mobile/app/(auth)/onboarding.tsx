import { LOCALE_NAMES, LOCALES } from '@app/shared';
import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OnboardingArt } from '@/components/features/OnboardingArt';
import { Button, Chip, Text } from '@/components/ui';
import { useLocale } from '@/i18n';
import { useSettings } from '@/store/settings';
import { spacing } from '@/theme/tokens';

const SLIDES = ['work', 'hire', 'fix'] as const;

export default function Onboarding() {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
  const { setLanguage, finishOnboarding } = useSettings();
  const isLast = page === SLIDES.length - 1;

  const finish = () => {
    finishOnboarding();
    router.replace('/login');
  };
  const next = () => {
    if (isLast) return finish();
    pager.current?.scrollTo({ x: width * (page + 1), animated: true });
    setPage(page + 1);
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom + spacing[3] }}
    >
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) =>
          setPage(Math.round(event.nativeEvent.contentOffset.x / width))
        }
        style={{ flex: 1 }}
      >
        {SLIDES.map((slide, index) => (
          <ScrollView
            key={slide}
            style={{ width }}
            contentContainerStyle={{
              flexGrow: 1,
              alignItems: 'center',
              justifyContent: 'center',
              padding: spacing[6],
              gap: spacing[6],
            }}
          >
            {index === 0 && (
              <View className="items-center gap-3">
                <Text variant="bodyStrong">{t('onboarding.language')}</Text>
                <View className="flex-row flex-wrap justify-center gap-2">
                  {LOCALES.map((code) => (
                    <Chip
                      key={code}
                      label={LOCALE_NAMES[code]}
                      selected={code === locale}
                      onPress={() => setLanguage(code)}
                    />
                  ))}
                </View>
              </View>
            )}
            <OnboardingArt topic={slide} />
            <View className="gap-2">
              <Text variant="h1" align="center">
                {t(`onboarding.${slide}Title`)}
              </Text>
              <Text color="textSecondary" align="center">
                {t(`onboarding.${slide}Body`)}
              </Text>
            </View>
          </ScrollView>
        ))}
      </ScrollView>

      <View className="gap-4 px-5">
        <View
          accessible
          accessibilityLabel={t('common.step', { current: page + 1, total: SLIDES.length })}
          className="flex-row justify-center gap-2"
        >
          {SLIDES.map((slide, index) => (
            <View
              key={slide}
              className={`h-2 rounded-full ${index === page ? 'w-6 bg-primary' : 'w-2 bg-borderStrong'}`}
            />
          ))}
        </View>
        <Button hero label={isLast ? t('onboarding.start') : t('common.next')} onPress={next} />
        {/* Keeps its space on the last slide so the main button doesn't jump. */}
        <View className={isLast ? 'opacity-0' : ''} aria-hidden={isLast}>
          <Button variant="ghost" label={t('onboarding.skip')} onPress={finish} disabled={isLast} />
        </View>
      </View>
    </View>
  );
}
