import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet } from 'react-native';

import { removeLibraryBook, saveLibraryBook } from '@/features/library/library-slice';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { OpenLibraryBook } from '@/types/open-library';

type FavoriteButtonProps = {
  book: OpenLibraryBook;
};

export function FavoriteButton({ book }: FavoriteButtonProps) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { books, status, isSaving } = useAppSelector((state) => state.library);
  const isSaved = books.some((entry) => entry.key === book.key);
  const disabled = status !== 'ready' || isSaving;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isSaved ? 'Remove' : 'Save'} ${book.title} ${
        isSaved ? 'from' : 'to'
      } My Library`}
      accessibilityState={{ selected: isSaved, disabled }}
      disabled={disabled}
      onPress={() => {
        if (isSaved) {
          void dispatch(removeLibraryBook(book.key));
          return;
        }
        void dispatch(saveLibraryBook(book));
      }}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.backgroundElement },
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Feather
        name="heart"
        size={18}
        color={isSaved ? theme.accent : theme.text}
        fill={isSaved ? theme.accent : 'transparent'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
  disabled: {
    opacity: 0.65,
  },
});
