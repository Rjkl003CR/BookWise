import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Text as MockText } from 'react-native';

import AuthLayout from '@/app/(auth)/_layout';

let mockPathname = '/login';
let mockState = {
  auth: { status: 'unauthenticated' as 'loading' | 'unauthenticated' | 'authenticated' | 'error' },
  onboarding: {
    status: 'ready' as 'loading' | 'ready' | 'error',
    completed: false,
    nextRoute: '/login' as '/login' | '/register',
  },
  settings: { status: 'ready' as 'loading' | 'ready' | 'error' },
};

jest.mock('expo-router', () => ({
  usePathname: () => mockPathname,
  Redirect: ({ href }: { href: string }) => <MockText testID="redirect">{`Redirect:${href}`}</MockText>,
  Stack: () => <MockText testID="auth-stack">AuthStack</MockText>,
}));

jest.mock('@/components/AuthLoadingScreen', () => ({
  AuthLoadingScreen: () => <MockText testID="auth-loading">AuthLoading</MockText>,
}));

jest.mock('@/store/hooks', () => ({
  useAppSelector: (selector: (state: typeof mockState) => unknown) => selector(mockState),
}));

describe('AuthLayout navigation guards', () => {
  beforeEach(() => {
    mockPathname = '/login';
    mockState = {
      auth: { status: 'unauthenticated' },
      onboarding: { status: 'ready', completed: false, nextRoute: '/login' },
      settings: { status: 'ready' },
    };
  });

  it('shows the loading screen without redirecting while auth or hydration is loading', async () => {
    mockState.auth.status = 'loading';
    await render(<AuthLayout />);

    expect(screen.getByTestId('auth-loading')).toBeTruthy();
    expect(screen.queryByTestId('redirect')).toBeNull();
    expect(screen.queryByTestId('auth-stack')).toBeNull();
  });

  it('redirects authenticated users to the protected app', async () => {
    mockState.auth.status = 'authenticated';
    mockPathname = '/welcome';
    await render(<AuthLayout />);

    expect(screen.getByText('Redirect:/(protected)/(tabs)')).toBeTruthy();
  });

  it('redirects unauthenticated users to /welcome when onboarding is incomplete and not on /welcome', async () => {
    mockPathname = '/login';
    mockState.onboarding.completed = false;
    await render(<AuthLayout />);

    expect(screen.getByText('Redirect:/welcome')).toBeTruthy();
  });

  it('allows the welcome screen stack to render when onboarding is incomplete and already on /welcome', async () => {
    mockPathname = '/welcome';
    mockState.onboarding.completed = false;
    await render(<AuthLayout />);

    expect(screen.getByTestId('auth-stack')).toBeTruthy();
    expect(screen.queryByTestId('redirect')).toBeNull();
  });

  it('redirects away from /welcome to the configured auth screen once onboarding is completed', async () => {
    mockPathname = '/welcome';
    mockState.onboarding.completed = true;
    mockState.onboarding.nextRoute = '/register';
    await render(<AuthLayout />);

    expect(screen.getByText('Redirect:/register')).toBeTruthy();
  });

  it('allows /login and /register to render after onboarding is completed', async () => {
    mockState.onboarding.completed = true;

    mockPathname = '/login';
    const loginView = await render(<AuthLayout />);
    expect(loginView.getByTestId('auth-stack')).toBeTruthy();
    expect(loginView.queryByTestId('redirect')).toBeNull();

    mockPathname = '/register';
    const registerView = await render(<AuthLayout />);
    expect(registerView.getByTestId('auth-stack')).toBeTruthy();
    expect(registerView.queryByTestId('redirect')).toBeNull();
  });

  it('allows /login to render when session restoration failed and onboarding is completed', async () => {
    mockPathname = '/login';
    mockState.auth.status = 'error';
    mockState.onboarding.completed = true;
    await render(<AuthLayout />);

    expect(screen.getByTestId('auth-stack')).toBeTruthy();
    expect(screen.queryByTestId('redirect')).toBeNull();
  });
});
