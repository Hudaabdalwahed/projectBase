import { defineStore } from 'pinia';
import { shallowRef } from 'vue';
import { normalizeApiError } from '@/api/core/error';
import { authApi } from '../api/auth-api';
import type { LoginDto } from '../types/auth-dto';
import type { SessionUser } from '../types/auth';

export const useAuthStore = defineStore('auth', () => {
  const user = shallowRef<SessionUser | null>(null);
  let checked = false;
  let pending: Promise<boolean> | undefined;

  async function restoreSession() {
    try {
      user.value = await authApi.me();
      checked = true;
    } catch (cause) {
      const error = normalizeApiError(cause);
      checked = error.code === 'UNAUTHORIZED' || error.code === 'FORBIDDEN';
    }
    return user.value !== null;
  }

  function hasSession() {
    if (checked) return Promise.resolve(user.value !== null);
    pending ??= restoreSession().finally(() => {
      pending = undefined;
    });
    return pending;
  }

  async function login(input: LoginDto) {
    await pending;
    user.value = await authApi.login(input);
    checked = true;
  }

  async function logout() {
    await pending;
    await authApi.logout();
    user.value = null;
    checked = true;
  }

  return { user, hasSession, login, logout };
});
