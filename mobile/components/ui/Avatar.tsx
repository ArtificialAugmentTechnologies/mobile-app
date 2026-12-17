import { Image } from 'expo-image';
import { View } from 'react-native';
import { Text } from './Text';

const sizes = { sm: 36, md: 48, lg: 72 } as const;

/** First letters of the first and last words. Splits by character, not code unit. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked
    .map((word) => Array.from(word ?? '')[0] ?? '')
    .join('')
    .toUpperCase();
}

interface AvatarProps {
  name: string;
  uri?: string;
  size?: keyof typeof sizes;
  online?: boolean;
}

export function Avatar({ name, uri, size = 'md', online }: AvatarProps) {
  const dimension = sizes[size];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={name}
      style={{ width: dimension, height: dimension }}
    >
      <View className="h-full w-full items-center justify-center overflow-hidden rounded-full bg-primarySoft">
        {uri ? (
          <Image source={uri} style={{ width: '100%', height: '100%' }} transition={150} />
        ) : (
          <Text
            variant={size === 'lg' ? 'h2' : size === 'md' ? 'bodyStrong' : 'label'}
            color="primaryText"
            accessibilityRole="none"
          >
            {initials(name)}
          </Text>
        )}
      </View>
      {online && (
        <View className="absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full border-2 border-surface bg-success" />
      )}
    </View>
  );
}
