import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: 'No access', robots: { index: false } };

export default async function NoAccessPage() {
  const t = await getTranslations('noAccess');

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-10">
      <h1 className="text-2xl font-semibold">{t('title')}</h1>
      <p className="mt-2 mb-6 text-neutral-700">{t('body')}</p>
      <form action="/auth/signout" method="post">
        <Button type="submit" variant="outline" className="w-full">
          {t('signOut')}
        </Button>
      </form>
    </main>
  );
}
