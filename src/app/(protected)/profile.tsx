import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCard } from '@/components/BookCard';
import { EmptyState } from '@/components/EmptyState';
import { ScreenTopBar } from '@/components/HeaderActions';
import { SectionHeader } from '@/components/SectionHeader';
import { ThemedText } from '@/components/themed-text';
import { signOut } from '@/features/auth/auth-slice';
import type { LibraryEntry } from '@/features/library/library-slice';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Radii, Shadows, Spacing } from '@/constants/theme';

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unable to sign out. Please try again.';
}

export default function ProfileTabScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const books = useAppSelector((state) => state.library.books);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  const displayName = fullName || user?.username || 'BookWise reader';
  const initials = displayName.slice(0, 1).toUpperCase();
  const currentlyReading = books.filter((book) => book.status === 'currentlyReading');
  const completedBooks = books.filter((book) => book.status === 'completed');
  const recentBooks = [...books]
    .sort((left, right) => right.addedAt.localeCompare(left.addedAt))
    .slice(0, 8);
  const averageProgress = currentlyReading.length
    ? Math.round(
        currentlyReading.reduce((total, book) => total + book.progress, 0) /
          currentlyReading.length,
      )
    : null;

  const logout = async () => {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await dispatch(signOut()).unwrap();
      router.replace('/login');
    } catch (error) {
      setLogoutError(errorMessage(error));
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
        <ScreenTopBar />

        <View style={styles.heading}>
          <ThemedText type="eyebrow" style={{ color: theme.primary }}>
            YOUR READING SPACE
          </ThemedText>
          <SectionHeader title="Profile" subtitle="Your account and reading journey." />
        </View>

        <View
          style={[
            styles.profileCard,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <View style={[styles.avatar, { backgroundColor: theme.backgroundSelected }]}>
            {user?.image ? (
              <Image
                source={{ uri: user.image }}
                contentFit="cover"
                style={styles.avatarImage}
                accessibilityLabel="Profile photo"
              />
            ) : (
              <ThemedText type="title" style={{ color: theme.primary }}>
                {initials}
              </ThemedText>
            )}
          </View>
          <ThemedText type="subtitle" style={styles.cardTitle}>
            {displayName}
          </ThemedText>
          {user?.username ? (
            <ThemedText type="small" themeColor="textSecondary">
              @{user.username}
            </ThemedText>
          ) : null}
          <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
            {user?.email || 'No email address is available for this account.'}
          </ThemedText>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Your reading stats" subtitle="Based on books in your library." />
          <View style={styles.statsRow}>
            <StatCard label="Saved" value={books.length} />
            <StatCard label="Reading" value={currentlyReading.length} />
            <StatCard label="Completed" value={completedBooks.length} />
          </View>
          <View
            style={[
              styles.progressCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View style={styles.progressHeading}>
              <ThemedText type="smallBold">Currently reading progress</ThemedText>
              <ThemedText type="smallBold" style={{ color: theme.primary }}>
                {averageProgress === null ? '—' : `${averageProgress}%`}
              </ThemedText>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: theme.backgroundElement }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${averageProgress ?? 0}%`,
                    backgroundColor: theme.primary,
                  },
                ]}
              />
            </View>
            {!currentlyReading.length ? (
              <ThemedText type="caption" themeColor="textSecondary">
                Mark a book as currently reading to track your progress here.
              </ThemedText>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Reading activity"
            subtitle="A snapshot of what you have been reading."
          />
          {currentlyReading.length ? (
            <BookShelf title="Currently reading" books={currentlyReading.slice(0, 8)} />
          ) : null}
          {completedBooks.length ? (
            <BookShelf title="Completed" books={completedBooks.slice(0, 8)} />
          ) : null}
          {recentBooks.length ? (
            <BookShelf title="Recently saved" books={recentBooks} />
          ) : (
            <EmptyState
              title="Your reading activity starts here"
              message="Explore books and save the ones you want to read."
              actionLabel="Explore books"
              onActionPress={() => router.push('/(protected)/(tabs)/explore')}
            />
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader title="Account" />
          <MenuRow
            icon="book"
            label="My Library"
            detail="View your saved books and reading status"
            onPress={() => router.push('/(protected)/(tabs)/library')}
          />
          <MenuRow
            icon="settings"
            label="Settings"
            detail="Appearance and app preferences"
            onPress={() => router.push('/(protected)/settings')}
          />
          <Pressable
            accessibilityRole="button"
            disabled={isLoggingOut}
            onPress={confirmLogout}
            style={[styles.logoutButton, { backgroundColor: theme.primary }]}>
            <Feather name="log-out" size={18} color="#FFFFFF" />
            <ThemedText type="smallBold" style={styles.logoutText}>
              {isLoggingOut ? 'Signing out...' : 'Sign out'}
            </ThemedText>
          </Pressable>
          {logoutError ? (
            <ThemedText type="small" style={{ color: theme.error }}>
              {logoutError}
            </ThemedText>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  const theme = useTheme();

  return (
    <View style={[styles.statCard, { backgroundColor: theme.surface }]}>
      <ThemedText type="subtitle" style={{ color: theme.primary }}>
        {value}
      </ThemedText>
      <ThemedText type="caption" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

function BookShelf({ title, books }: { title: string; books: LibraryEntry[] }) {
  return (
    <View style={styles.shelf}>
      <ThemedText type="smallBold">{title}</ThemedText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bookList}>
        {books.map((book) => (
          <BookCard key={book.key} book={book} />
        ))}
      </ScrollView>
    </View>
  );
}

function MenuRow({
  icon,
  label,
  detail,
  onPress,
}: {
  icon: 'book' | 'settings';
  label: string;
  detail: string;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuRow,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.menuIcon, { backgroundColor: theme.backgroundSelected }]}>
        <Feather name={icon} size={19} color={theme.primary} />
      </View>
      <View style={styles.menuCopy}>
        <ThemedText type="smallBold">{label}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {detail}
        </ThemedText>
      </View>
      <Feather name="chevron-right" size={18} color={theme.textSecondary} />
    </Pressable>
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
  heading: {
    gap: Spacing.two,
  },
  profileCard: {
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
    borderRadius: Radii.panel,
    borderWidth: 1,
    ...Shadows.card,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: Spacing.two,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cardTitle: {
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 21,
    marginTop: 4,
  },
  section: {
    gap: Spacing.three,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  statCard: {
    flex: 1,
    minHeight: 92,
    borderRadius: Radii.control,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  progressCard: {
    borderRadius: Radii.control,
    padding: Spacing.three,
    borderWidth: 1,
    gap: Spacing.two,
  },
  progressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  shelf: {
    gap: Spacing.two,
  },
  bookList: {
    gap: Spacing.two,
    paddingVertical: 2,
    paddingRight: Spacing.three,
  },
  menuRow: {
    minHeight: 72,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radii.control,
  },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCopy: {
    flex: 1,
    gap: 2,
  },
  logoutButton: {
    minHeight: 50,
    borderRadius: Radii.control,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  logoutText: {
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.8,
  },
});
