import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { VueQueryPlugin } from '@tanstack/vue-query';

import App from './App.vue';
import { i18n } from '@/i18n';
import { initAppEnvironment } from '@/config/app-environment';
import { useAppStore } from '@/stores/app-store';
import { queryClient } from '@/api/core/query-client';

import { router } from '@/router';
import './styles/app.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);

app.use(VueQueryPlugin, {
  queryClient,
});

app.use(i18n);
app.use(router);

const appStore = useAppStore();
appStore.setLanguage(i18n.global.locale.value);
initAppEnvironment(app);

app.mount('#app');
