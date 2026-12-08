import { describe, it, expect } from 'vitest';
import { createUser, fetchUsers, toggleUserStatus } from './users-api';

describe('users API', () => {
  it('returns users in domain format', async () => {
    const [user] = await fetchUsers();
    expect(user).toMatchObject({ name: 'Admin User', email: 'admin@test.com', isActive: true });
  });

  it('toggles user active status', async () => {
    const user = await toggleUserStatus(1);
    expect(user.isActive).toBe(false);
  });

  it('adds a valid user and rejects an invalid input', async () => {
    const input = { name: ' New User ', email: 'new@test.com', role: 'viewer' } as const;
    await expect(createUser({ ...input, name: ' ' })).rejects.toMatchObject({ code: 'VALIDATION' });
    const user = await createUser(input);
    expect(await fetchUsers()).toContainEqual({ ...user, name: 'New User', isActive: true });
  });

  it('stops a canceled list request', async () => {
    const controller = new AbortController();
    const result = fetchUsers(controller.signal);
    controller.abort();
    await expect(result).rejects.toMatchObject({ code: 'CANCELED' });
  });
});
