import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

import { AuthBrand } from '@/components/AuthBrand';
import { FormInput } from '@/components/FormInput';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ThemedText } from '@/components/themed-text';
import { registerSchema, type RegisterFormValues } from '@/features/auth/auth-schemas';
import { useRegisterUserMutation } from '@/features/auth/auth-api';
import { useTheme } from '@/hooks/use-theme';

export default function RegisterScreen() {
  const theme = useTheme();
  const [registerUser, { isLoading }] = useRegisterUserMutation();
  const [registrationMessage, setRegistrationMessage] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  const submit = handleSubmit(async ({ confirmPassword: _confirmPassword, ...payload }) => {
    setRequestError(null);
    try {
      const createdUser = await registerUser(payload).unwrap();
      setRegistrationMessage(
        `A demo profile was created for ${createdUser.username}. DummyJSON does not persist newly created accounts, so sign in with an existing DummyJSON test account.`,
      );
    } catch (error) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'data' in error &&
        typeof error.data === 'object' &&
        error.data !== null &&
        'message' in error.data &&
        typeof error.data.message === 'string'
          ? error.data.message
          : 'Registration could not be completed. Check your connection and try again.';
      setRequestError(message);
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
            <ThemedText type="title">Create your account</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Start building a reading list that feels like yours.
            </ThemedText>
          </View>

          {registrationMessage ? (
            <View style={[styles.notice, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <ThemedText type="small">{registrationMessage}</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace('/login')}
                style={[styles.noticeButton, { backgroundColor: theme.primary }]}>
                <ThemedText type="smallBold" style={styles.noticeButtonText}>
                  Continue to sign in
                </ThemedText>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.form}>
                <View style={styles.nameRow}>
                  <View style={styles.half}>
                    <Controller
                      control={control}
                      name="firstName"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <FormInput
                          label="First name"
                          value={value}
                          onBlur={onBlur}
                          onChangeText={onChange}
                          error={errors.firstName?.message}
                        />
                      )}
                    />
                  </View>
                  <View style={styles.half}>
                    <Controller
                      control={control}
                      name="lastName"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <FormInput
                          label="Last name"
                          value={value}
                          onBlur={onBlur}
                          onChangeText={onChange}
                          error={errors.lastName?.message}
                        />
                      )}
                    />
                  </View>
                </View>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <FormInput
                      label="Email"
                      placeholder="you@example.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="emailAddress"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.email?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="username"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <FormInput
                      label="Username"
                      autoCapitalize="none"
                      autoCorrect={false}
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
                        secureTextEntry={!passwordVisible}
                        textContentType="newPassword"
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
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <View>
                      <FormInput
                        label="Confirm password"
                        secureTextEntry={!confirmPasswordVisible}
                        textContentType="newPassword"
                        style={styles.passwordInput}
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        error={errors.confirmPassword?.message}
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                          confirmPasswordVisible ? 'Hide password' : 'Show password'
                        }
                        onPress={() => setConfirmPasswordVisible((visible) => !visible)}
                        style={styles.passwordToggle}>
                        <Feather
                          name={confirmPasswordVisible ? 'eye-off' : 'eye'}
                          size={18}
                          color={theme.textSecondary}
                        />
                      </Pressable>
                    </View>
                  )}
                />
                {requestError ? (
                  <ThemedText type="small" style={{ color: theme.accent }}>
                    {requestError}
                  </ThemedText>
                ) : null}
                <PrimaryButton
                  title="Create account"
                  onPress={() => void submit()}
                  loading={isSubmitting || isLoading}
                />
              </View>
              <View style={styles.footer}>
                <ThemedText type="small" themeColor="textSecondary">
                  Already have an account?
                </ThemedText>
                <Link href="/login" asChild>
                  <Pressable accessibilityRole="link">
                    <ThemedText type="smallBold" style={{ color: theme.primary }}>
                      Sign in
                    </ThemedText>
                  </Pressable>
                </Link>
              </View>
              <ThemedText type="small" themeColor="textSecondary" style={styles.disclaimer}>
                Registration is a demo only. DummyJSON does not keep new accounts for later sign-in.
              </ThemedText>
            </>
          )}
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
    paddingHorizontal: 24,
    paddingVertical: 24,
    gap: 20,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  heading: {
    gap: 8,
  },
  form: {
    gap: 14,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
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
  notice: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    gap: 16,
  },
  noticeButton: {
    minHeight: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  noticeButtonText: {
    color: '#FFFFFF',
  },
});
