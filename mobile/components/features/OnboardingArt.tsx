import { MotiView } from 'moti';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { Icon, type IconName } from '@/components/ui';
import { transition } from '@/theme/motion';
import { onVerticalAccent, roleAccents } from '@/theme/tokens';

export type OnboardingTopic = 'work' | 'hire' | 'fix';

const art: Record<OnboardingTopic, { accent: string; icons: [IconName, IconName, IconName] }> = {
  work: { accent: roleAccents.worker, icons: ['job', 'rupee', 'clock'] },
  hire: { accent: roleAccents.business, icons: ['people', 'shop', 'catering'] },
  fix: { accent: roleAccents.customer, icons: ['bike', 'wrench', 'pin'] },
};

const satellites = [
  { top: 12, right: 4 },
  { bottom: 4, left: 4 },
] as const;

export function OnboardingArt({ topic }: { topic: OnboardingTopic }) {
  const reducedMotion = useReducedMotion();
  const { accent, icons } = art[topic];
  const [main, ...rest] = icons;

  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: 220, height: 220 }}
      className="items-center justify-center"
    >
      <View className="absolute h-full w-full rounded-full bg-primarySoft" />
      <View
        style={{ width: 120, height: 120, backgroundColor: accent }}
        className="items-center justify-center rounded-xl"
      >
        <Icon name={main} size={60} tint={onVerticalAccent} />
      </View>
      {rest.map((icon, index) => (
        <MotiView
          key={icon}
          from={{ translateY: 0 }}
          animate={{ translateY: reducedMotion ? 0 : -8 }}
          transition={transition({
            type: 'timing',
            duration: 1600,
            delay: index * 400,
            loop: !reducedMotion,
          })}
          style={[{ position: 'absolute' }, satellites[index]]}
        >
          <View className="h-14 w-14 items-center justify-center rounded-full border border-border bg-surface">
            <Icon name={icon} size={26} color="primaryText" />
          </View>
        </MotiView>
      ))}
    </View>
  );
}
