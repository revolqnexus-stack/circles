import { describe, expect, it } from 'vitest';
import { loginSchema } from '@/app/login/schema';

describe('loginSchema', () => {
  it('accepts and normalises an email', () => {
    const r = loginSchema.parse({ email: '  Founder@Example.COM ', next: '/admin' });
    expect(r.email).toBe('founder@example.com');
  });

  it('rejects an invalid email', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: null }).success).toBe(false);
  });
});
