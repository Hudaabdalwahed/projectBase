<script setup lang="ts">
  import { useToastStore } from '@/composables/use-toast'
  import { useI18n } from 'vue-i18n'
  import { useRouter } from 'vue-router'
  import UserForm from '../components/UserForm.vue'
  import { useCreateUser } from '../composables/use-create-user'
  import type { CreateUserInput } from '../types/user'

  const { t } = useI18n()
  const toast = useToastStore()
  const router = useRouter()
  const { saving, failed, save } = useCreateUser()

  async function submit(input: CreateUserInput) {
    if ((await save(input)) && router.currentRoute.value.name === 'users-create') {
      await router.push({ name: 'users' })
      toast.success(t('users.saved'))
    }
  }
</script>

<template>
  <section>
    <h1>{{ t('users.create') }}</h1>
    <UserForm :pending="saving" @save="submit" />
    <p v-if="failed" role="alert">{{ t('users.saveError') }}</p>
    <RouterLink :to="{ name: 'users' }">{{ t('common.cancel') }}</RouterLink>
  </section>
</template>
