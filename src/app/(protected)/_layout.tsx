import { Redirect, Stack, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AuthLoadingScreen } from '@/components/AuthLoadingScreen';
import { ThemedText } from '@/components/themed-text';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { restoreAuthSession } from '@/features/auth/auth-slice';
import { useTheme } from '@/hooks/use-theme';

export default function ProtectedLayout() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);
  const restoreError = useAppSelector((state) => state.auth.restoreError);
  const theme = useTheme();

  if (status === 'loading') {
    return <AuthLoadingScreen />;
  }

  if (status === 'unauthenticated') {
    return <Redirect href="/login" />;
  }

  if (status === 'error') {
    return (
      <View style={[styles.errorScreen, { backgroundColor: theme.background }]}>
        <ThemedText type="subtitle">Could not restore your session</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {restoreError}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={() => void dispatch(restoreAuthSession())}
          style={[styles.button, { backgroundColor: theme.primary }]}>
          <ThemedText type="smallBold" style={styles.buttonText}>
            Retry
          </ThemedText>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/login')}>
          <ThemedText type="linkPrimary">Go to sign in</ThemedText>
        </Pressable>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="book/[key]" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  errorScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
  },
});
