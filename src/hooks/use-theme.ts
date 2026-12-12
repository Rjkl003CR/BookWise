/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppSelector } from '@/store/hooks';

export function useTheme() {
  const systemScheme = useColorScheme();
  const preference = useAppSelector((state) => state.settings.themePreference);
  const scheme = preference === 'system' ? systemScheme : preference;
  const theme = scheme === 'dark' ? 'dark' : 'light';

  return Colors[theme];
}
