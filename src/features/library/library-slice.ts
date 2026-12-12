import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { z } from 'zod';

import type { OpenLibraryBook } from '@/types/open-library';

export type ReadingStatus = 'wantToRead' | 'currentlyReading' | 'completed';

export type LibraryEntry = OpenLibraryBook & {
  status: ReadingStatus;
  progress: number;
  addedAt: string;
};

type LibraryState = {
  books: LibraryEntry[];
  status: 'loading' | 'ready' | 'error';
  isSaving: boolean;
  error: string | null;
};

const STORAGE_KEY = 'bookwise.library.v1';
const readingStatusSchema = z.enum(['wantToRead', 'currentlyReading', 'completed']);
const libraryEntrySchema = z.object({
  key: z.string().min(1),
  title: z.string(),
  authors: z.array(z.string()),
  coverId: z.number().nullable(),
  firstPublishYear: z.number().nullable(),
  editionCount: z.number(),
  subjects: z.array(z.string()),
  ratingAverage: z.number().nullable(),
  status: readingStatusSchema,
  progress: z.number().min(0).max(100),
  addedAt: z.string(),
});
const librarySchema = z.array(libraryEntrySchema);

const initialState: LibraryState = {
  books: [],
  status: 'loading',
  isSaving: false,
  error: null,
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unable to save your library. Please try again.';
}

function readStoredEntries(value: string | null): LibraryEntry[] {
  if (value === null) {
    return [];
  }
  const parsed: unknown = JSON.parse(value);
  return librarySchema.parse(parsed);
}

function canUpdate(state: { library: LibraryState }): boolean {
  return state.library.status === 'ready' && !state.library.isSaving;
}

export const hydrateLibrary = createAsyncThunk<
  LibraryEntry[],
  void,
  { rejectValue: string }
>('library/hydrate', async (_, { rejectWithValue }) => {
  try {
    return readStoredEntries(await AsyncStorage.getItem(STORAGE_KEY));
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const saveLibraryBook = createAsyncThunk<
  LibraryEntry[],
  OpenLibraryBook,
  { rejectValue: string; state: { library: LibraryState } }
>(
  'library/saveBook',
  async (book, { getState, rejectWithValue }) => {
    const current = getState().library.books;
    if (current.some((entry) => entry.key === book.key)) {
      return current;
    }

    const entries: LibraryEntry[] = [
      ...current,
      {
        ...book,
        status: 'wantToRead',
        progress: 0,
        addedAt: new Date().toISOString(),
      },
    ];
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return entries;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => canUpdate(getState()) },
);

export const removeLibraryBook = createAsyncThunk<
  LibraryEntry[],
  string,
  { rejectValue: string; state: { library: LibraryState } }
>(
  'library/removeBook',
  async (key, { getState, rejectWithValue }) => {
    const entries = getState().library.books.filter((book) => book.key !== key);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return entries;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => canUpdate(getState()) },
);

export const updateLibraryStatus = createAsyncThunk<
  LibraryEntry[],
  { key: string; status: ReadingStatus },
  { rejectValue: string; state: { library: LibraryState } }
>(
  'library/updateStatus',
  async ({ key, status }, { getState, rejectWithValue }) => {
    const entries = getState().library.books.map((book) =>
      book.key === key
        ? {
            ...book,
            status,
            progress:
              status === 'completed'
                ? 100
                : book.status === 'completed'
                  ? 0
                  : book.progress,
          }
        : book,
    );
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return entries;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => canUpdate(getState()) },
);

export const updateLibraryProgress = createAsyncThunk<
  LibraryEntry[],
  { key: string; progress: number },
  { rejectValue: string; state: { library: LibraryState } }
>(
  'library/updateProgress',
  async ({ key, progress }, { getState, rejectWithValue }) => {
    const normalizedProgress = Math.max(0, Math.min(100, Math.round(progress)));
    const entries = getState().library.books.map((book) => {
      if (book.key !== key) {
        return book;
      }
      const nextStatus: ReadingStatus =
        normalizedProgress === 100
          ? 'completed'
          : book.status === 'completed'
            ? 'currentlyReading'
            : book.status;
      return { ...book, progress: normalizedProgress, status: nextStatus };
    });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return entries;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
  { condition: (_, { getState }) => canUpdate(getState()) },
);

const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateLibrary.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(hydrateLibrary.fulfilled, (state, { payload }) => {
        state.books = payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(hydrateLibrary.rejected, (state, { payload }) => {
        state.status = 'error';
        state.error = payload ?? 'Unable to load your saved library.';
      })
      .addMatcher(
        isAnyOf(
          saveLibraryBook.pending,
          removeLibraryBook.pending,
          updateLibraryStatus.pending,
          updateLibraryProgress.pending,
        ),
        (state) => {
          state.isSaving = true;
          state.error = null;
        },
      )
      .addMatcher(
        isAnyOf(
          saveLibraryBook.fulfilled,
          removeLibraryBook.fulfilled,
          updateLibraryStatus.fulfilled,
          updateLibraryProgress.fulfilled,
        ),
        (state, { payload }) => {
          state.books = payload;
          state.isSaving = false;
          state.error = null;
        },
      )
      .addMatcher(
        isAnyOf(
          saveLibraryBook.rejected,
          removeLibraryBook.rejected,
          updateLibraryStatus.rejected,
          updateLibraryProgress.rejected,
        ),
        (state, action) => {
          if (!action.meta.condition) {
            state.isSaving = false;
            state.error =
              typeof action.payload === 'string'
                ? action.payload
                : 'Unable to save your library. Please try again.';
          }
        },
      );
  },
});

export default librarySlice.reducer;
