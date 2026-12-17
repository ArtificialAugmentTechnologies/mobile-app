import { LinearGradient } from 'expo-linear-gradient';
import type { Tabs } from 'expo-router/js-tabs';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, PressableScale, Text, type IconName } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, radii, spacing } from '@/theme/tokens';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const HEIGHT = 68;
const PILL = { width: 56, height: 32 };

/** How much room scrolling content needs at the bottom to clear the floating bar. */
export function useTabBarSpace() {
  return useSafeAreaInsets().bottom + HEIGHT + spacing[8];
}

interface FloatingTabBarProps extends TabBarProps {
  icons: Record<string, IconName>;
  /** One tab can be a raised button that does something instead of switching. */
  action?: { route: string; onPress: () => void };
}

/** Floats above the content; a soft pill slides to the tab you pick. */
export function FloatingTabBar({
  state,
  descriptors,
  navigateToTab,
  icons,
  action,
}: FloatingTabBarProps) {
  const { colors, shadows, textGradient } = useTheme();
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
          if (route.name === action?.route) {
            return (
              <View key={route.key} className="flex-1 items-center">
                <PressableScale
                  onPress={action.onPress}
                  accessibilityLabel={title}
                  containerStyle={{
                    marginTop: -22,
                    borderRadius: radii.full,
                    boxShadow: shadows.raised,
                  }}
                  className="h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-full border-4 border-surface"
                >
                  <LinearGradient colors={textGradient} style={StyleSheet.absoluteFill} />
                  {/* Wrapped, so it stacks above the gradient in browsers too. */}
                  <View>
                    <Icon name={icons[route.name] ?? 'plus'} size={28} tint={onGradient} />
                  </View>
                </PressableScale>
                <Text variant="caption" numberOfLines={1} color="primaryText" aria-hidden>
                  {title}
                </Text>
              </View>
            );
          }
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
