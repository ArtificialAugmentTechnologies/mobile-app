import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';

export default function BusinessLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="post" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
