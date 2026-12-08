import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue';
import MockAdapter from 'axios-mock-adapter';
import { createPinia } from 'pinia';
import { expect, it } from 'vitest';
import { api } from '@/api';
import App from '@/App.vue';
import { i18n } from '@/i18n';
import { router } from '@/router';

it('returns to the requested page after login, saves a user and protects the list after logout', async () => {
  const mock = new MockAdapter(api);
  const user = { id: 1, name: 'Admin', email: 'admin@test.com', role: 'admin', isActive: true };

  mock.onGet('/auth/me').reply(401);
  mock.onPost('/auth/login').reply(200, { user, accessToken: 'test-token' });
  mock.onPost('/auth/logout').reply(200);

  const view = render(App, { global: { plugins: [createPinia(), i18n, router] } });
  try {
    await router.push('/users/create');
    expect(router.currentRoute.value.query.redirect).toBe('/users/create');

    await fireEvent.update(await screen.findByLabelText('البريد الإلكتروني'), user.email);
    await fireEvent.update(screen.getByLabelText('كلمة المرور'), 'test-password');
    await fireEvent.click(screen.getByRole('button', { name: 'تسجيل الدخول' }));

    await fireEvent.update(await screen.findByLabelText('الاسم'), 'New User');
    await fireEvent.update(screen.getByLabelText('البريد الإلكتروني'), 'new@test.com');
    await fireEvent.click(screen.getByRole('button', { name: 'حفظ' }));

    const email = await screen.findByText('new@test.com');
    const row = email.closest('li');
    if (!row) throw new Error('Created user row is missing');
    expect(screen.getByText(i18n.global.t('users.saved'))).toBeVisible();
    await fireEvent.click(
      within(row).getByRole('button', { name: i18n.global.t('users.deactivate') })
    );
    expect(await screen.findByRole('button', { name: 'تفعيل' })).toBeVisible();

    await fireEvent.click(screen.getByRole('button', { name: 'تسجيل الخروج' }));
    await waitFor(() => expect(router.currentRoute.value.name).toBe('login'));
    await router.push('/dashboard');
    expect(router.currentRoute.value.name).toBe('login');
  } finally {
    view.unmount();
    mock.restore();
  }
});
