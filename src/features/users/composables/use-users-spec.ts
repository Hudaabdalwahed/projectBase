import { effectScope } from 'vue';
import { expect, it, vi } from 'vitest';
import { fetchUsers } from '../api/users-api';
import type { User } from '../types/user';
import { useUsers } from './use-users';

vi.mock('../api/users-api', () => ({
  fetchUsers: vi.fn(),
  toggleUserStatus: vi.fn(),
}));

it('can retry a failed load and ignores a result from an older request', async () => {
  const scope = effectScope();
  const list = scope.run(useUsers);
  if (!list) throw new Error('Could not start the list scope');

  const user: User = { id: 1, name: 'New', email: 'new@test.com', role: 'viewer', isActive: true };
  let finishOldRequest: (users: User[]) => void = () => {};
  const oldRequest = new Promise<User[]>((resolve) => {
    finishOldRequest = resolve;
  });

  vi.mocked(fetchUsers)
    .mockRejectedValueOnce(new Error('Unavailable'))
    .mockReturnValueOnce(oldRequest)
    .mockResolvedValueOnce([user]);

  try {
    await list.loadUsers();
    expect(list.loadError.value).toBe(true);

    const previous = list.loadUsers();
    await list.loadUsers();
    expect(vi.mocked(fetchUsers).mock.calls[1]?.[0]?.aborted).toBe(true);
    expect(list.loadError.value).toBe(false);

    finishOldRequest([]);
    await previous;
    expect(list.users.value).toEqual([user]);
  } finally {
    scope.stop();
  }
});
