import { ref } from 'vue';
import { createUser } from '../api/users-api';
import type { CreateUserInput } from '../types/user';

export function useCreateUser() {
  const saving = ref(false);
  const failed = ref(false);

  async function save(input: CreateUserInput) {
    if (saving.value) return false;
    saving.value = true;
    failed.value = false;
    try {
      await createUser(input);
      return true;
    } catch {
      failed.value = true;
      return false;
    } finally {
      saving.value = false;
    }
  }

  return { saving, failed, save };
}
