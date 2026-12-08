import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export type Theme = 'light' | 'dark';
export type Direction = 'rtl' | 'ltr';

export const useAppStore = defineStore('app', () => {
  const isInitialized = ref<boolean>(false);
  const isLoading = ref<boolean>(false);

  const theme = ref<Theme>('light');
  const language = ref<string>('ar');
  const direction = ref<Direction>('rtl');

  const isOnline = ref(true);
  const sidebarOpen = ref<boolean>(false);
  const isRTL = computed(() => direction.value === 'rtl');

  function setLoading(value: boolean): void {
    isLoading.value = value;
  }

  function toggleSidebar(): void {
    sidebarOpen.value = !sidebarOpen.value;
  }

  function setTheme(value: Theme): void {
    theme.value = value;
  }

  function setLanguage(lang: string): void {
    language.value = lang;
    direction.value = lang === 'ar' ? 'rtl' : 'ltr';
  }

  function setOnline(value: boolean) {
    isOnline.value = value;
  }

  function initApp(): void {
    isInitialized.value = true;
  }

  return {
    isInitialized,
    isLoading,
    theme,
    language,
    direction,
    isOnline,
    sidebarOpen,
    isRTL,
    setLoading,
    toggleSidebar,
    setTheme,
    setLanguage,
    setOnline,
    initApp,
  };
});
