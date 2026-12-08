import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import { api } from '@/api';
import { authApi } from './auth-api';

const mock = new MockAdapter(api);
const input = { email: 'test@test.com', password: '123456' };
const user = { id: 1, name: 'Test', email: input.email, role: 'viewer', isActive: true };

describe('auth API', () => {
  beforeEach(() => mock.reset());
  afterAll(() => mock.restore());

  it('returns the signed-in user', async () => {
    mock.onPost('/auth/login', input).reply(200, { user, accessToken: 'abc123' });
    await expect(authApi.login(input)).resolves.toEqual(user);
  });

  it('normalizes an unauthorized response', async () => {
    mock.onPost('/auth/login', input).reply(401);
    await expect(authApi.login(input)).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
  });

  it('rejects a malformed session', async () => {
    mock.onGet('/auth/me').reply(200, { id: 1 });
    await expect(authApi.me()).rejects.toMatchObject({ code: 'VALIDATION' });
  });

  it('returns the current session user', async () => {
    mock.onGet('/auth/me').reply(200, user);
    await expect(authApi.me()).resolves.toEqual(user);
  });

  it('ends the session', async () => {
    mock.onPost('/auth/logout').reply(200);
    await expect(authApi.logout()).resolves.toBeUndefined();
  });
});
