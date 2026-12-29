import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: 'Name is required' })
      .max(100, { error: 'Name is too long' }),
    email: z
      .string()
      .toLowerCase()
      .trim()
      .min(1, { error: 'Email is required' })
      .pipe(z.email({ error: 'Email format is invalid' })),
    password: z
      .string()
      .min(6, 'Password is too short')
      .refine(
        (val) => new TextEncoder().encode(val).length <= 72,
        'Password is too long (max 72 bytes)',
      ),
    rpassword: z.string().min(1, { error: 'Please confirm your password' }),
  })
  .refine((data) => data.password === data.rpassword, {
    error: 'Passwords do not match',
    path: ['rpassword'],
  });
