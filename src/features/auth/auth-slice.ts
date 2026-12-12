import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { authApi } from '@/features/auth/auth-api';
import { authSessionExpired, authTokensReceived } from '@/features/auth/auth-events';
import { clearSessionTokens, readSessionTokens, saveSessionTokens } from '@/services/secure-session';
import type { AuthSessionResponse, AuthTokens, AuthUser, LoginCredentials } from '@/types/auth';

export type AuthStatus = 'loading' | 'unauthenticated' | 'authenticated' | 'error';

type AuthState = {
  status: AuthStatus;
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  restoreError: string | null;
};

const initialState: AuthState = {
  status: 'loading',
  user: null,
  accessToken: null,
  refreshToken: null,
  restoreError: null,
};

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data;
    if (typeof data === 'object' && data !== null && 'message' in data) {
      const { message } = data;
      if (typeof message === 'string') {
        return message;
      }
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unable to complete the request. Check your connection and try again.';
}

function hasHttpStatus(error: unknown, status: number): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    error.status === status
  );
}

export const restoreAuthSession = createAsyncThunk<
  AuthUser | null,
  void,
  { rejectValue: string }
>('auth/restoreSession', async (_, { dispatch, rejectWithValue }) => {
  try {
    const tokens = await readSessionTokens();
    if (!tokens) {
      await clearSessionTokens();
      return null;
    }

    dispatch(authTokensReceived(tokens));
    try {
      return await dispatch(
        authApi.endpoints.getCurrentUser.initiate(undefined, {
          forceRefetch: true,
          subscribe: false,
        }),
      ).unwrap();
    } catch (error) {
      if (hasHttpStatus(error, 401)) {
        return null;
      }
      return rejectWithValue(getErrorMessage(error));
    }
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const signIn = createAsyncThunk<
  AuthSessionResponse,
  LoginCredentials,
  { rejectValue: string }
>('auth/signIn', async (credentials, { dispatch, rejectWithValue }) => {
  try {
    const session = await dispatch(authApi.endpoints.login.initiate(credentials)).unwrap();
    if (!session.accessToken || !session.refreshToken) {
      return rejectWithValue('The sign-in response did not include session tokens.');
    }
    const tokens: AuthTokens = {
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    };
    await saveSessionTokens(tokens);
    return session;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const signOut = createAsyncThunk('auth/signOut', async (_, { dispatch }) => {
  await clearSessionTokens();
  dispatch(authApi.util.resetApiState());
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(authTokensReceived, (state, { payload }) => {
        state.accessToken = payload.accessToken;
        state.refreshToken = payload.refreshToken;
      })
      .addCase(authSessionExpired, (state) => {
        state.status = 'unauthenticated';
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.restoreError = null;
      })
      .addCase(restoreAuthSession.pending, (state) => {
        state.status = 'loading';
        state.restoreError = null;
      })
      .addCase(restoreAuthSession.fulfilled, (state, { payload }) => {
        state.status = payload ? 'authenticated' : 'unauthenticated';
        state.user = payload;
        if (!payload) {
          state.accessToken = null;
          state.refreshToken = null;
        }
      })
      .addCase(restoreAuthSession.rejected, (state, { payload }) => {
        state.status = 'error';
        state.restoreError = payload ?? 'Unable to restore the saved session.';
      })
      .addCase(signIn.fulfilled, (state, { payload }) => {
        const { accessToken, refreshToken, ...user } = payload;
        state.status = 'authenticated';
        state.user = user;
        state.accessToken = accessToken;
        state.refreshToken = refreshToken;
        state.restoreError = null;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.status = 'unauthenticated';
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.restoreError = null;
      });
  },
});

export default authSlice.reducer;
