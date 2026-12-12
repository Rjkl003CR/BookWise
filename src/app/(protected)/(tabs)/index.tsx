import { Image } from 'expo-image';
import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCard } from '@/components/BookCard';
import { CategoryChip } from '@/components/CategoryChip';
import { EmptyState } from '@/components/EmptyState';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { SearchBar } from '@/components/SearchBar';
import { SectionHeader } from '@/components/SectionHeader';
import { ThemedText } from '@/components/themed-text';
import { BookWiseMark } from '@/components/BookWiseMark';
import { useAppSelector } from '@/store/hooks';
import type { LibraryEntry } from '@/features/library/library-slice';
import { useSearchBooksInfiniteQuery } from '@/features/open-library/open-library-api';
import { useTheme } from '@/hooks/use-theme';
import { flattenUniqueBooks } from '@/utils/open-library';
import { BottomTabInset } from '@/constants/theme';

const categories = ['All', 'Fiction', 'Fantasy', 'Mystery', 'Romance', 'History', 'Science'];

export default function HomeTabScreen() {
  const theme = useTheme();
  const user = useAppSelector((state) => state.auth.user);
  const savedBooks = useAppSelector((state) => state.library.books);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [featureCoverFailed, setFeatureCoverFailed] = useState(false);
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  const recentBooks = useMemo(
    () =>
      [...savedBooks]
        .sort((left, right) => right.addedAt.localeCompare(left.addedAt))
        .slice(0, 10),
    [savedBooks],
  );
  const subject = category === 'All' ? 'fiction' : category.toLowerCase();
  const popularQuery = useSearchBooksInfiniteQuery({
    query: '',
    subject,
    sort: 'rating desc',
  });
  const recommendedQuery = useSearchBooksInfiniteQuery({
    query: '',
    subject: 'classics',
  });
  const popularBooks = useMemo(
    () => flattenUniqueBooks(popularQuery.currentData?.pages),
    [popularQuery.currentData?.pages],
  );
  const recommendedBooks = useMemo(
    () => flattenUniqueBooks(recommendedQuery.currentData?.pages),
    [recommendedQuery.currentData?.pages],
  );
  const featuredBook = popularBooks[0];
  const explore = () => {
    const query = search.trim();
    router.push(
      query
        ? { pathname: '/(protected)/(tabs)/explore', params: { q: query } }
        : '/(protected)/(tabs)/explore',
    );
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <BookWiseMark size={36} />
            <ThemedText type="smallBold" style={styles.brandName}>
              BookWise
            </ThemedText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push('/(protected)/(tabs)/profile')}
            style={[styles.avatar, { backgroundColor: theme.backgroundSelected }]}>
            {user?.image ? (
              <Image
                source={{ uri: user.image }}
                contentFit="cover"
                style={styles.avatarImage}
                accessibilityLabel="Profile photo"
              />
            ) : (
              <ThemedText type="smallBold" style={{ color: theme.primary }}>
                {(fullName || user?.username || 'B').slice(0, 1).toUpperCase()}
              </ThemedText>
            )}
          </Pressable>
        </View>

        <View style={styles.welcome}>
          <ThemedText type="title">
            {fullName ? `Good to see you,\n${fullName.split(' ')[0]}.` : 'Find your next\nfavorite read.'}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            A new story is never far away.
          </ThemedText>
        </View>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          onSubmit={explore}
          onClear={() => setSearch('')}
        />

        <View style={[styles.feature, { backgroundColor: theme.primary }]}>
          <View style={styles.featureCopy}>
            <ThemedText type="eyebrow" style={styles.featureEyebrow}>
              A GOOD PLACE TO START
            </ThemedText>
            <ThemedText type="subtitle" style={styles.featureTitle}>
              {featuredBook ? featuredBook.title : 'Stories worth staying up for.'}
            </ThemedText>
            <Pressable
              onPress={explore}
              style={[styles.featureButton, { backgroundColor: theme.accent }]}>
              <ThemedText type="smallBold" style={styles.featureButtonText}>
                Explore books
              </ThemedText>
              <Feather name="arrow-right" color="#263238" size={16} />
            </Pressable>
          </View>
          {featuredBook?.coverId && !featureCoverFailed ? (
            <Image
              source={{
                uri: `https://covers.openlibrary.org/b/id/${featuredBook.coverId}-M.jpg`,
              }}
              contentFit="cover"
              style={styles.featureCover}
              accessibilityLabel={`${featuredBook.title} book cover`}
              onError={() => setFeatureCoverFailed(true)}
            />
          ) : (
            <View style={[styles.featureCover, styles.featureCoverFallback]}>
              <Feather name="book-open" color="#FFFFFF" size={30} />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Browse by category"
            subtitle="Choose a subject to shape your picks."
            actionLabel="Explore"
            onActionPress={() => router.push('/(protected)/(tabs)/explore')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}>
            {categories.map((item) => (
              <CategoryChip
                key={item}
                label={item}
                selected={category === item}
                onPress={() => setCategory(item)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Popular books"
            subtitle="Reader favorites from Open Library"
            actionLabel="See all"
            onActionPress={() => router.push('/(protected)/(tabs)/explore')}
          />
          {popularQuery.isLoading ? (
            <LoadingIndicator label="Finding popular books..." />
          ) : popularQuery.isError ? (
            <EmptyState
              title="Popular books are unavailable"
              message="Check your connection and try again."
              actionLabel="Retry"
              onActionPress={() => void popularQuery.refetch()}
            />
          ) : popularBooks.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.bookList}>
              {popularBooks.slice(1, 11).map((book) => (
                <BookCard key={book.key} book={book} />
              ))}
            </ScrollView>
          ) : (
            <EmptyState title="No popular books found" message="Explore another subject." />
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Recommended reads"
            subtitle="A few thoughtful classics to explore"
            actionLabel="See all"
            onActionPress={() => router.push('/(protected)/(tabs)/explore')}
          />
          {recommendedQuery.isLoading ? (
            <LoadingIndicator label="Finding recommendations..." />
          ) : recommendedQuery.isError ? (
            <EmptyState
              title="Recommendations are unavailable"
              message="Try again when your connection is back."
              actionLabel="Retry"
              onActionPress={() => void recommendedQuery.refetch()}
            />
          ) : recommendedBooks.length ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.bookList}>
              {recommendedBooks.slice(0, 10).map((book) => (
                <BookCard key={book.key} book={book} />
              ))}
            </ScrollView>
          ) : (
            <EmptyState title="No recommendations yet" message="Check back soon." />
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Recently saved"
            subtitle="Your personal bookshelf, all in one place."
            actionLabel="My Library"
            onActionPress={() => router.push('/(protected)/(tabs)/library')}
          />
          {recentBooks.length ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.bookList}>
              {recentBooks.map((book: LibraryEntry) => (
                <BookCard key={book.key} book={book} />
              ))}
            </ScrollView>
          ) : (
            <EmptyState
              title="Your bookshelf is ready"
              message="Save a book you love and it will appear here."
              actionLabel="Explore books"
              onActionPress={explore}
            />
          )}
        </View>

        <View style={styles.note}>
          <Feather name="bookmark" color={theme.accent} size={18} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.noteText}>
            A little reading can open up a whole new world.
          </ThemedText>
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
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: BottomTabInset + 24,
    gap: 22,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandName: {
    fontSize: 18,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  welcome: {
    gap: 8,
    paddingTop: 4,
  },
  feature: {
    minHeight: 190,
    borderRadius: 22,
    overflow: 'hidden',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featureCopy: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 10,
    paddingRight: 8,
  },
  featureEyebrow: {
    color: '#D6E8EB',
    fontSize: 10,
  },
  featureTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    lineHeight: 27,
  },
  featureButton: {
    minHeight: 44,
    borderRadius: 13,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  featureButtonText: {
    color: '#263238',
    fontSize: 13,
  },
  featureCover: {
    width: 92,
    height: 138,
    borderRadius: 10,
    backgroundColor: '#DDE6F4',
  },
  featureCoverFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryList: {
    gap: 8,
    paddingRight: 20,
  },
  section: {
    gap: 16,
  },
  bookList: {
    gap: 12,
    paddingVertical: 2,
    paddingRight: 20,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 4,
  },
  noteText: {
    flex: 1,
  },
});
