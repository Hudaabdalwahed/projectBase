import { createRouter, createWebHistory } from 'vue-router';
import { hasSession } from '@/features/auth';
import AuthLayout from '@/layouts/AuthLayout.vue';
import DefaultLayout from '@/layouts/DefaultLayout.vue';

export const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: '/login',
      component: AuthLayout,
      children: [
        {
          path: '',
          name: 'login',
          component: () => import('@/features/auth/views/Login.vue'),
        },
      ],
    },

    {
      path: '/',
      component: DefaultLayout,
      meta: { requiresAuth: true },

      children: [
        {
          path: '',
          redirect: { name: 'users' },
        },
        {
          path: 'dashboard',
          redirect: { name: 'users' },
        },
        {
          path: 'users',
          name: 'users',
          component: () => import('@/features/users/views/UsersListView.vue'),
        },
        {
          path: 'users/create',
          name: 'users-create',
          component: () => import('@/features/users/views/UserCreateView.vue'),
        },
        {
          path: 'tasks',
          name: 'tasks',
          component: () => import('@/features/tasks/views/TasksView.vue'),
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth && !(await hasSession())) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    };
  }
});
