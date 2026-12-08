import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration: number;
}
export const useToastStore = defineStore('toast', () => {
  const toasts = ref<Toast[]>([]);
  let nextId = 0;

  function add(payload: Omit<Toast, 'id'>) {
    const id = nextId++;
    toasts.value.push({ id, ...payload });

    setTimeout(() => {
      remove(id);
    }, payload.duration || 4000);
  }

  function remove(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  return {
    toasts,
    success: (message: string, duration = 4000) => add({ message, type: 'success', duration }),
    error: (message: string, duration = 4000) => add({ message, type: 'error', duration }),
    info: (message: string, duration = 4000) => add({ message, type: 'info', duration }),
    warning: (message: string, duration = 4000) => add({ message, type: 'warning', duration }),
    remove,
  };
});
