<script setup lang="ts">
  import { useToastStore } from '@/composables/use-toast'
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import { logout } from '@/features/auth'

  const { t } = useI18n()
  const toast = useToastStore()
  const router = useRouter()
  const leaving = ref(false)
  const failed = ref(false)

  async function signOut() {
    if (leaving.value) return

    leaving.value = true
    failed.value = false

    try {
      await logout()
      toast.success(t('auth.signedOut'))
      await router.replace({ name: 'login' })
    } catch {
      failed.value = true
    } finally {
      leaving.value = false
    }
  }
</script>

<template>
  <header>
    <nav>
      <RouterLink :to="{ name: 'users' }">
        {{ t('users.title') }}
      </RouterLink>

      <RouterLink :to="{ name: 'tasks' }"> My Tasks </RouterLink>

      <button type="button" :disabled="leaving" @click="signOut">
        {{ t('auth.logout') }}
      </button>
    </nav>

    <p v-if="failed" role="alert">
      {{ t('auth.logoutError') }}
    </p>
  </header>

  <main>
    <RouterView />
  </main>
</template>
