import { getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/server';

export default async function AdminHomePage() {
  // Layouts do not re-run on every client navigation, so each admin page checks too.
  await requireAdmin('/admin');
  const t = await getTranslations('admin');

  return (
    <main>
      <h1 className="text-2xl font-semibold">{t('dashboardTitle')}</h1>
      <p className="mt-2 text-neutral-700">{t('dashboardEmpty')}</p>
    </main>
  );
}
