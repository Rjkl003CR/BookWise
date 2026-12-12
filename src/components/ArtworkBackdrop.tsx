import { Image, type ImageContentPosition } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { BackdropOverlays, Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const bookwiseBackground = require('@/assets/images/bookwise-background.png');

type ArtworkBackdropProps = {
  contentPosition?: ImageContentPosition;
  lightOverlayColor?: string;
  darkOverlayColor?: string;
};

/** Renders the BookWise background artwork with a theme-aware contrast overlay. */
export function ArtworkBackdrop({
  contentPosition = 'center',
  lightOverlayColor = BackdropOverlays.light,
  darkOverlayColor = BackdropOverlays.dark,
}: ArtworkBackdropProps) {
  const theme = useTheme();
  const isDark = theme.background === Colors.dark.background;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image
        source={bookwiseBackground}
        contentFit="cover"
        contentPosition={contentPosition}
        style={StyleSheet.absoluteFill}
        accessible={false}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: isDark ? darkOverlayColor : lightOverlayColor },
        ]}
      />
    </View>
  );
}
