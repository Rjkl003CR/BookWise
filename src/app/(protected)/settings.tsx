import Feather from '@expo/vector-icons/Feather';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { signOut } from '@/features/auth/auth-slice';
import { setThemePreference, type ThemePreference } from '@/features/settings/settings-slice';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Radii, Shadows, Spacing } from '@/constants/theme';

const themeOptions: {
  value: ThemePreference;
  label: string;
  description: string;
  icon: 'smartphone' | 'sun' | 'moon';
}[] = [
  {
    value: 'system',
    label: 'System default',
    description: 'Follow your device appearance.',
    icon: 'smartphone',
  },
  { value: 'light', label: 'Light', description: 'A warm, bright reading space.', icon: 'sun' },
  { value: 'dark', label: 'Dark', description: 'A softer look for low-light reading.', icon: 'moon' },
];

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to sign out. Please try again.';
}

export default function SettingsScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const preference = useAppSelector((state) => state.settings.themePreference);
  const settingsStatus = useAppSelector((state) => state.settings.status);
  const isSaving = useAppSelector((state) => state.settings.isSaving);
  const error = useAppSelector((state) => state.settings.error);
  const user = useAppSelector((state) => state.auth.user);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const logout = async () => {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await dispatch(signOut()).unwrap();
      router.replace('/login');
    } catch (logoutFailure) {
      setLogoutError(getErrorMessage(logoutFailure));
    } finally {
      setIsLoggingOut(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert('Sign out of BookWise?', 'Your saved library will remain on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => void logout() },
    ]);
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          hitSlop={8}
          style={styles.backButton}>
          <Feather name="arrow-left" size={18} color={theme.primary} />
          <ThemedText type="smallBold" style={{ color: theme.primary }}>
            Back
          </ThemedText>
        </Pressable>

        <View style={styles.heading}>
          <ThemedText type="eyebrow" style={{ color: theme.primary }}>
            MAKE IT YOURS
          </ThemedText>
          <ThemedText type="title">Settings</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Set up BookWise to feel right for you.
          </ThemedText>
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle">Appearance</ThemedText>
          <View style={styles.options}>
            {themeOptions.map((option) => {
              const selected = preference === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{
                    checked: selected,
                    disabled: settingsStatus === 'loading' || isSaving,
                  }}
                  disabled={settingsStatus === 'loading' || isSaving}
                  onPress={() => void dispatch(setThemePreference(option.value))}
                  style={({ pressed }) => [
                    styles.option,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: selected ? theme.primary : theme.border,
                    },
                    selected && { backgroundColor: theme.backgroundSelected },
                    pressed && styles.pressed,
                  ]}>
                  <View style={[styles.optionIcon, { backgroundColor: theme.surface }]}>
                    <Feather name={option.icon} size={19} color={theme.primary} />
                  </View>
                  <View style={styles.optionCopy}>
                    <ThemedText type="smallBold">{option.label}</ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary">
                      {option.description}
                    </ThemedText>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      { borderColor: selected ? theme.primary : theme.textSecondary },
                    ]}>
                    {selected ? (
                      <View style={[styles.radioSelected, { backgroundColor: theme.primary }]} />
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
          {isSaving ? (
            <ThemedText type="caption" themeColor="textSecondary">
              Saving appearance preference...
            </ThemedText>
          ) : null}
          {error ? (
            <ThemedText type="caption" style={{ color: theme.error }}>
              {error}
            </ThemedText>
          ) : null}
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle">Account</ThemedText>
          <View
            style={[
              styles.accountCard,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <View style={[styles.accountIcon, { backgroundColor: theme.backgroundSelected }]}>
              <Feather name="user" size={20} color={theme.primary} />
            </View>
            <View style={styles.accountCopy}>
              <ThemedText type="smallBold">{fullName || user?.username || 'BookWise reader'}</ThemedText>
              {user?.username ? (
                <ThemedText type="caption" themeColor="textSecondary">
                  @{user.username}
                </ThemedText>
              ) : null}
              <ThemedText type="caption" themeColor="textSecondary">
                {user?.email || 'Email unavailable'}
              </ThemedText>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={isLoggingOut}
            onPress={confirmLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              { borderColor: theme.border },
              pressed && styles.pressed,
            ]}>
            <Feather name="log-out" size={18} color={theme.error} />
            <ThemedText type="smallBold" style={{ color: theme.error }}>
              {isLoggingOut ? 'Signing out...' : 'Sign out'}
            </ThemedText>
          </Pressable>
          {logoutError ? (
            <ThemedText type="caption" style={{ color: theme.error }}>
              {logoutError}
            </ThemedText>
          ) : null}
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle">About BookWise</ThemedText>
          <View
            style={[
              styles.aboutCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View style={styles.aboutRow}>
              <ThemedText type="smallBold">App version</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {version}
              </ThemedText>
            </View>
            <View style={[styles.separator, { backgroundColor: theme.border }]} />
            <ThemedText type="caption" themeColor="textSecondary">
              BookWise helps you discover books, build a personal library, and keep track of your
              reading journey.
            </ThemedText>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: 36,
    gap: Spacing.four,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  backButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.two,
  },
  heading: {
    gap: Spacing.two,
  },
  section: {
    gap: Spacing.three,
  },
  options: {
    gap: Spacing.two,
  },
  option: {
    borderRadius: Radii.control,
    borderWidth: 1,
    minHeight: 78,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  optionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCopy: {
    flex: 1,
    gap: 3,
  },
  radio: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  accountCard: {
    minHeight: 84,
    borderWidth: 1,
    borderRadius: Radii.control,
    padding: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    ...Shadows.card,
  },
  accountIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountCopy: {
    flex: 1,
    gap: 2,
  },
  logoutButton: {
    minHeight: 48,
    borderRadius: Radii.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  aboutCard: {
    borderRadius: Radii.control,
    padding: Spacing.three,
    gap: Spacing.two,
    borderWidth: 1,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.8,
  },
});
