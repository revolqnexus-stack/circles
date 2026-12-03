import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  next: z.string().max(200).optional().nullable(),
});

export type LoginState =
  { status: 'idle'; email: string } | { status: 'sent' | 'error'; message: string; email: string };

export const initialLoginState: LoginState = { status: 'idle', email: '' };
