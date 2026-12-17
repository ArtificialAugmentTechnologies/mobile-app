import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

interface IconButtonProps {
  icon: IconName;
  /** Read aloud by screen readers; icons alone say nothing. */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** For sitting on a picture rather than the page. */
  onArt?: boolean;
}

export function IconButton({
  icon,
  label,
  onPress,
  disabled = false,
  onArt = false,
}: IconButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      className={`h-12 w-12 items-center justify-center rounded-full ${
        onArt ? 'bg-surface' : 'bg-surfaceAlt'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      <Icon name={icon} size={22} />
    </PressableScale>
  );
}
