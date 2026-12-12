import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Text as MockText } from 'react-native';

import HomeTabScreen from '@/app/(protected)/(tabs)/index';
import ExploreTabScreen from '@/app/(protected)/(tabs)/explore';
import LibraryTabScreen from '@/app/(protected)/(tabs)/library';
import BookDetailsScreen from '@/app/(protected)/book/[key]';
import ProfileScreen from '@/app/(protected)/profile';
import SettingsScreen from '@/app/(protected)/settings';
import AppTabs from '@/components/app-tabs';
import { HeaderActions } from '@/components/HeaderActions';
import { Colors as mockColors } from '@/constants/theme';
import { setThemePreference } from '@/features/settings/settings-slice';

const mockDispatch = jest.fn();
const mockPush = jest.fn();
let mockIsDark = false;
let mockPathname = '/';

jest.mock('expo-router', () => ({
  router: { push: (href: string) => mockPush(href), back: jest.fn(), replace: jest.fn() },
  usePathname: () => mockPathname,
  useLocalSearchParams: () => ({ key: 'OL1W', title: 'Test Book' }),
}));

jest.mock('expo-router/ui', () => ({
  Tabs: ({ children }: { children: ReactNode }) => children,
  TabSlot: () => null,
  TabList: ({ children }: { children: ReactNode }) => children,
  TabTrigger: ({ children }: { children: ReactNode }) => children,
}));

jest.mock('@expo/vector-icons/Feather', () => ({
  __esModule: true,
  default: ({ name }: { name: string }) => <MockText>{`icon:${name}`}</MockText>,
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

jest.mock('@/components/ArtworkBackdrop', () => ({
  ArtworkBackdrop: () => null,
}));

jest.mock('@/hooks/use-theme', () => ({
  useTheme: () => (mockIsDark ? mockColors.dark : mockColors.light),
}));

jest.mock('@/features/auth/auth-slice', () => ({
  signOut: jest.fn(() => ({ type: 'auth/signOut' })),
}));

jest.mock('@/features/library/library-slice', () => ({
  hydrateLibrary: jest.fn(() => ({ type: 'library/hydrate' })),
  saveLibraryBook: jest.fn(() => ({ type: 'library/save' })),
  removeLibraryBook: jest.fn(() => ({ type: 'library/remove' })),
  updateLibraryStatus: jest.fn(() => ({ type: 'library/updateStatus' })),
  updateLibraryProgress: jest.fn(() => ({ type: 'library/updateProgress' })),
}));

jest.mock('@/features/settings/settings-slice', () => ({
  setThemePreference: jest.fn((preference: 'light' | 'dark' | 'system') => ({
    type: 'settings/setThemePreference',
    payload: preference,
  })),
}));

jest.mock('@/features/open-library/open-library-api', () => ({
  useSearchBooksInfiniteQuery: () => ({
    currentData: undefined,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  }),
  useGetWorkDetailsQuery: () => ({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  }),
}));

jest.mock('@/store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (
    selector: (state: {
      auth: { user: { firstName: string; lastName: string; username: string; email: string } };
      library: { books: never[]; status: 'ready'; isSaving: boolean; error: null };
      settings: {
        status: 'ready';
        isSaving: boolean;
        error: null;
        themePreference: 'light' | 'dark';
      };
    }) => unknown,
  ) =>
    selector({
      auth: {
        user: {
          firstName: 'Emily',
          lastName: 'Smith',
          username: 'emilys',
          email: 'emily@example.com',
        },
      },
      library: { books: [], status: 'ready', isSaving: false, error: null },
      settings: {
        status: 'ready',
        isSaving: false,
        error: null,
        themePreference: mockIsDark ? 'dark' : 'light',
      },
    }),
}));

describe('Home header and bottom navigation', () => {
  beforeEach(() => {
    mockDispatch.mockClear();
    mockPush.mockClear();
    (setThemePreference as unknown as jest.Mock).mockClear();
    mockIsDark = false;
    mockPathname = '/';
  });

  it('shows moon in light mode and switches to dark mode on tap', async () => {
    await render(<HomeTabScreen />);

    expect(screen.getByText('icon:moon')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Switch to dark mode' }));

    expect(setThemePreference).toHaveBeenCalledWith('dark');
    expect(mockDispatch).toHaveBeenCalled();
  });

  it('shows sun in dark mode and switches to light mode on tap', async () => {
    mockIsDark = true;
    await render(<HomeTabScreen />);

    expect(screen.getByText('icon:sun')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Switch to light mode' }));

    expect(setThemePreference).toHaveBeenCalledWith('light');
    expect(mockDispatch).toHaveBeenCalled();
  });

  it('navigates to the Profile screen when tapping the Profile button', async () => {
    await render(<HomeTabScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Open profile' }));

    expect(mockPush).toHaveBeenCalledWith('/profile');
  });

  it('keeps only Home, Explore, and My Library in bottom navigation', async () => {
    await render(<AppTabs />);

    expect(screen.getByText('Home')).toBeTruthy();
    expect(screen.getByText('Explore')).toBeTruthy();
    expect(screen.getByText('My Library')).toBeTruthy();
    expect(screen.queryByText('Profile')).toBeNull();
  });

  it('does not push a duplicate Profile route when already on /profile', async () => {
    mockPathname = '/profile';
    await render(<HeaderActions />);

    await fireEvent.press(screen.getByRole('button', { name: 'Open profile' }));

    expect(mockPush).not.toHaveBeenCalled();
  });

  it.each([
    ['Explore', () => <ExploreTabScreen />],
    ['My Library', () => <LibraryTabScreen />],
    ['Book Details', () => <BookDetailsScreen />],
    ['Settings', () => <SettingsScreen />],
    ['Profile', () => <ProfileScreen />],
  ])('renders Theme Toggle and Profile actions on %s', async (_label, renderScreen) => {
    await render(renderScreen());

    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open profile' })).toBeTruthy();
  });
});
