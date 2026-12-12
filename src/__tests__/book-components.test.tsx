import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { BookCard } from '@/components/BookCard';
import { SearchBar } from '@/components/SearchBar';
import type { OpenLibraryBook } from '@/types/open-library';

const mockDispatch = jest.fn();

jest.mock('@/hooks/use-theme', () => ({
  useTheme: () => ({
    primary: '#176078',
    accent: '#E99A22',
    text: '#263238',
    textSecondary: '#68777D',
    background: '#FFFFFF',
    surface: '#F5F7F8',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E6F0F2',
    border: '#E3EAEC',
    error: '#B42318',
  }),
}));

jest.mock('@/store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: (state: unknown) => unknown) =>
    selector({ library: { books: [], status: 'ready', isSaving: false } }),
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

const book: OpenLibraryBook = {
  key: 'OL1W',
  title: 'A Wizard of Earthsea',
  authors: ['Ursula K. Le Guin'],
  coverId: 123,
  firstPublishYear: 1968,
  editionCount: 7,
  subjects: ['Fantasy'],
  ratingAverage: 4.2,
};

describe('book discovery components', () => {
  beforeEach(() => {
    mockDispatch.mockClear();
  });

  it('renders book title, author, and publication year', async () => {
    await render(<BookCard book={book} />);

    expect(screen.getByText('A Wizard of Earthsea')).toBeTruthy();
    expect(screen.getByText('Ursula K. Le Guin')).toBeTruthy();
    expect(screen.getByText('1968')).toBeTruthy();
  });

  it('saves a book to the library from its favorite control', async () => {
    const { getByLabelText } = await render(<BookCard book={book} />);

    await fireEvent.press(getByLabelText('Save A Wizard of Earthsea to My Library'));

    expect(mockDispatch).toHaveBeenCalledTimes(1);
  });

  it('submits a search and allows clearing the input', async () => {
    const onChangeText = jest.fn();
    const onSubmit = jest.fn();
    const onClear = jest.fn();
    const { getByLabelText } = await render(
      <SearchBar
        value="Earthsea"
        onChangeText={onChangeText}
        onSubmit={onSubmit}
        onClear={onClear}
      />,
    );

    await fireEvent(getByLabelText('Search books or authors'), 'submitEditing');
    await fireEvent.press(getByLabelText('Submit search'));
    await fireEvent.press(getByLabelText('Clear search'));

    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
