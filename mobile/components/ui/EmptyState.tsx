import { MotiView } from 'moti';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { transition } from '@/theme/motion';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface EmptyStateProps {
  title: string;
  body?: string;
  icon?: IconName;
  /** Replaces the icon, e.g. with a Lottie animation. */
  illustration?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  body,
  icon = 'noResults',
  illustration,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="items-center gap-2 px-6 py-8">
      <MotiView
        from={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={transition({ type: 'spring', damping: 14 })}
      >
        {illustration ?? (
          <View className="mb-2 h-20 w-20 items-center justify-center rounded-full bg-primarySoft">
            <Icon name={icon} size={36} color="primaryText" />
          </View>
        )}
      </MotiView>
      <Text variant="h3" align="center">
        {title}
      </Text>
      {body && (
        <Text color="textSecondary" align="center">
          {body}
        </Text>
      )}
      {actionLabel && onAction && (
        <View className="mt-2">
          <Button label={actionLabel} onPress={onAction} variant="secondary" compact />
        </View>
      )}
    </View>
  );
}
