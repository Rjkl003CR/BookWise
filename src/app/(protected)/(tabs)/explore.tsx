import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCard } from '@/components/BookCard';
import { CategoryChip } from '@/components/CategoryChip';
import { EmptyState } from '@/components/EmptyState';
import { HeaderActions } from '@/components/HeaderActions';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { SearchBar } from '@/components/SearchBar';
import { SectionHeader } from '@/components/SectionHeader';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { useSearchBooksInfiniteQuery } from '@/features/open-library/open-library-api';
import { flattenUniqueBooks } from '@/utils/open-library';
import type { OpenLibraryBook } from '@/types/open-library';
import { BottomTabInset } from '@/constants/theme';

const categories = ['All', 'Fiction', 'Fantasy', 'Mystery', 'Romance', 'History', 'Science'];

export default function ExploreTabScreen() {
  const { q } = useLocalSearchParams<{ q?: string | string[] }>();
  const initialQuery = Array.isArray(q) ? q[0] ?? '' : q ?? '';
  return <ExploreResults key={initialQuery} initialQuery={initialQuery} />;
}

function ExploreResults({ initialQuery }: { initialQuery: string }) {
  const theme = useTheme();
  const [search, setSearch] = useState(initialQuery);
  const [submittedSearch, setSubmittedSearch] = useState(initialQuery);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setSubmittedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const subject = category === 'All' ? 'fiction' : category.toLowerCase();
  const {
    currentData,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useSearchBooksInfiniteQuery({ query: submittedSearch, subject });
  const books = useMemo(() => flattenUniqueBooks(currentData?.pages), [currentData?.pages]);
  const nextPageInFlight = useRef<string | null>(null);
  const requestKey = `${subject}\u0000${submittedSearch}`;

  const renderItem: ListRenderItem<OpenLibraryBook> = useCallback(
    ({ item }) => <BookCard book={item} grid />,
    [],
  );
  const keyExtractor = useCallback((book: OpenLibraryBook) => book.key, []);
  const loadNextPage = useCallback(async () => {
    if (
      !hasNextPage ||
      isFetching ||
      isFetchingNextPage ||
      nextPageInFlight.current === requestKey
    ) {
      return;
    }

    nextPageInFlight.current = requestKey;
    try {
      await fetchNextPage();
    } finally {
      if (nextPageInFlight.current === requestKey) {
        nextPageInFlight.current = null;
      }
    }
  }, [fetchNextPage, hasNextPage, isFetching, isFetchingNextPage, requestKey]);

  const listHeader = (
    <View style={styles.listHeader}>
      <View style={[styles.heading, { backgroundColor: theme.surface }]}>
        <View style={styles.headingTop}>
          <View style={styles.headingCopy}>
            <ThemedText type="eyebrow" style={{ color: theme.primary }}>
              OPEN LIBRARY
            </ThemedText>
            <ThemedText type="title">Explore</ThemedText>
          </View>
          <HeaderActions />
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Find your next read by title, author, or subject.
        </ThemedText>
      </View>
      <SearchBar
        value={search}
        onChangeText={setSearch}
        onSubmit={() => setSubmittedSearch(search.trim())}
        onClear={() => {
          setSearch('');
          setSubmittedSearch('');
        }}
      />
      <FlatList
        horizontal
        data={categories}
        keyExtractor={(item) => item}
        renderItem={({ item }) => (
          <CategoryChip
            label={item}
            selected={category === item}
            onPress={() => setCategory(item)}
          />
        )}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      />
      <SectionHeader
        title={submittedSearch || category !== 'All' ? 'Matching books' : 'Browse books'}
        subtitle={
          currentData?.pages[0]
            ? `${books.length} of ${currentData.pages[0].total.toLocaleString()} books`
            : 'Results from Open Library'
        }
      />
    </View>
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <FlatList
        data={books}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          isLoading ? (
            <LoadingIndicator label="Searching Open Library..." />
          ) : isError ? (
            <EmptyState
              title="Couldn't load books"
              message="Check your connection and try the search again."
              actionLabel="Retry"
              onActionPress={() => void refetch()}
            />
          ) : (
            <EmptyState
              title="No books found"
              message="Try a different title, author, or subject."
              actionLabel={search ? 'Clear search' : undefined}
              onActionPress={search ? () => {
                setSearch('');
                setSubmittedSearch('');
              } : undefined}
            />
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <LoadingIndicator label="Loading more books..." />
          ) : isFetchNextPageError ? (
            <EmptyState
              title="More books couldn't load"
              message="Your current results are still available. Try loading the next page again."
              actionLabel="Retry"
              onActionPress={loadNextPage}
            />
          ) : hasNextPage ? (
            <View style={styles.footerSpace} />
          ) : books.length ? (
            <ThemedText type="small" themeColor="textSecondary" style={styles.endMessage}>
              You’re all caught up.
            </ThemedText>
          ) : undefined
        }
        onEndReached={loadNextPage}
        onEndReachedThreshold={0.45}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isFetchingNextPage}
            onRefresh={() => void refetch()}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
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
    paddingTop: 20,
    paddingBottom: BottomTabInset + 20,
    gap: 14,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  listHeader: {
    gap: 20,
    paddingBottom: 8,
  },
  heading: {
    gap: 8,
    padding: 18,
    borderRadius: 20,
  },
  headingTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headingCopy: {
    flex: 1,
    gap: 4,
  },
  categories: {
    gap: 8,
    paddingRight: 20,
  },
  row: {
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  footerSpace: {
    height: 24,
  },
  endMessage: {
    textAlign: 'center',
    paddingVertical: 22,
  },
});
