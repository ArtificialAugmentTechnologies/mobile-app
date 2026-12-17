import type { Tabs } from 'expo-router/js-tabs';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Text, type IconName } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const HEIGHT = 68;
const PILL = { width: 56, height: 32 };

/** How much room scrolling content needs at the bottom to clear the floating bar. */
export function useTabBarSpace() {
  return useSafeAreaInsets().bottom + HEIGHT + spacing[8];
}

interface FloatingTabBarProps extends TabBarProps {
  icons: Record<string, IconName>;
}

/** Floats above the content; a soft pill slides to the tab you pick. */
export function FloatingTabBar({ state, descriptors, navigateToTab, icons }: FloatingTabBarProps) {
  const { colors, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const item = width / state.routes.length;

  const position = useSharedValue(state.index);
  useEffect(() => {
    position.set(withSpring(state.index, { damping: 20, stiffness: 220, mass: 0.7 }));
  }, [position, state.index]);
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: position.get() * item + (item - PILL.width) / 2 }],
  }));

  return (
    <View
      style={{
        position: 'absolute',
        left: spacing[3],
        right: spacing[3],
        bottom: insets.bottom + spacing[3],
        height: HEIGHT,
        borderRadius: radii.xl,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        boxShadow: shadows.raised,
      }}
    >
      <View
        accessibilityRole="tablist"
        className="flex-1 flex-row"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {width > 0 && (
          <Animated.View
            style={[
              {
                ...PILL,
                position: 'absolute',
                top: 8,
                borderRadius: PILL.height / 2,
                backgroundColor: colors.primarySoft,
              },
              pill,
            ]}
          />
        )}
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const { title = route.name, tabBarBadge } = descriptors[route.key]?.options ?? {};
          return (
            <Pressable
              key={route.key}
              onPress={() => navigateToTab(route.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              aria-selected={focused}
              accessibilityLabel={tabBarBadge ? `${title}, ${tabBarBadge}` : title}
              className="flex-1 items-center pt-2"
            >
              <View style={PILL} className="items-center justify-center">
                <Icon
                  name={icons[route.name] ?? 'home'}
                  size={22}
                  color={focused ? 'primaryText' : 'textSecondary'}
                />
                {!!tabBarBadge && (
                  <View className="absolute right-0.5 top-0 h-5 min-w-[20px] items-center justify-center rounded-full bg-error px-1">
                    <Text variant="caption" color="onError" tabular>
                      {tabBarBadge}
                    </Text>
                  </View>
                )}
              </View>
              <Text
                variant="caption"
                numberOfLines={1}
                color={focused ? 'primaryText' : 'textSecondary'}
              >
                {title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
