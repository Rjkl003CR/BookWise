import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import * as SplashScreen from 'expo-splash-screen';

import { restoreAuthSession } from '@/features/auth/auth-slice';
import { hydrateLibrary } from '@/features/library/library-slice';
import { hydrateOnboarding } from '@/features/onboarding/onboarding-slice';
import { hydrateSettings } from '@/features/settings/settings-slice';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppSelector } from '@/store/hooks';
import { store } from '@/store';

SplashScreen.setOptions({ duration: 350, fade: true });

function RootNavigator() {
  const dispatch = store.dispatch;
  const started = useRef(false);
  const systemScheme = useColorScheme();
  const preference = useAppSelector((state) => state.settings.themePreference);
  const isDark = (preference === 'system' ? systemScheme : preference) === 'dark';

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      void dispatch(restoreAuthSession());
      void dispatch(hydrateLibrary());
      void dispatch(hydrateSettings());
      void dispatch(hydrateOnboarding());
    }
  }, [dispatch]);

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(protected)" />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootNavigator />
    </Provider>
  );
}
