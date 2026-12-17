import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';
import { IconButton } from './IconButton';
import { Text } from './Text';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

const Backdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.5} />
);

/** Sizes itself to its content and scrolls when that is taller than the screen. */
export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  const ref = useRef<BottomSheetModal>(null);
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  // Dismissing a sheet that was never presented leaves it unable to open, so undo only what we did.
  useEffect(() => {
    if (!open) return;
    const sheet = ref.current;
    sheet?.present();
    return () => sheet?.dismiss();
  }, [open]);

  return (
    <BottomSheetModal
      ref={ref}
      onDismiss={onClose}
      topInset={insets.top}
      backdropComponent={Backdrop}
      backgroundStyle={{ backgroundColor: colors.surface, borderRadius: radii.xl }}
      handleIndicatorStyle={{ backgroundColor: colors.borderStrong }}
    >
      <BottomSheetScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing[5],
          paddingBottom: insets.bottom + spacing[5],
          gap: spacing[4],
        }}
      >
        <View className="flex-row items-center justify-between gap-2">
          <Text variant="h2" style={{ flexShrink: 1 }}>
            {title}
          </Text>
          <IconButton icon="close" label={t('common.close')} onPress={onClose} />
        </View>
        {children}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}
