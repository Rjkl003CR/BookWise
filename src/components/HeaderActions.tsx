import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { setThemePreference } from '@/features/settings/settings-slice';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

/** Displays the circular theme toggle and profile shortcut in the top-right header. */
export function HeaderActions() {
  const theme = useTheme();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const settingsStatus = useAppSelector((state) => state.settings.status);
  const isSavingSettings = useAppSelector((state) => state.settings.isSaving);

  const isDark = theme.background === Colors.dark.background;
  const isProfileScreen = pathname === '/profile';
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  const initial = (fullName || user?.username || 'B').slice(0, 1).toUpperCase();

  const buttonStyle = {
    backgroundColor: theme.backgroundSelected,
    borderColor: theme.border,
  };

  const toggleTheme = () => {
    void dispatch(setThemePreference(isDark ? 'light' : 'dark'));
  };

  const openProfile = () => {
    if (!isProfileScreen) {
      router.push('/profile');
    }
  };

  return (
    <View style={styles.actions}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        disabled={settingsStatus === 'loading' || isSavingSettings}
        onPress={toggleTheme}
        style={({ pressed }) => [
          styles.iconCircle,
          buttonStyle,
          pressed && styles.pressed,
        ]}>
        <Feather
          name={isDark ? 'sun' : 'moon'}
          size={20}
          color={isDark ? theme.accent : theme.primary}
        />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        onPress={openProfile}
        style={({ pressed }) => [
          styles.iconCircle,
          buttonStyle,
          isProfileScreen && { borderColor: theme.primary, borderWidth: 1.5 },
          pressed && !isProfileScreen && styles.pressed,
        ]}>
        {user?.image ? (
          <Image
            source={{ uri: user.image }}
            contentFit="cover"
            style={styles.avatarImage}
            accessibilityLabel="Profile photo"
          />
        ) : (
          <ThemedText
            type="smallBold"
            style={{ color: isDark ? theme.text : theme.primary }}>
            {initial}
          </ThemedText>
        )}
      </Pressable>
    </View>
  );
}

type ScreenTopBarProps = {
  backSurface?: boolean;
};

/** Displays a top row with a back action on the left and shared HeaderActions on the right. */
export function ScreenTopBar({ backSurface = false }: ScreenTopBarProps) {
  const theme = useTheme();

  return (
    <View style={styles.topBar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={() => router.back()}
        hitSlop={8}
        style={({ pressed }) => [
          styles.backButton,
          backSurface && [styles.backPill, { backgroundColor: theme.backgroundElement }],
          pressed && styles.pressed,
        ]}>
        <Feather name="arrow-left" size={18} color={theme.primary} />
        <ThemedText type="smallBold" style={{ color: theme.primary }}>
          Back
        </ThemedText>
      </Pressable>
      <HeaderActions />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  backButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  backPill: {
    paddingHorizontal: Spacing.two,
    borderRadius: Radii.control,
  },
  pressed: {
    opacity: 0.78,
  },
});
