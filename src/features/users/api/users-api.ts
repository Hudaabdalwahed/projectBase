import { normalizeApiError } from '@/api/core/error';
import { createUserSchema, userDtoSchema, usersResponseSchema } from '../schema/user-schema';
import type { UserDto } from '../types/user-dto';
import type { CreateUserInput, User } from '../types/user';
import { toUser } from './user-mapper';

const mockUsers: UserDto[] = [
  {
    id: 1,
    full_name: 'Admin User',
    email_address: 'admin@test.com',
    role: 'admin',
    is_active: true,
  },
  {
    id: 2,
    full_name: 'Editor User',
    email_address: 'editor@test.com',
    role: 'editor',
    is_active: true,
  },
];

export async function fetchUsers(signal?: AbortSignal): Promise<User[]> {
  try {
    await delay(300, signal);
    return usersResponseSchema.parse(mockUsers).map(toUser);
  } catch (cause) {
    throw normalizeApiError(cause);
  }
}

export async function toggleUserStatus(userId: number): Promise<User> {
  try {
    await delay(200);
    const user = mockUsers.find((item) => item.id === userId);
    if (!user) throw new Error('User not found');

    const updated = userDtoSchema.parse({ ...user, is_active: !user.is_active });
    user.is_active = updated.is_active;
    return toUser(updated);
  } catch (cause) {
    throw normalizeApiError(cause);
  }
}

export async function createUser(input: CreateUserInput): Promise<User> {
  try {
    const { name, email, role } = createUserSchema.parse(input);
    await delay(200);
    const dto = userDtoSchema.parse({
      id: (mockUsers[mockUsers.length - 1]?.id ?? 0) + 1,
      full_name: name,
      email_address: email,
      role,
      is_active: true,
    });
    mockUsers.push(dto);
    return toUser(dto);
  } catch (cause) {
    throw normalizeApiError(cause);
  }
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel);
      resolve();
    }, ms);

    function cancel() {
      clearTimeout(timer);
      reject(signal?.reason);
    }

    signal?.addEventListener('abort', cancel, { once: true });
  });
}
