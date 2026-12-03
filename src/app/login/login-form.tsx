'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { sendMagicLink } from './actions';
import { initialLoginState } from './schema';

export function LoginForm({ next }: { next: string }) {
  const t = useTranslations('login');
  const [state, formAction, pending] = useActionState(sendMagicLink, initialLoginState);
  const hasError = state.status === 'error';

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <div className="space-y-2">
        <Label htmlFor="email">{t('emailLabel')}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          aria-invalid={hasError || undefined}
          aria-describedby="login-status"
        />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? t('sending') : t('submit')}
      </Button>
      <p
        id="login-status"
        role={hasError ? 'alert' : 'status'}
        aria-live="polite"
        className={hasError ? 'text-caption font-medium text-bad-text' : 'text-caption text-ink'}
      >
        {state.status === 'idle' ? '' : state.message}
      </p>
    </form>
  );
}
