<script setup lang="ts">
  import { useToastStore } from '@/composables/use-toast'
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRouter, useRoute } from 'vue-router'
  import { normalizeApiError } from '@/api/core/error'
  import { useAuthStore } from '../stores/auth-store'

  const { t } = useI18n()
  const toast = useToastStore()
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()
  const email = ref('')
  const password = ref('')
  const loading = ref(false)
  const error = ref('')

  async function submit() {
    if (loading.value) return

    loading.value = true
    error.value = ''
    try {
      await auth.login({ email: email.value, password: password.value })
      toast.success(t('auth.welcome'))
      const redirect = route.query.redirect
      if (typeof redirect === 'string' && redirect.startsWith('/')) {
        const target = router.resolve(redirect)
        if (target.name && target.meta.requiresAuth) {
          await router.replace({
            name: target.name,
            params: target.params,
            query: target.query,
            hash: target.hash,
          })
          return
        }
      }
      await router.replace({ name: 'users' })
    } catch (cause) {
      error.value = normalizeApiError(cause).code === 'UNAUTHORIZED' ? 'auth.invalid' : 'auth.error'
    } finally {
      loading.value = false
    }
  }
</script>

<template>
  <section>
    <h1>{{ t('auth.login') }}</h1>
    <form @submit.prevent="submit">
      <fieldset :disabled="loading">
        <label>
          {{ t('auth.email') }}
          <input v-model.trim="email" type="email" autocomplete="username" required />
        </label>
        <label>
          {{ t('auth.password') }}
          <input v-model="password" type="password" autocomplete="current-password" required />
        </label>
        <button type="submit">{{ t('auth.login') }}</button>
      </fieldset>
    </form>
    <p v-if="error" role="alert">{{ t(error) }}</p>
  </section>
</template>
