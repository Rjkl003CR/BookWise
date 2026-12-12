import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookWiseMark } from '@/components/BookWiseMark';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type AuthLoadingScreenProps = {
  label?: string;
};

export function AuthLoadingScreen({
  label = 'Getting your reading space ready...',
}: AuthLoadingScreenProps) {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.glow, { backgroundColor: theme.backgroundSelected }]} />
        <BookWiseMark size={72} />
        <ThemedText type="title" style={styles.name}>
          BookWise
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.tagline}>
          Discover your next favourite.
        </ThemedText>
        <ActivityIndicator color={theme.primary} size="small" style={styles.indicator} />
        <ThemedText type="caption" themeColor="textSecondary">
          {label}
        </ThemedText>
        <Feather
          name="book-open"
          size={18}
          color={theme.accent}
          style={styles.decorativeIcon}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.55,
  },
  name: {
    marginTop: 18,
  },
  tagline: {
    marginTop: 2,
  },
  indicator: {
    marginTop: 34,
    marginBottom: 10,
  },
  decorativeIcon: {
    position: 'absolute',
    right: 38,
    bottom: 60,
  },
});
