import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export type ThemePreference = 'system' | 'light' | 'dark';

type SettingsState = {
  themePreference: ThemePreference;
  status: 'loading' | 'ready' | 'error';
  isSaving: boolean;
  error: string | null;
};

const STORAGE_KEY = 'bookwise.settings.v1';
const initialState: SettingsState = {
  themePreference: 'system',
  status: 'loading',
  isSaving: false,
  error: null,
};

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unable to save your settings. Please try again.';
}

export const hydrateSettings = createAsyncThunk<
  ThemePreference,
  void,
  { rejectValue: string }
>('settings/hydrate', async (_, { rejectWithValue }) => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      return 'system';
    }
    const value: unknown = JSON.parse(stored);
    if (!isThemePreference(value)) {
      throw new Error('The saved theme preference is invalid.');
    }
    return value;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const setThemePreference = createAsyncThunk<
  ThemePreference,
  ThemePreference,
  { rejectValue: string }
>('settings/setThemePreference', async (preference, { rejectWithValue }) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(preference));
    return preference;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateSettings.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(hydrateSettings.fulfilled, (state, { payload }) => {
        state.themePreference = payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(hydrateSettings.rejected, (state, { payload }) => {
        state.status = 'error';
        state.error = payload ?? 'Unable to load saved settings.';
      })
      .addCase(setThemePreference.pending, (state, { meta }) => {
        state.themePreference = meta.arg;
        state.status = 'ready';
        state.isSaving = true;
        state.error = null;
      })
      .addCase(setThemePreference.fulfilled, (state, { payload }) => {
        state.themePreference = payload;
        state.status = 'ready';
        state.isSaving = false;
        state.error = null;
      })
      .addCase(setThemePreference.rejected, (state, { payload }) => {
        state.isSaving = false;
        state.error = payload ?? 'Unable to save your theme preference.';
      });
  },
});

export default settingsSlice.reducer;
