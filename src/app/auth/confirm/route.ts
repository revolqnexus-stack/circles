import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { safeNextPath } from '@/lib/auth/access';

const otpTypes = ['email', 'magiclink', 'signup', 'invite', 'recovery', 'email_change'] as const;

const querySchema = z.object({
  code: z.string().min(1).max(500).optional(),
  token_hash: z.string().min(1).max(500).optional(),
  type: z.enum(otpTypes).optional(),
  next: z.string().max(200).optional(),
});

/**
 * Magic-link landing. Supports both flows Supabase can send:
 *  - PKCE `?code=` (default email template; must open in the same browser that asked for the link)
 *  - `?token_hash=&type=` (custom email template; works across browsers)
 */
export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  const failure = NextResponse.redirect(new URL('/login?error=link', request.url));
  if (!parsed.success) return failure;

  const { code, token_hash, type } = parsed.data;
  const next = safeNextPath(parsed.data.next);
  const supabase = await createClient();

  let ok = false;
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash, type: type as EmailOtpType });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  return ok ? NextResponse.redirect(new URL(next, request.url)) : failure;
}
