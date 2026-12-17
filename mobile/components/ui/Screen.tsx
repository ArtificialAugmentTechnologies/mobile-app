import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing } from '@/theme/tokens';
import { IconButton } from './IconButton';
import { Text } from './Text';

interface ScreenProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  /** Sits above the title, e.g. step progress. */
  top?: ReactNode;
  /** Stays pinned above the keyboard: the screen's main action. */
  footer?: ReactNode;
  children?: ReactNode;
}

export function Screen({ title, subtitle, onBack, top, footer, children }: ScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, padding: spacing[5], gap: spacing[6] }}
        >
          {onBack && (
            <View className="self-start">
              <IconButton icon="back" label={t('common.back')} onPress={onBack} />
            </View>
          )}
          {top}
          <View className="gap-2">
            <Text variant="h1">{title}</Text>
            {subtitle && <Text color="textSecondary">{subtitle}</Text>}
          </View>
          {children}
        </ScrollView>
        {footer && (
          <View
            className="gap-2 border-t border-border bg-background px-5 pt-3"
            style={{ paddingBottom: insets.bottom + spacing[3] }}
          >
            {footer}
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
