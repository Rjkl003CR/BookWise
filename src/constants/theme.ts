/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    primary: '#176078',
    accent: '#E99A22',
    text: '#263238',
    textSecondary: '#68777D',
    background: '#FAF7F0',
    surface: '#F0E9DC',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#EAF1EE',
    border: '#E8E0D3',
    error: '#B42318',
  },
  dark: {
    primary: '#176078',
    accent: '#E99A22',
    text: '#EDF3F4',
    textSecondary: '#A7B5B9',
    background: '#10181B',
    surface: '#1B282C',
    backgroundElement: '#202E33',
    backgroundSelected: '#263A3D',
    border: '#304146',
    error: '#F97066',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const BackdropOverlays = {
  light: 'rgba(14, 46, 57, 0.35)',
  dark: 'rgba(10, 22, 27, 0.5)',
} as const;

export const GlassSurfaces = {
  light: {
    card: 'rgba(250, 247, 240, 0.9)',
    border: 'rgba(232, 224, 211, 0.9)',
    feature: 'rgba(23, 96, 120, 0.9)',
    featureBorder: 'rgba(255, 255, 255, 0.22)',
  },
  dark: {
    card: 'rgba(24, 34, 38, 0.9)',
    border: 'rgba(255, 255, 255, 0.12)',
    feature: 'rgba(19, 68, 84, 0.9)',
    featureBorder: 'rgba(255, 255, 255, 0.14)',
  },
} as const;

/** Returns theme-matched translucent surface and border styles for glass-layered cards. */
export function getGlassSurfaces(theme: { background: string; text: string }) {
  const isDark = theme.background === Colors.dark.background;
  const glassSurface = isDark ? GlassSurfaces.dark : GlassSurfaces.light;

  return {
    isDark,
    glassSurface,
    cardSurfaceStyle: {
      backgroundColor: glassSurface.card,
      borderColor: glassSurface.border,
      shadowColor: theme.text,
    },
  };
}

export const Typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '700' as const },
  title: { fontSize: 29, lineHeight: 36, fontWeight: '700' as const },
  subtitle: { fontSize: 21, lineHeight: 28, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodyEmphasis: { fontSize: 15, lineHeight: 22, fontWeight: '600' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '700' as const },
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    mono: 'ui-monospace',
  },
  default: { sans: 'sans-serif', mono: 'monospace' },
  web: {
    sans: 'normal',
    mono: 'monospace',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radii = {
  control: 12,
  card: 20,
  panel: 26,
  pill: 999,
} as const;

export const Shadows = {
  card: {
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },
  floating: {
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
} as const;

export const IconSizes = {
  small: 16,
  medium: 20,
  large: 24,
  feature: 32,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
