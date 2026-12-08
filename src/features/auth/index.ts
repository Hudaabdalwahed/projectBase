import { useAuthStore } from './stores/auth-store';

export function hasSession() {
  return useAuthStore().hasSession();
}

export function logout() {
  return useAuthStore().logout();
}
