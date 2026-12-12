import { createAction } from '@reduxjs/toolkit';

import type { AuthTokens } from '@/types/auth';

export const authTokensReceived = createAction<AuthTokens>('auth/tokensReceived');
export const authSessionExpired = createAction('auth/sessionExpired');
