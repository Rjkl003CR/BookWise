import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export type OnboardingNextRoute = '/login' | '/register';

type OnboardingState = {
  completed: boolean;
  nextRoute: OnboardingNextRoute;
  status: 'loading' | 'ready' | 'error';
  error: string | null;
};

const STORAGE_KEY = 'bookwise.onboarding-completed.v1';
const initialState: OnboardingState = {
  completed: false,
  nextRoute: '/login',
  status: 'loading',
  error: null,
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unable to save onboarding progress. Please try again.';
}

export const hydrateOnboarding = createAsyncThunk<
  boolean,
  void,
  { rejectValue: string }
>('onboarding/hydrate', async (_, { rejectWithValue }) => {
  try {
    return (await AsyncStorage.getItem(STORAGE_KEY)) === 'true';
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const completeOnboarding = createAsyncThunk<
  OnboardingNextRoute,
  OnboardingNextRoute | void,
  { rejectValue: string }
>('onboarding/complete', async (nextRoute, { rejectWithValue }) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, 'true');
    return nextRoute ?? '/login';
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateOnboarding.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(hydrateOnboarding.fulfilled, (state, { payload }) => {
        state.completed = payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(hydrateOnboarding.rejected, (state, { payload }) => {
        state.completed = false;
        state.status = 'error';
        state.error = payload ?? 'Unable to restore onboarding progress.';
      })
      .addCase(completeOnboarding.pending, (state) => {
        state.error = null;
      })
      .addCase(completeOnboarding.fulfilled, (state, { payload }) => {
        state.completed = true;
        state.nextRoute = payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(completeOnboarding.rejected, (state, { payload }) => {
        state.error = payload ?? 'Unable to save onboarding progress.';
      });
  },
});

export default onboardingSlice.reducer;
