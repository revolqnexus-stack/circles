import { z } from 'zod';

export const staffRoleSchema = z.enum(['admin', 'host']);
export type StaffRole = z.infer<typeof staffRoleSchema>;

export type AdminAccess =
  { kind: 'anonymous' } | { kind: 'forbidden'; userId: string } | { kind: 'admin'; userId: string };

/**
 * Pure decision: who may enter /admin. The role must come from public.staff in the database,
 * never from user-editable JWT metadata.
 */
export function decideAdminAccess(
  userId: string | null | undefined,
  staffRole: string | null | undefined,
): AdminAccess {
  if (!userId) return { kind: 'anonymous' };
  const role = staffRoleSchema.safeParse(staffRole);
  if (role.success && role.data === 'admin') return { kind: 'admin', userId };
  return { kind: 'forbidden', userId };
}

/** Only allow same-site relative paths after login, to avoid open redirects. */
export function safeNextPath(next: string | null | undefined, fallback = '/admin'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return fallback;
  }
  return next;
}
