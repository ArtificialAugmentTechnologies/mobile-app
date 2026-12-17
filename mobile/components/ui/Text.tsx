import { Children } from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { detectScript, fontFamily } from '@/theme/fonts';
import { typeScale, type ColorToken, type TextVariant } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: ColorToken;
  align?: 'left' | 'center' | 'right';
  /** Equal-width digits, so prices and timers don't jitter. */
  tabular?: boolean;
}

export function Text({
  variant = 'body',
  color = 'textPrimary',
  align,
  tabular,
  style,
  children,
  ...rest
}: TextProps) {
  const { colors } = useTheme();
  const { size, line, weight, heading } = typeScale[variant];
  const content = Children.toArray(children)
    .filter((child) => typeof child === 'string')
    .join('');
  const script = detectScript(content);
  const isLatin = script === 'latin';

  return (
    <RNText
      accessibilityRole={heading ? 'header' : undefined}
      {...rest}
      style={[
        {
          color: colors[color],
          fontFamily: fontFamily(script, weight, heading),
          fontSize: size,
          // Indian scripts stack marks above and below the line and clip at Latin line heights.
          lineHeight: isLatin ? line : Math.round(line * 1.2),
          letterSpacing: heading && isLatin ? -0.3 : 0,
          textAlign: align,
        },
        tabular && { fontVariant: ['tabular-nums'] },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}
