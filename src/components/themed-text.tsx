import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?:
    | 'default'
    | 'display'
    | 'title'
    | 'small'
    | 'smallBold'
    | 'subtitle'
    | 'caption'
    | 'link'
    | 'linkPrimary'
    | 'code'
    | 'eyebrow';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const defaultColor =
    type === 'link' || type === 'linkPrimary'
      ? 'primary'
      : type === 'eyebrow'
        ? 'textSecondary'
        : 'text';

  return (
    <Text style={[{ color: theme[themeColor ?? defaultColor] }, styles[type], style]} {...rest} />
  );
}

const styles = StyleSheet.create({
  display: {
    ...Typography.display,
  },
  small: {
    ...Typography.body,
  },
  smallBold: {
    ...Typography.bodyEmphasis,
  },
  default: {
    ...Typography.body,
  },
  title: {
    ...Typography.title,
  },
  subtitle: {
    ...Typography.subtitle,
  },
  caption: {
    ...Typography.caption,
  },
  link: {
    lineHeight: 22,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 22,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: '700' }) ?? '500',
    fontSize: 12,
  },
  eyebrow: {
    ...Typography.label,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
});
