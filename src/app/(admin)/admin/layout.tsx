import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/server';
import { Button } from '@/components/ui/button';

// Always render per request: the page depends on the signed-in user.
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const t = await getTranslations('admin');

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between px-4 py-3">
          <Link href="/admin" className="font-semibold">
            {t('title')}
          </Link>
          <form action="/auth/signout" method="post">
            <Button type="submit" variant="secondary" size="sm" fullWidth={false}>
              {t('signOut')}
            </Button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-[1120px] px-4 py-6">{children}</div>
    </div>
  );
}
