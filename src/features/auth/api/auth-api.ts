import { api } from '@/api';
import { normalizeApiError } from '@/api/core/error';
import { loginResponseSchema, sessionUserSchema } from '../schema/auth-schema';
import type { LoginDto } from '../types/auth-dto';

const useMockAuth =
  import.meta.env.MODE !== 'test' && import.meta.env.VITE_USE_MOCK_AUTH === 'true';
const MOCK_SESSION_KEY = 'project-base-mock-session';

const mockUser = {
  id: 1,
  name: 'Admin User',
  email: 'admin@test.com',
  role: 'admin' as const,
  isActive: true,
};

export const authApi = {
  async login(input: LoginDto) {
    if (useMockAuth) {
      if (input.email !== 'admin@test.com' || input.password !== '123456') {
        throw new Error('Invalid email or password');
      }

      const response = loginResponseSchema.parse({
        user: mockUser,
        accessToken: 'mock-access-token',
      });

      localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(response.user));

      return response.user;
    }

    try {
      const { data } = await api.post<unknown>('/auth/login', input);
      return loginResponseSchema.parse(data).user;
    } catch (cause) {
      throw normalizeApiError(cause);
    }
  },

  async logout(): Promise<void> {
    if (useMockAuth) {
      localStorage.removeItem(MOCK_SESSION_KEY);
      return;
    }

    await api.post('/auth/logout');
  },

  async me() {
    if (useMockAuth) {
      try {
        const savedUser = localStorage.getItem(MOCK_SESSION_KEY);

        if (!savedUser) {
          throw new Error('No active mock session');
        }

        return sessionUserSchema.parse(JSON.parse(savedUser));
      } catch (cause) {
        throw normalizeApiError(cause);
      }
    }

    try {
      const { data } = await api.get<unknown>('/auth/me');
      return sessionUserSchema.parse(data);
    } catch (cause) {
      throw normalizeApiError(cause);
    }
  },
};
