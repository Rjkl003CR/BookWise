import { describe, expect, it } from '@jest/globals';

import { loginSchema, registerSchema } from '@/features/auth/auth-schemas';

describe('authentication validation', () => {
  it('requires both login credentials', () => {
    expect(loginSchema.safeParse({ username: '', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ username: 'reader', password: 'pass' }).success).toBe(true);
  });

  it('validates registration fields and matching passwords', () => {
    const validRegistration = {
      firstName: 'Alex',
      lastName: 'Reader',
      email: 'alex@example.com',
      username: 'alexreader',
      password: 'reading123',
      confirmPassword: 'reading123',
    };

    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
    expect(
      registerSchema.safeParse({ ...validRegistration, confirmPassword: 'different' }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({ ...validRegistration, email: 'not-an-email' }).success,
    ).toBe(false);
  });
});
