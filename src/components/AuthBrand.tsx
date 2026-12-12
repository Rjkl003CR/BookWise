import { StyleSheet, View } from 'react-native';

import { BookWiseMark } from '@/components/BookWiseMark';
import { ThemedText } from '@/components/themed-text';

export function AuthBrand() {
  return (
    <View style={styles.container}>
      <BookWiseMark />
      <ThemedText type="subtitle" style={styles.name}>
        BookWise
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Discover your next favourite.
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  name: {
    fontSize: 28,
  },
});
