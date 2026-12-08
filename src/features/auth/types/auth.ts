import type { z } from 'zod';
import type { sessionUserSchema } from '../schema/auth-schema';

export type SessionUser = z.infer<typeof sessionUserSchema>;
