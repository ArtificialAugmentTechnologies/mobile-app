import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';

export default function WorkerLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="invite/[id]" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
