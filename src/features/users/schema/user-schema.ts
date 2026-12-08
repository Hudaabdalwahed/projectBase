import { z } from 'zod';

export const userDtoSchema = z.object({
  id: z.number(),
  full_name: z.string(),
  email_address: z.email(),
  role: z.enum(['admin', 'editor', 'viewer']),
  is_active: z.boolean(),
});

export const usersResponseSchema = z.array(userDtoSchema);

export const createUserSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  role: userDtoSchema.shape.role,
});
