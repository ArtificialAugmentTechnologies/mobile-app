import { jobRoleById, verticalById } from '@app/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { Icon, toIconName, type IconName } from '@/components/ui';
import { mix } from '@/theme/mix';
import { onGradient, onVerticalAccent } from '@/theme/tokens';

interface JobArtProps {
  verticalId: string;
  roleId: string;
  height: number;
  /** Size of the main picture. */
  iconSize?: number;
}

/** Fixed places for the faint background icons, as percentages, so they never jump about. */
const SCATTER = [
  { top: '8%', left: '6%', size: 30, turn: '-14deg' },
  { top: '58%', left: '16%', size: 24, turn: '18deg' },
  { top: '16%', left: '40%', size: 22, turn: '10deg' },
  { top: '66%', left: '46%', size: 28, turn: '-8deg' },
] as const;

/** Illustrated header in the vertical's own colour, drawn from its icon and the role's. */
export function JobArt({ verticalId, roleId, height, iconSize = 72 }: JobArtProps) {
  const vertical = verticalById(verticalId);
  const accent = vertical?.accent ?? verticalById('catering')?.accent ?? onVerticalAccent;
  const role = toIconName(jobRoleById(roleId)?.icon ?? '');
  const scatter: IconName[] = [toIconName(vertical?.icon ?? ''), role];

  return (
    <View style={{ height, overflow: 'hidden', backgroundColor: accent }}>
      <View aria-hidden style={StyleSheet.absoluteFill}>
        <LinearGradient
          colors={[mix(accent, onGradient, 0.35), accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {SCATTER.map(({ top, left, size, turn }, index) => (
          <View
            key={top}
            style={{
              position: 'absolute',
              top,
              left,
              opacity: 0.16,
              transform: [{ rotate: turn }],
            }}
          >
            <Icon name={scatter[index % 2] ?? role} size={size} tint={onVerticalAccent} />
          </View>
        ))}
        <View
          style={{
            position: 'absolute',
            right: -height * 0.12,
            top: height * 0.06,
            width: height * 1.05,
            height: height * 1.05,
            borderRadius: height,
            backgroundColor: 'rgba(255, 255, 255, 0.28)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={role} size={iconSize} tint={onVerticalAccent} />
        </View>
      </View>
    </View>
  );
}
