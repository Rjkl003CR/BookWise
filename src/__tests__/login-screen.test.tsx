import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import LoginScreen from '@/app/(auth)/login';
import { signIn } from '@/features/auth/auth-slice';
import type { LoginCredentials } from '@/types/auth';

jest.mock('expo-router', () => ({
  Link: ({ children }: { children: ReactNode }) => children,
}));

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@/components/AuthBrand', () => ({
  AuthBrand: () => null,
}));

jest.mock('@/features/auth/auth-slice', () => ({
  signIn: jest.fn((credentials: LoginCredentials) => ({
    type: 'auth/signIn',
    payload: credentials,
  })),
}));

jest.mock('@/store/hooks', () => ({
  useAppDispatch: () => () => ({ unwrap: async () => undefined }),
}));

jest.mock('@/hooks/use-theme', () => ({
  useTheme: () => ({
    primary: '#176078',
    accent: '#E99A22',
    text: '#263238',
    textSecondary: '#68777D',
    background: '#FFFFFF',
    surface: '#F5F7F8',
    backgroundSelected: '#E6F0F2',
    border: '#E3EAEC',
    error: '#B42318',
  }),
}));

describe('sign-in screen', () => {
  it('fills and submits the verified DummyJSON demo credentials', async () => {
    const { getByLabelText, getByRole } = await render(<LoginScreen />);

    await fireEvent.press(getByRole('button', { name: 'Fill demo credentials' }));
    expect(getByLabelText('Username').props.value).toBe('emilys');
    expect(getByLabelText('Password').props.value).toBe('emilyspass');

    await fireEvent.press(getByRole('button', { name: 'Sign in' }));
    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith({
        username: 'emilys',
        password: 'emilyspass',
      });
    });
  });
});
