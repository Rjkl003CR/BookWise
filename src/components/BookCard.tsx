import { Image } from 'expo-image';
import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FavoriteButton } from '@/components/FavoriteButton';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { getBookDetailsHref } from '@/utils/book-navigation';
import { buildBookCoverUrl } from '@/utils/open-library';
import type { OpenLibraryBook } from '@/types/open-library';

type BookCardProps = {
  book: OpenLibraryBook;
  onPress?: () => void;
  grid?: boolean;
};

export function BookCard({ book, onPress, grid = false }: BookCardProps) {
  const theme = useTheme();
  const [coverFailed, setCoverFailed] = useState(false);
  const coverUrl = buildBookCoverUrl(book.coverId, 'M');
  const openDetails = onPress ?? (() => router.push(getBookDetailsHref(book)));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View details for ${book.title}`}
      onPress={openDetails}
      style={({ pressed }) => [
        styles.card,
        grid ? styles.gridCard : undefined,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
          shadowColor: theme.text,
        },
        pressed ? styles.pressed : undefined,
      ]}>
      <FavoriteButton book={book} />
      <View style={[styles.cover, { backgroundColor: theme.surface }]}>
        {!coverFailed && coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            contentFit="cover"
            transition={180}
            style={StyleSheet.absoluteFill}
            onError={() => setCoverFailed(true)}
            accessibilityLabel={`${book.title} cover`}
          />
        ) : (
          <View style={styles.coverFallback}>
            <Feather name="book-open" size={22} color={theme.primary} />
            <ThemedText type="smallBold" style={styles.fallbackTitle} numberOfLines={4}>
              {book.title}
            </ThemedText>
            <ThemedText type="small" style={styles.fallbackAuthor} numberOfLines={2}>
              {book.authors[0] ?? 'Author unavailable'}
            </ThemedText>
          </View>
        )}
      </View>
      <View style={styles.details}>
        <ThemedText type="smallBold" numberOfLines={2} style={styles.bookTitle}>
          {book.title}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
          {book.authors[0] ?? 'Author unavailable'}
        </ThemedText>
        <View style={styles.rating}>
          <Feather name="calendar" size={13} color={theme.textSecondary} />
          <ThemedText type="small" themeColor="textSecondary">
            {book.firstPublishYear ?? 'Year unavailable'}
          </ThemedText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 154,
    borderRadius: 18,
    borderWidth: 1,
    padding: 9,
    overflow: 'visible',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  gridCard: {
    width: '48%',
  },
  cover: {
    width: '100%',
    height: 196,
    borderRadius: 13,
    overflow: 'hidden',
  },
  coverFallback: {
    flex: 1,
    padding: 13,
    justifyContent: 'flex-end',
    gap: 6,
  },
  fallbackTitle: {
    color: '#263238',
    fontSize: 15,
    lineHeight: 19,
  },
  fallbackAuthor: {
    color: '#52656B',
    fontSize: 12,
  },
  details: {
    paddingTop: 11,
    paddingHorizontal: 2,
    gap: 3,
  },
  bookTitle: {
    minHeight: 38,
    lineHeight: 19,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
});
