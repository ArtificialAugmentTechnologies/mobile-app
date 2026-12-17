import { MotiView } from 'moti';
import { View } from 'react-native';
import { Icon } from '@/components/ui';
import { transition } from '@/theme/motion';

/** Lottie's web player downloads its engine from a CDN, so the browser preview uses this instead. */
export function SuccessAnimation() {
  return (
    <View style={{ width: 180, height: 180 }} className="items-center justify-center">
      <MotiView
        from={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={transition({ type: 'spring', damping: 12 })}
      >
        <View className="h-24 w-24 items-center justify-center rounded-full bg-successSoft">
          <Icon name="check" size={48} color="successText" />
        </View>
      </MotiView>
    </View>
  );
}
