import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { SuccessAnimation } from './SuccessAnimation';

interface SuccessProps {
  title: string;
  body: string;
  /** What to do next: one or two buttons. */
  children: ReactNode;
}

export function Success({ title, body, children }: SuccessProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-background px-6">
      <SuccessAnimation />
      <Text variant="h1" align="center">
        {title}
      </Text>
      <Text color="textSecondary" align="center">
        {body}
      </Text>
      <View className="mt-4 gap-1 self-stretch">{children}</View>
    </View>
  );
}
