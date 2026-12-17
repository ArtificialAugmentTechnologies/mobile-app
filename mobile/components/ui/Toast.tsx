import { AnimatePresence, MotiView } from 'moti';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { transition } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type ToastTone = 'success' | 'error' | 'info';

interface ToastState {
  toast: { message: string; tone: ToastTone } | null;
  show: (message: string, tone?: ToastTone) => void;
  hide: () => void;
}

const useToast = create<ToastState>((set) => ({
  toast: null,
  show: (message, tone = 'info') => set({ toast: { message, tone } }),
  hide: () => set({ toast: null }),
}));

/** Callable from anywhere, including outside React (e.g. an API error handler). */
export const showToast = (message: string, tone?: ToastTone) =>
  useToast.getState().show(message, tone);

export const hideToast = () => useToast.getState().hide();

const icons: Record<ToastTone, IconName> = { success: 'success', error: 'alert', info: 'info' };
const VISIBLE_MS = 3500;

/** Mounted once, in the root layout. */
export function ToastHost() {
  const toast = useToast((state) => state.toast);
  const hide = useToast((state) => state.hide);
  const { shadows } = useTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, hide]);

  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        pointerEvents: 'none',
        position: 'absolute',
        top: insets.top + spacing[2],
        left: spacing[4],
        right: spacing[4],
      }}
    >
      <AnimatePresence>
        {toast && (
          <MotiView
            key="toast"
            from={{ opacity: 0, translateY: -24 }}
            animate={{ opacity: 1, translateY: 0 }}
            exit={{ opacity: 0, translateY: -24 }}
            transition={transition({ type: 'timing', duration: 220 })}
            style={{ boxShadow: shadows.raised, borderRadius: radii.md }}
          >
            <View className="flex-row items-center gap-3 rounded-md border border-border bg-surface p-4">
              <Icon name={icons[toast.tone]} size={22} color={toast.tone} />
              <Text variant="bodyStrong" style={{ flex: 1 }}>
                {toast.message}
              </Text>
            </View>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}
