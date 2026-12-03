import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only staff areas and auth routes need the session. Public pages stay light.
  matcher: ['/admin/:path*', '/host/:path*', '/login', '/auth/:path*'],
};
