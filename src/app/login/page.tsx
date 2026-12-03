import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { safeNextPath } from '@/lib/auth/access';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Staff login', robots: { index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const t = await getTranslations('login');
  const { next, error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-10">
      <h1 className="text-2xl font-semibold">{t('title')}</h1>
      <p className="mt-2 mb-6 text-sm text-neutral-600">{t('intro')}</p>
      {error === 'link' ? (
        <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-800">
          {t('errors.badLink')}
        </p>
      ) : null}
      <LoginForm next={safeNextPath(next)} />
    </main>
  );
}
