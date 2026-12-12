import { Image } from 'expo-image';
import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { SectionHeader } from '@/components/SectionHeader';
import { ThemedText } from '@/components/themed-text';
import { useGetWorkDetailsQuery } from '@/features/open-library/open-library-api';
import {
  removeLibraryBook,
  saveLibraryBook,
  updateLibraryProgress,
  updateLibraryStatus,
  type ReadingStatus,
} from '@/features/library/library-slice';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { buildBookCoverUrl, normalizeWorkKey } from '@/utils/open-library';
import type { OpenLibraryBook } from '@/types/open-library';
import { Radii, Shadows, Spacing } from '@/constants/theme';

const readingStatuses: { value: ReadingStatus; label: string }[] = [
  { value: 'wantToRead', label: 'Want to read' },
  { value: 'currentlyReading', label: 'Reading' },
  { value: 'completed', label: 'Completed' },
];

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

function parseStringArray(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function parseOptionalNumber(value: string): number | null {
  if (!value) {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export default function BookDetailsScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [coverFailed, setCoverFailed] = useState(false);
  const params = useLocalSearchParams<{
    key?: string;
    title?: string;
    authors?: string;
    coverId?: string;
    firstPublishYear?: string;
    editionCount?: string;
    subjects?: string;
    ratingAverage?: string;
  }>();
  const key = normalizeWorkKey(firstParam(params.key));
  const baseBook = useMemo<OpenLibraryBook>(
    () => ({
      key,
      title: firstParam(params.title) || 'Untitled',
      authors: parseStringArray(firstParam(params.authors)),
      coverId: parseOptionalNumber(firstParam(params.coverId)),
      firstPublishYear: parseOptionalNumber(firstParam(params.firstPublishYear)),
      editionCount: parseOptionalNumber(firstParam(params.editionCount)) ?? 0,
      subjects: parseStringArray(firstParam(params.subjects)),
      ratingAverage: parseOptionalNumber(firstParam(params.ratingAverage)),
    }),
    [key, params.authors, params.coverId, params.editionCount, params.firstPublishYear, params.ratingAverage, params.subjects, params.title],
  );
  const workQuery = useGetWorkDetailsQuery(key, { skip: !key });
  const entry = useAppSelector((state) =>
    state.library.books.find((book) => book.key === key),
  );
  const libraryError = useAppSelector((state) => state.library.error);
  const libraryStatus = useAppSelector((state) => state.library.status);
  const isSaving = useAppSelector((state) => state.library.isSaving);
  const canUpdateLibrary = libraryStatus === 'ready' && !isSaving;
  const coverId = workQuery.data?.coverId ?? baseBook.coverId;
  const coverUrl = buildBookCoverUrl(coverId, 'L');
  const description =
    workQuery.data?.description ??
    (workQuery.isError ? null : 'A description is not available for this title yet.');
  const subjects = [...new Set([...baseBook.subjects, ...(workQuery.data?.subjects ?? [])])];

  const changeStatus = (status: ReadingStatus) => {
    if (entry) {
      void dispatch(updateLibraryStatus({ key, status }));
    }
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
          style={[styles.backButton, { backgroundColor: theme.backgroundElement }]}>
          <Feather name="arrow-left" size={18} color={theme.primary} />
          <ThemedText type="smallBold" style={{ color: theme.primary }}>
            Back
          </ThemedText>
        </Pressable>

        <View style={[styles.hero, { backgroundColor: theme.backgroundElement }]}>
          {coverUrl && !coverFailed ? (
            <Image
              source={{ uri: coverUrl }}
              contentFit="cover"
              style={[styles.cover, { backgroundColor: theme.surface }]}
              accessibilityLabel={`${baseBook.title} cover`}
              onError={() => setCoverFailed(true)}
            />
          ) : (
            <View style={[styles.coverFallback, { backgroundColor: theme.surface }]}>
              <ThemedText type="smallBold" style={styles.fallbackTitle}>
                {baseBook.title}
              </ThemedText>
            </View>
          )}
          <View style={styles.summary}>
            <ThemedText type="eyebrow" style={{ color: theme.primary }}>
              BOOK DETAILS
            </ThemedText>
            <ThemedText type="title" style={styles.title}>
              {workQuery.data?.title ?? baseBook.title}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {baseBook.authors.join(', ') || 'Author information unavailable'}
            </ThemedText>
            {baseBook.firstPublishYear ? (
              <ThemedText type="small" themeColor="textSecondary">
                First published {baseBook.firstPublishYear}
              </ThemedText>
            ) : null}
            <ThemedText type="small" themeColor="textSecondary">
              {baseBook.editionCount
                ? `${baseBook.editionCount.toLocaleString()} editions`
                : 'Edition information unavailable'}
            </ThemedText>
            {baseBook.ratingAverage !== null ? (
              <View style={styles.rating}>
                <Feather name="star" size={15} color={theme.accent} />
                <ThemedText type="smallBold">
                  {baseBook.ratingAverage.toFixed(1)}
                  <ThemedText type="caption" themeColor="textSecondary">
                    {' '}
                    Open Library
                  </ThemedText>
                </ThemedText>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.actionGroup}>
          {entry ? (
            <Pressable
              accessibilityRole="button"
              disabled={!canUpdateLibrary}
              onPress={() => void dispatch(removeLibraryBook(key))}
              style={[styles.primaryButton, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Feather name="bookmark" size={18} color={theme.text} />
              <ThemedText type="smallBold" style={{ color: theme.text }}>
                {libraryStatus === 'loading'
                  ? 'Loading library...'
                  : libraryStatus === 'error'
                    ? 'Library unavailable'
                    : isSaving
                      ? 'Saving...'
                      : 'Remove from My Library'}
              </ThemedText>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              disabled={!canUpdateLibrary || !key}
              onPress={() => void dispatch(saveLibraryBook(baseBook))}
              style={[styles.primaryButton, { backgroundColor: theme.primary }]}>
              <Feather name="bookmark" size={18} color="#FFFFFF" />
              <ThemedText type="smallBold" style={styles.primaryButtonText}>
                {libraryStatus === 'loading'
                  ? 'Loading library...'
                  : libraryStatus === 'error'
                    ? 'Library unavailable'
                    : isSaving
                      ? 'Saving...'
                      : 'Add to My Library'}
              </ThemedText>
            </Pressable>
          )}
        </View>

        {entry ? (
          <View style={styles.statusSection}>
            <SectionHeader title="Reading status" subtitle="Keep your reading progress up to date." />
            <View style={styles.statusOptions}>
              {readingStatuses.map((status) => (
                <Pressable
                  key={status.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: entry.status === status.value }}
                  disabled={!canUpdateLibrary}
                  onPress={() => changeStatus(status.value)}
                  style={[
                    styles.statusChip,
                    {
                      backgroundColor:
                        entry.status === status.value ? theme.primary : theme.surface,
                      borderColor:
                        entry.status === status.value ? theme.primary : theme.border,
                    },
                  ]}>
                  {entry.status === status.value ? (
                    <Feather name="check" size={15} color="#FFFFFF" />
                  ) : null}
                  <ThemedText
                    type="smallBold"
                    style={{ color: entry.status === status.value ? '#FFFFFF' : theme.text }}>
                    {status.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
            <View style={styles.progressContainer}>
              <View style={styles.progressHeading}>
                <ThemedText type="smallBold">Reading progress</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {entry.progress}%
                </ThemedText>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: theme.surface }]}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${entry.progress}%`, backgroundColor: theme.primary },
                  ]}
                />
              </View>
              <View style={styles.progressButtons}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Decrease progress by 10 percent"
                  disabled={!canUpdateLibrary}
                  onPress={() =>
                    void dispatch(
                      updateLibraryProgress({ key, progress: entry.progress - 10 }),
                    )
                  }>
                  <ThemedText type="linkPrimary">− 10%</ThemedText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Increase progress by 10 percent"
                  disabled={!canUpdateLibrary}
                  onPress={() =>
                    void dispatch(
                      updateLibraryProgress({ key, progress: entry.progress + 10 }),
                    )
                  }>
                  <ThemedText type="linkPrimary">+ 10%</ThemedText>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        <View
          style={[
            styles.detailsSection,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <SectionHeader title="About this book" />
          {workQuery.isLoading ? (
            <LoadingIndicator label="Loading book details..." />
          ) : workQuery.isError ? (
            <EmptyState
              title="Description unavailable"
              message="Open Library could not load additional details."
              actionLabel="Retry"
              onActionPress={() => void workQuery.refetch()}
            />
          ) : (
            <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
              {description}
            </ThemedText>
          )}
          {subjects.length ? (
            <View style={styles.subjectList}>
              {subjects.map((subject) => (
                <View
                  key={subject}
                  style={[
                    styles.subjectChip,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}>
                  <ThemedText type="small" themeColor="textSecondary">
                    {subject}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}
          {workQuery.data?.firstPublishDate ? (
            <ThemedText type="small" themeColor="textSecondary">
              Publication date: {workQuery.data.firstPublishDate}
            </ThemedText>
          ) : null}
        </View>

        {libraryError ? (
          <ThemedText type="small" style={{ color: theme.error }}>
            {libraryError}
          </ThemedText>
        ) : null}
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
    gap: Spacing.three,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  backButton: {
    minHeight: 44,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderRadius: Radii.control,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radii.panel,
    ...Shadows.card,
  },
  cover: {
    width: 128,
    height: 192,
    borderRadius: Radii.control,
  },
  coverFallback: {
    width: 128,
    height: 192,
    borderRadius: Radii.control,
    padding: 14,
    justifyContent: 'flex-end',
  },
  fallbackTitle: {
    color: '#263238',
  },
  summary: {
    flex: 1,
    gap: Spacing.two,
  },
  title: {
    fontSize: 25,
    lineHeight: 31,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionGroup: {
    gap: 10,
  },
  primaryButton: {
    minHeight: 52,
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    paddingHorizontal: 18,
    borderWidth: 1,
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  statusSection: {
    gap: Spacing.three,
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusChip: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    gap: 5,
  },
  progressContainer: {
    gap: 12,
  },
  progressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  progressButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailsSection: {
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radii.panel,
    borderWidth: 1,
  },
  description: {
    lineHeight: 23,
  },
  subjectList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subjectChip: {
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
  },
});
