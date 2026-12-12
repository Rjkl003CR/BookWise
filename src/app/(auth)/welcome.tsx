import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArtworkBackdrop } from '@/components/ArtworkBackdrop';
import { BookWiseMark } from '@/components/BookWiseMark';
import { ThemedText } from '@/components/themed-text';
import { completeOnboarding } from '@/features/onboarding/onboarding-slice';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getGlassSurfaces, Radii, Shadows, Spacing } from '@/constants/theme';

type NextRoute = '/login' | '/register';

export default function WelcomeScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const onboardingError = useAppSelector((state) => state.onboarding.error);
  const [isContinuing, setIsContinuing] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const { isDark, cardSurfaceStyle } = getGlassSurfaces(theme);

  const continueTo = async (route: NextRoute) => {
    setRequestError(null);
    setIsContinuing(true);
    try {
      await dispatch(completeOnboarding(route)).unwrap();
      router.replace(route);
    } catch (error) {
      setRequestError(
        typeof error === 'string'
          ? error
          : 'Could not save your onboarding preference. Please try again.',
      );
    } finally {
      setIsContinuing(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ArtworkBackdrop />
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'left', 'right', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={[styles.brandRow, cardSurfaceStyle]}>
            <BookWiseMark size={38} />
            <ThemedText type="smallBold">BookWise</ThemedText>
          </View>

          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.illustration}>
            <View
              style={[
                styles.orbit,
                {
                  backgroundColor: isDark
                    ? 'rgba(24, 34, 38, 0.55)'
                    : 'rgba(250, 247, 240, 0.48)',
                },
              ]}
            />
            <View
              style={[
                styles.backBook,
                styles.leftBook,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <View style={[styles.bookSpine, { backgroundColor: theme.accent }]} />
              <Feather name="bookmark" size={24} color={theme.primary} />
            </View>
            <View
              style={[
                styles.backBook,
                styles.rightBook,
                { backgroundColor: theme.primary, borderColor: theme.primary },
              ]}>
              <View style={[styles.bookSpine, styles.lightSpine]} />
              <Feather name="feather" size={26} color="#FFFFFF" />
            </View>
            <View
              style={[
                styles.frontBook,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <View style={[styles.coverBand, { backgroundColor: theme.accent }]} />
              <View style={styles.coverContent}>
                <BookWiseMark size={58} />
                <ThemedText type="smallBold" style={styles.coverLabel}>
                  A WORLD
                </ThemedText>
                <ThemedText type="smallBold" style={styles.coverLabel}>
                  OF STORIES
                </ThemedText>
              </View>
            </View>
            <View style={[styles.sparkle, styles.sparkleTop, { backgroundColor: theme.accent }]} />
            <View
              style={[
                styles.sparkle,
                styles.sparkleBottom,
                { backgroundColor: theme.primary },
              ]}
            />
          </View>

          <View style={[styles.panelCard, cardSurfaceStyle]}>
            <View style={styles.copy}>
              <ThemedText type="display" style={styles.heading}>
                Every book opens a new world.
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
                Find stories worth keeping, explore new ideas, and make your reading life feel like
                yours.
              </ThemedText>
            </View>

            {onboardingError || requestError ? (
              <ThemedText type="caption" style={[styles.errorText, { color: theme.error }]}>
                {requestError ?? onboardingError}
              </ThemedText>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                disabled={isContinuing}
                onPress={() => void continueTo('/register')}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: theme.primary },
                  pressed && !isContinuing && styles.pressed,
                  isContinuing && styles.disabled,
                ]}>
                <ThemedText type="smallBold" style={styles.primaryLabel}>
                  {isContinuing ? 'One moment...' : 'Get Started'}
                </ThemedText>
                <Feather name="arrow-right" size={18} color="#FFFFFF" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isContinuing}
                onPress={() => void continueTo('/login')}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  {
                    backgroundColor: theme.backgroundSelected,
                    borderColor: theme.border,
                  },
                  pressed && !isContinuing && styles.secondaryPressed,
                ]}>
                <ThemedText
                  type="smallBold"
                  style={{ color: isDark ? theme.text : theme.primary }}>
                  I already have an account
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  brandRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.one + 2,
    paddingHorizontal: Spacing.three - 2,
    borderRadius: Radii.panel,
    borderWidth: StyleSheet.hairlineWidth,
    ...Shadows.card,
  },
  illustration: {
    height: 256,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.one,
  },
  orbit: {
    position: 'absolute',
    width: 226,
    height: 226,
    borderRadius: Radii.pill,
  },
  backBook: {
    position: 'absolute',
    width: 128,
    height: 180,
    borderRadius: Radii.control,
    borderWidth: 1,
    justifyContent: 'space-between',
    padding: Spacing.three,
    ...Shadows.card,
  },
  leftBook: {
    transform: [{ rotate: '-13deg' }, { translateX: -44 }, { translateY: 7 }],
  },
  rightBook: {
    transform: [{ rotate: '12deg' }, { translateX: 44 }, { translateY: 7 }],
  },
  bookSpine: {
    width: 36,
    height: 5,
    borderRadius: 3,
  },
  lightSpine: {
    backgroundColor: '#D9E7E8',
  },
  frontBook: {
    width: 146,
    height: 204,
    borderRadius: Radii.control,
    borderWidth: 1,
    overflow: 'hidden',
    ...Shadows.floating,
  },
  coverBand: {
    height: 9,
  },
  coverContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  coverLabel: {
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 13,
  },
  sparkle: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: Radii.pill,
  },
  sparkleTop: {
    top: 28,
    right: '17%',
  },
  sparkleBottom: {
    bottom: 25,
    left: '16%',
    width: 7,
    height: 7,
  },
  panelCard: {
    borderRadius: Radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four - 4,
    gap: Spacing.three,
    ...Shadows.card,
  },
  copy: {
    gap: Spacing.two,
    alignItems: 'center',
  },
  heading: {
    maxWidth: 430,
    textAlign: 'center',
  },
  description: {
    maxWidth: 430,
    textAlign: 'center',
    lineHeight: 24,
  },
  errorText: {
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  primaryButton: {
    minHeight: 56,
    borderRadius: Radii.control,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    ...Shadows.card,
  },
  primaryLabel: {
    color: '#FFFFFF',
  },
  secondaryButton: {
    minHeight: 48,
    borderRadius: Radii.control,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
  secondaryPressed: {
    opacity: 0.84,
  },
  disabled: {
    opacity: 0.7,
  },
});
