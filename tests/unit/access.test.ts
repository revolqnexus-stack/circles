import { describe, expect, it } from 'vitest';
import { decideAdminAccess, safeNextPath } from '@/lib/auth/access';

describe('decideAdminAccess', () => {
  it('lets a user with the admin staff role in', () => {
    expect(decideAdminAccess('u1', 'admin')).toEqual({ kind: 'admin', userId: 'u1' });
  });

  it('treats a missing user as anonymous', () => {
    expect(decideAdminAccess(null, 'admin')).toEqual({ kind: 'anonymous' });
    expect(decideAdminAccess(undefined, null)).toEqual({ kind: 'anonymous' });
  });

  it('blocks signed-in users who are not admins', () => {
    expect(decideAdminAccess('u1', 'host')).toEqual({ kind: 'forbidden', userId: 'u1' });
    expect(decideAdminAccess('u1', null)).toEqual({ kind: 'forbidden', userId: 'u1' });
    expect(decideAdminAccess('u1', 'Admin')).toEqual({ kind: 'forbidden', userId: 'u1' });
    expect(decideAdminAccess('u1', 'superuser')).toEqual({ kind: 'forbidden', userId: 'u1' });
  });
});

describe('safeNextPath', () => {
  it('keeps same-site paths', () => {
    expect(safeNextPath('/admin/events')).toBe('/admin/events');
  });

  it('rejects external and protocol-relative redirects', () => {
    expect(safeNextPath('https://evil.example')).toBe('/admin');
    expect(safeNextPath('//evil.example')).toBe('/admin');
    expect(safeNextPath('/\\evil.example')).toBe('/admin');
    expect(safeNextPath(undefined)).toBe('/admin');
  });
});
