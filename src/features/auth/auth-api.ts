import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { authSessionExpired, authTokensReceived } from '@/features/auth/auth-events';
import { clearSessionTokens, saveSessionTokens } from '@/services/secure-session';
import type {
  AuthSessionResponse,
  AuthTokens,
  AuthUser,
  CreatedUser,
  LoginCredentials,
  RegisterPayload,
} from '@/types/auth';

type AuthStateForRequest = {
  auth?: {
    accessToken: string | null;
    refreshToken: string | null;
  };
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: 'https://dummyjson.com/',
  timeout: 15_000,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as AuthStateForRequest;
    const token = state.auth?.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

let refreshInFlight: Promise<AuthTokens | undefined> | undefined;

function customError(error: unknown): FetchBaseQueryError {
  return {
    status: 'CUSTOM_ERROR',
    error: error instanceof Error ? error.message : 'Secure session handling failed.',
  };
}

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const refreshExcludedEndpoints = new Set(['login', 'refreshSession', 'registerUser']);

  if (result.error?.status !== 401 || refreshExcludedEndpoints.has(api.endpoint)) {
    return result;
  }

  const state = api.getState() as AuthStateForRequest;
  const refreshToken = state.auth?.refreshToken;
  if (!refreshToken) {
    api.dispatch(authSessionExpired());
    try {
      await clearSessionTokens();
    } catch (error) {
      return { error: customError(error) };
    }
    return result;
  }

  const request = (refreshInFlight ??= (async () => {
    const refreshResult = await rawBaseQuery(
      {
        url: 'auth/refresh',
        method: 'POST',
        body: { refreshToken, expiresInMins: 30 },
      },
      api,
      extraOptions,
    );
    if (!refreshResult.data) {
      return undefined;
    }

    const refreshedTokens = refreshResult.data as AuthTokens;
    if (!refreshedTokens.accessToken || !refreshedTokens.refreshToken) {
      return undefined;
    }

    await saveSessionTokens(refreshedTokens);
    return refreshedTokens;
  })());

  try {
    const refreshedTokens = await request;
    if (!refreshedTokens) {
      api.dispatch(authSessionExpired());
      await clearSessionTokens();
      return result;
    }

    api.dispatch(authTokensReceived(refreshedTokens));
    result = await rawBaseQuery(args, api, extraOptions);
    return result;
  } catch (error) {
    api.dispatch(authSessionExpired());
    try {
      await clearSessionTokens();
    } catch (clearError) {
      return { error: customError(clearError) };
    }
    return { error: customError(error) };
  } finally {
    if (refreshInFlight === request) {
      refreshInFlight = undefined;
    }
  }
};

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (build) => ({
    login: build.mutation<AuthSessionResponse, LoginCredentials>({
      query: (credentials) => ({
        url: 'auth/login',
        method: 'POST',
        body: { ...credentials, expiresInMins: 30 },
      }),
    }),
    getCurrentUser: build.query<AuthUser, void>({
      query: () => 'auth/me',
    }),
    refreshSession: build.mutation<AuthTokens, { refreshToken: string }>({
      query: ({ refreshToken }) => ({
        url: 'auth/refresh',
        method: 'POST',
        body: { refreshToken, expiresInMins: 30 },
      }),
    }),
    registerUser: build.mutation<CreatedUser, RegisterPayload>({
      query: (user) => ({
        url: 'users/add',
        method: 'POST',
        body: user,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useGetCurrentUserQuery,
  useRefreshSessionMutation,
  useRegisterUserMutation,
} = authApi;
