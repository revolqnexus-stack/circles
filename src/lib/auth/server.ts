import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { decideAdminAccess, type AdminAccess } from '@/lib/auth/access';

/**
 * Resolves the current user's admin access. getClaims() verifies the JWT signature, and the role
 * is read from public.staff (RLS lets a user read only their own staff row). Cached per request.
 */
export const getAdminAccess = cache(async (): Promise<AdminAccess> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) return decideAdminAccess(null, null);

  const { data: staff, error } = await supabase
    .from('staff')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  // Fail closed: any lookup error means no admin access.
  return decideAdminAccess(userId, error ? null : staff?.role);
});

/** Call at the top of every admin layout and page. */
export async function requireAdmin(nextPath = '/admin'): Promise<{ userId: string }> {
  const access = await getAdminAccess();
  if (access.kind === 'anonymous') redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  if (access.kind === 'forbidden') redirect('/no-access');
  return { userId: access.userId };
}
