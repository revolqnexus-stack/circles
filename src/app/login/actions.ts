'use server';

import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { appBaseUrl } from '@/lib/env';
import { safeNextPath } from '@/lib/auth/access';
import { loginSchema, type LoginState } from './schema';

export async function sendMagicLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const t = await getTranslations('login');
  const raw = { email: formData.get('email'), next: formData.get('next') };
  const parsed = loginSchema.safeParse(raw);
  const email = typeof raw.email === 'string' ? raw.email : '';

  if (!parsed.success) {
    return { status: 'error', message: t('errors.invalidEmail'), email };
  }

  const next = safeNextPath(parsed.data.next);
  const redirectTo = `${appBaseUrl()}/auth/confirm?next=${encodeURIComponent(next)}`;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { shouldCreateUser: false, emailRedirectTo: redirectTo },
  });

  if (error?.status === 429) {
    return { status: 'error', message: t('errors.rateLimited'), email };
  }
  if (error && error.status !== undefined && error.status >= 500) {
    return { status: 'error', message: t('errors.unavailable'), email };
  }

  // Same answer whether or not the address is a staff account, so emails cannot be probed.
  return { status: 'sent', message: t('sent'), email: parsed.data.email };
}
