import { onScopeDispose, ref } from 'vue';
import { fetchUsers, toggleUserStatus } from '../api/users-api';
import type { User } from '../types/user';

export function useUsers() {
  const users = ref<User[]>([]);
  const loading = ref(false);
  const updating = ref(false);
  const loadError = ref(false);
  const updateError = ref(false);
  let request: AbortController | undefined;
  let active = true;

  onScopeDispose(() => {
    active = false;
    request?.abort();
  });

  async function loadUsers() {
    if (updating.value) return;
    request?.abort();
    const controller = new AbortController();
    request = controller;
    loading.value = true;
    loadError.value = false;
    updateError.value = false;
    try {
      const result = await fetchUsers(controller.signal);
      if (!controller.signal.aborted) users.value = result;
    } catch {
      if (!controller.signal.aborted) loadError.value = true;
    } finally {
      if (!controller.signal.aborted) loading.value = false;
    }
  }

  async function toggleActive(id: number) {
    if (updating.value || loading.value) return;
    updating.value = true;
    updateError.value = false;
    try {
      const user = await toggleUserStatus(id);
      if (active) users.value = users.value.map((item) => (item.id === id ? user : item));
    } catch {
      if (active) updateError.value = true;
    } finally {
      if (active) updating.value = false;
    }
  }

  return { users, loading, updating, loadError, updateError, loadUsers, toggleActive };
}
