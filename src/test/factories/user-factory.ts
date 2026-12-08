// src/test/factories/user.factory.ts
import type { User } from '@/features/users';

export function buildUser(overrides?: Partial<User>): User {
  return {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    role: 'viewer',
    isActive: true,
    ...overrides,
  };
}
