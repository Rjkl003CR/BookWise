import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Radii } from '@/constants/theme';

type FormInputProps = TextInputProps & {
  label: string;
  error?: string;
};

export function FormInput({ label, error, ...inputProps }: FormInputProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.input,
          {
            backgroundColor: theme.surface,
            borderColor: error ? theme.accent : theme.border,
            color: theme.text,
          },
        ]}
      />
      {error ? <Text style={[styles.error, { color: theme.error }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 7,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: Radii.control,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  error: {
    fontSize: 12,
  },
});
