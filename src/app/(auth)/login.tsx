import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

import { AuthBrand } from '@/components/AuthBrand';
import { FormInput } from '@/components/FormInput';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ThemedText } from '@/components/themed-text';
import { loginSchema, type LoginFormValues } from '@/features/auth/auth-schemas';
import { signIn } from '@/features/auth/auth-slice';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch } from '@/store/hooks';

const DEMO_CREDENTIALS: LoginFormValues = {
  username: 'emilys',
  password: 'emilyspass',
};

function getErrorMessage(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Sign in failed. Check your connection and try again.';
}

export default function LoginScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await dispatch(signIn(values)).unwrap();
    } catch (error) {
      setError('root.server', { type: 'server', message: getErrorMessage(error) });
    }
  });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <AuthBrand />
          <View style={styles.heading}>
            <ThemedText type="title">Welcome back</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Sign in to pick up where your next great read begins.
            </ThemedText>
          </View>

          <View style={styles.form}>
            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label="Username"
                  placeholder="Your username"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="username"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.username?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <FormInput
                    label="Password"
                    placeholder="Your password"
                    autoCapitalize="none"
                    textContentType="password"
                    secureTextEntry={!passwordVisible}
                    style={styles.passwordInput}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.password?.message}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
                    onPress={() => setPasswordVisible((visible) => !visible)}
                    style={styles.passwordToggle}>
                    <Feather
                      name={passwordVisible ? 'eye-off' : 'eye'}
                      size={18}
                      color={theme.textSecondary}
                    />
                  </Pressable>
                </View>
              )}
            />
            <View style={[styles.demoHint, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <ThemedText type="small" themeColor="textSecondary">
                Demo account: emilys / emilyspass. Accounts created in Register are not retained by
                DummyJSON.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => reset(DEMO_CREDENTIALS)}
                style={styles.demoButton}>
                <ThemedText type="smallBold" style={{ color: theme.primary }}>
                  Fill demo credentials
                </ThemedText>
              </Pressable>
            </View>
            {errors.root?.server?.message ? (
              <ThemedText type="small" style={{ color: theme.accent }}>
                {errors.root.server.message}
              </ThemedText>
            ) : null}
            <PrimaryButton title="Sign in" onPress={() => void submit()} loading={isSubmitting} />
          </View>

          <View style={styles.footer}>
            <ThemedText type="small" themeColor="textSecondary">
              New to BookWise?
            </ThemedText>
            <Link href="/register" asChild>
              <Pressable accessibilityRole="link">
                <ThemedText type="smallBold" style={{ color: theme.primary }}>
                  Create an account
                </ThemedText>
              </Pressable>
            </Link>
          </View>
          <ThemedText type="small" themeColor="textSecondary" style={styles.disclaimer}>
            Sign in uses the DummyJSON demo service. Do not use a personal password.
          </ThemedText>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 26,
    paddingVertical: 28,
    gap: 25,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  heading: {
    gap: 8,
  },
  form: {
    gap: 18,
  },
  demoHint: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  demoButton: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  passwordToggle: {
    position: 'absolute',
    right: 4,
    top: 28,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passwordInput: {
    paddingRight: 56,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  disclaimer: {
    textAlign: 'center',
    fontSize: 12,
  },
});
