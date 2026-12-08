import { effectScope, watch } from 'vue';
import type { App } from 'vue';
import { useAppStore } from '@/stores/app-store';

export function initAppEnvironment(app: App) {
  const store = useAppStore();
  const scope = effectScope(true);

  function updateConnection() {
    store.setOnline(navigator.onLine);
  }

  scope.run(() => {
    watch(
      () => store.theme,
      (theme) => {
        document.documentElement.dataset.theme = theme;
      },
      { immediate: true }
    );
    watch(
      () => store.direction,
      (direction) => {
        document.documentElement.dir = direction;
      },
      { immediate: true }
    );
    watch(
      () => store.language,
      (language) => {
        document.documentElement.lang = language;
      },
      { immediate: true }
    );
  });

  updateConnection();
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  app.onUnmount(() => {
    scope.stop();
    window.removeEventListener('online', updateConnection);
    window.removeEventListener('offline', updateConnection);
  });
  store.initApp();
}
