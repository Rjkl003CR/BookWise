import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type SearchBarProps = Pick<TextInputProps, 'value' | 'onChangeText' | 'placeholder'> & {
  onSubmit?: () => void;
  onClear?: () => void;
  surfaceStyle?: StyleProp<ViewStyle>;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search books or authors',
  onSubmit,
  onClear,
  surfaceStyle,
}: SearchBarProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const clearSearch = onClear ?? (() => onChangeText?.(''));

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderColor: isFocused ? theme.primary : theme.border,
        },
        surfaceStyle,
        isFocused && { borderColor: theme.primary, shadowColor: theme.primary },
      ]}>
      <View style={[styles.searchIcon, { backgroundColor: theme.backgroundSelected }]}>
        <Feather name="search" size={18} color={theme.primary} />
      </View>
      <TextInput
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        returnKeyType="search"
        style={[styles.input, { color: theme.text }]}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={clearSearch}
          hitSlop={4}
          style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}>
          <Feather name="x" size={18} color={theme.textSecondary} />
        </Pressable>
      ) : null}
      {onSubmit ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Submit search"
          onPress={onSubmit}
          style={({ pressed }) => [
            styles.submitButton,
            { backgroundColor: theme.primary },
            pressed && styles.pressed,
          ]}>
          <ThemedText type="smallBold" style={styles.submitLabel}>
            Search
          </ThemedText>
          <Feather name="arrow-right" size={16} color="#FFFFFF" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 60,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 9,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 1,
  },
  searchIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontSize: 15,
  },
  clearButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    minWidth: 78,
    minHeight: 44,
    borderRadius: 13,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  submitLabel: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  pressed: {
    opacity: 0.78,
  },
});
