import { z } from 'zod';

export const sessionUserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.email(),
  role: z.enum(['admin', 'editor', 'viewer']),
  isActive: z.boolean(),
});

export const loginResponseSchema = z.object({
  user: sessionUserSchema,
  accessToken: z.string().min(1),
  refreshToken: z.string().optional(),
});
