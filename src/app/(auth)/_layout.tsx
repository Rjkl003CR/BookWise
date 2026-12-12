import { Redirect, Stack } from 'expo-router';

import { AuthLoadingScreen } from '@/components/AuthLoadingScreen';
import { useAppSelector } from '@/store/hooks';

export default function AuthLayout() {
  const authStatus = useAppSelector((state) => state.auth.status);
  const onboardingStatus = useAppSelector((state) => state.onboarding.status);
  const onboardingCompleted = useAppSelector((state) => state.onboarding.completed);
  const settingsStatus = useAppSelector((state) => state.settings.status);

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

  if (authStatus === 'error') {
    return <Redirect href="/(protected)/(tabs)" />;
  }

  if (!onboardingCompleted) {
    return <Redirect href="/welcome" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
