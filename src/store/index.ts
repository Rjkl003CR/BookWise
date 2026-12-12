import { configureStore } from '@reduxjs/toolkit';

import { authApi } from '@/features/auth/auth-api';
import authReducer from '@/features/auth/auth-slice';
import libraryReducer from '@/features/library/library-slice';
import onboardingReducer from '@/features/onboarding/onboarding-slice';
import { openLibraryApi } from '@/features/open-library/open-library-api';
import settingsReducer from '@/features/settings/settings-slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    library: libraryReducer,
    onboarding: onboardingReducer,
    settings: settingsReducer,
    [authApi.reducerPath]: authApi.reducer,
    [openLibraryApi.reducerPath]: openLibraryApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware, openLibraryApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
