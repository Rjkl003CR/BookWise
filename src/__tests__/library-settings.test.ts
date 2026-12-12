import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';

import libraryReducer, {
  hydrateLibrary,
  removeLibraryBook,
  saveLibraryBook,
} from '@/features/library/library-slice';
import settingsReducer, {
  hydrateSettings,
  setThemePreference,
} from '@/features/settings/settings-slice';
import onboardingReducer, {
  completeOnboarding,
  hydrateOnboarding,
} from '@/features/onboarding/onboarding-slice';
import type { OpenLibraryBook } from '@/types/open-library';

const book: OpenLibraryBook = {
  key: 'OL99W',
  title: 'The Left Hand of Darkness',
  authors: ['Ursula K. Le Guin'],
  coverId: null,
  firstPublishYear: 1969,
  editionCount: 1,
  subjects: ['Science fiction'],
  ratingAverage: null,
};

describe('persistent library', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('saves and removes books from AsyncStorage', async () => {
    const store = configureStore({ reducer: { library: libraryReducer } });
    await store.dispatch(hydrateLibrary()).unwrap();

    await store.dispatch(saveLibraryBook(book)).unwrap();
    expect(store.getState().library.books).toHaveLength(1);
    expect(store.getState().library.books[0].status).toBe('wantToRead');
    expect(AsyncStorage.setItem).toHaveBeenCalled();

    await store.dispatch(removeLibraryBook(book.key)).unwrap();
    expect(store.getState().library.books).toHaveLength(0);
  });
});

describe('theme preference persistence', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('persists and updates the selected appearance mode', async () => {
    const store = configureStore({ reducer: { settings: settingsReducer } });

    const request = store.dispatch(setThemePreference('dark'));

    expect(store.getState().settings.themePreference).toBe('dark');

    await request.unwrap();

    expect(store.getState().settings.themePreference).toBe('dark');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'bookwise.settings.v1',
      JSON.stringify('dark'),
    );

    const freshStore = configureStore({ reducer: { settings: settingsReducer } });
    await freshStore.dispatch(hydrateSettings()).unwrap();
    expect(freshStore.getState().settings.themePreference).toBe('dark');
  });
});

describe('onboarding persistence', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('remembers when onboarding has been completed', async () => {
    const store = configureStore({ reducer: { onboarding: onboardingReducer } });

    await store.dispatch(hydrateOnboarding()).unwrap();
    await store.dispatch(completeOnboarding()).unwrap();

    expect(store.getState().onboarding.completed).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'bookwise.onboarding-completed.v1',
      'true',
    );
  });
});
