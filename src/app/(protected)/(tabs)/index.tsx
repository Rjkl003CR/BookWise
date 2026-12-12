import { Image } from 'expo-image';
import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArtworkBackdrop } from '@/components/ArtworkBackdrop';
import { BookCard } from '@/components/BookCard';
import { CategoryChip } from '@/components/CategoryChip';
import { EmptyState } from '@/components/EmptyState';
import { HeaderActions } from '@/components/HeaderActions';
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
import { BottomTabInset, getGlassSurfaces, Radii, Shadows, Spacing } from '@/constants/theme';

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
  const { glassSurface, cardSurfaceStyle } = getGlassSurfaces(theme);
  const featureSurfaceStyle = {
    backgroundColor: glassSurface.feature,
    borderColor: glassSurface.featureBorder,
    shadowColor: theme.text,
  };
  const explore = () => {
    const query = search.trim();
    router.push(
      query
        ? { pathname: '/(protected)/(tabs)/explore', params: { q: query } }
        : '/(protected)/(tabs)/explore',
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ArtworkBackdrop />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}>
          <View style={[styles.glassCard, styles.heroCard, cardSurfaceStyle]}>
            <View style={styles.header}>
              <View style={styles.brand}>
                <BookWiseMark size={36} />
                <ThemedText type="smallBold" style={styles.brandName}>
                  BookWise
                </ThemedText>
              </View>
              <HeaderActions />
            </View>

            <View style={styles.welcome}>
              <ThemedText type="title">
                {fullName ? `Good to see you,\n${fullName.split(' ')[0]}.` : 'Find your next\nfavorite read.'}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                A new story is never far away.
              </ThemedText>
            </View>
          </View>

          <SearchBar
            value={search}
            onChangeText={setSearch}
            onSubmit={explore}
            onClear={() => setSearch('')}
            surfaceStyle={cardSurfaceStyle}
          />

          <View style={[styles.feature, featureSurfaceStyle]}>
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

        <View style={[styles.section, styles.glassCard, cardSurfaceStyle]}>
          <SectionHeader
            title="Browse by category"
            subtitle="Choose a subject to shape your picks."
            actionLabel="Explore"
            onActionPress={() => router.push('/(protected)/(tabs)/explore')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.sectionScroller}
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

        <View style={[styles.section, styles.glassCard, cardSurfaceStyle]}>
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
              style={styles.sectionScroller}
              contentContainerStyle={styles.bookList}>
              {popularBooks.slice(1, 11).map((book) => (
                <BookCard key={book.key} book={book} />
              ))}
            </ScrollView>
          ) : (
            <EmptyState title="No popular books found" message="Explore another subject." />
          )}
        </View>

        <View style={[styles.section, styles.glassCard, cardSurfaceStyle]}>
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
              style={styles.sectionScroller}
              contentContainerStyle={styles.bookList}>
              {recommendedBooks.slice(0, 10).map((book) => (
                <BookCard key={book.key} book={book} />
              ))}
            </ScrollView>
          ) : (
            <EmptyState title="No recommendations yet" message="Check back soon." />
          )}
        </View>

        <View style={[styles.section, styles.glassCard, cardSurfaceStyle]}>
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
              style={styles.sectionScroller}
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

        <View style={[styles.note, styles.glassCard, cardSurfaceStyle]}>
          <Feather name="bookmark" color={theme.accent} size={18} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.noteText}>
            A little reading can open up a whole new world.
          </ThemedText>
        </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  heroCard: {
    gap: 14,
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
  welcome: {
    gap: 6,
  },
  feature: {
    minHeight: 190,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadows.card,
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
    paddingHorizontal: Spacing.three,
  },
  section: {
    gap: 16,
  },
  glassCard: {
    borderRadius: Radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    overflow: 'hidden',
    ...Shadows.card,
  },
  sectionScroller: {
    marginHorizontal: -Spacing.three,
  },
  bookList: {
    gap: 12,
    paddingVertical: 4,
    paddingHorizontal: Spacing.three,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  noteText: {
    flex: 1,
  },
});
