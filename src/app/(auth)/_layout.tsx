import { Redirect, Stack, usePathname } from 'expo-router';

import { AuthLoadingScreen } from '@/components/AuthLoadingScreen';
import { useAppSelector } from '@/store/hooks';

export default function AuthLayout() {
  const pathname = usePathname();
  const authStatus = useAppSelector((state) => state.auth.status);
  const onboardingStatus = useAppSelector((state) => state.onboarding.status);
  const onboardingCompleted = useAppSelector((state) => state.onboarding.completed);
  const onboardingNextRoute = useAppSelector((state) => state.onboarding.nextRoute);
  const settingsStatus = useAppSelector((state) => state.settings.status);
  const isWelcomeRoute = pathname === '/welcome';

  if (
    authStatus === 'loading' ||
    onboardingStatus === 'loading' ||
    settingsStatus === 'loading'
  ) {
    return <AuthLoadingScreen />;
  }

  if (authStatus === 'authenticated') {
    return <Redirect href="/(protected)/(tabs)" />;
  }

  if (!onboardingCompleted && !isWelcomeRoute) {
    return <Redirect href="/welcome" />;
  }

  if (onboardingCompleted && isWelcomeRoute) {
    return <Redirect href={onboardingNextRoute} />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
