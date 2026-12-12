import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type BookWiseMarkProps = {
  size?: number;
};

export function BookWiseMark({ size = 56 }: BookWiseMarkProps) {
  const theme = useTheme();
  const radius = Math.round(size * 0.32);

  return (
    <View
      style={[
        styles.mark,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: theme.primary,
        },
      ]}>
      <Feather name="book-open" size={size * 0.44} color="#FFFFFF" />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
