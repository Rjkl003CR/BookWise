import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View, type ListRenderItem } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCard } from '@/components/BookCard';
import { CategoryChip } from '@/components/CategoryChip';
import { EmptyState } from '@/components/EmptyState';
import { HeaderActions } from '@/components/HeaderActions';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { SectionHeader } from '@/components/SectionHeader';
import { ThemedText } from '@/components/themed-text';
import { hydrateLibrary, type LibraryEntry, type ReadingStatus } from '@/features/library/library-slice';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { BottomTabInset } from '@/constants/theme';

type LibraryFilter = 'All' | ReadingStatus;

const filters: { value: LibraryFilter; label: string }[] = [
  { value: 'All', label: 'All books' },
  { value: 'wantToRead', label: 'Want to read' },
  { value: 'currentlyReading', label: 'Reading' },
  { value: 'completed', label: 'Completed' },
];

export default function LibraryTabScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const books = useAppSelector((state) => state.library.books);
  const status = useAppSelector((state) => state.library.status);
  const error = useAppSelector((state) => state.library.error);
  const [filter, setFilter] = useState<LibraryFilter>('All');
  const filteredBooks = useMemo(
    () => (filter === 'All' ? books : books.filter((book) => book.status === filter)),
    [books, filter],
  );
  const renderItem: ListRenderItem<LibraryEntry> = useCallback(
    ({ item }) => <BookCard book={item} grid />,
    [],
  );

  const listHeader = (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View style={styles.headerCopy}>
          <ThemedText type="eyebrow" style={{ color: theme.primary }}>
            YOUR PERSONAL BOOKSHELF
          </ThemedText>
          <SectionHeader
            title="My Library"
            subtitle={`${books.length} ${books.length === 1 ? 'book' : 'books'} saved`}
          />
        </View>
        <HeaderActions />
      </View>
      {books.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}>
          {filters.map((item) => (
            <CategoryChip
              key={item.value}
              label={item.label}
              selected={filter === item.value}
              onPress={() => setFilter(item.value)}
            />
          ))}
        </ScrollView>
      ) : null}
      {error ? (
        <ThemedText type="small" style={{ color: theme.error }}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          status === 'loading' ? (
            <LoadingIndicator label="Loading your library..." />
          ) : status === 'error' ? (
            <EmptyState
              title="Your library couldn't load"
              message={error ?? 'Please try again.'}
              actionLabel="Retry"
              onActionPress={() => void dispatch(hydrateLibrary())}
            />
          ) : books.length === 0 ? (
            <EmptyState
              title="Your library starts here"
              message="Save books you love and track your reading journey in one place."
              actionLabel="Explore books"
              onActionPress={() => router.push('/(protected)/(tabs)/explore')}
            />
          ) : (
            <EmptyState
              title="No books in this section"
              message="Choose another status or update a book's reading status."
              actionLabel="Show all"
              onActionPress={() => setFilter('All')}
            />
          )
        }
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: BottomTabInset + 24,
    gap: 14,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: 16,
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerCopy: {
    flex: 1,
    gap: 6,
  },
  filters: {
    gap: 8,
    paddingRight: 20,
  },
  row: {
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
});
