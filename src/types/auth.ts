export type AuthUser = {
  id: number;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  gender?: string;
  image?: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthSessionResponse = AuthUser & AuthTokens;

export type LoginCredentials = {
  username: string;
  password: string;
};

export type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
};

export type CreatedUser = AuthUser & {
  password?: never;
};
