import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface InfoRowProps {
  icon: IconName;
  label?: string;
  children: ReactNode;
}

/** An icon in a soft tile beside a fact: date, place, what to bring. */
export function InfoRow({ icon, label, children }: InfoRowProps) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-10 w-10 items-center justify-center rounded-sm bg-primarySoft">
        <Icon name={icon} size={20} color="primaryText" />
      </View>
      <View className="flex-1">
        {label && (
          <Text variant="caption" color="textSecondary">
            {label}
          </Text>
        )}
        {typeof children === 'string' ? <Text variant="bodyStrong">{children}</Text> : children}
      </View>
    </View>
  );
}
