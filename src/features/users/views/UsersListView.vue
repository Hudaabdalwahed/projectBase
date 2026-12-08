<script setup lang="ts">
  import { onMounted } from 'vue'
  import { useI18n } from 'vue-i18n'
  import UsersList from '../components/UsersList.vue'
  import { useUsers } from '../composables/use-users'

  const { t } = useI18n()
  const { users, loading, updating, loadError, updateError, loadUsers, toggleActive } = useUsers()

  onMounted(loadUsers)
</script>

<template>
  <section :aria-busy="loading || updating">
    <h1>{{ t('users.title') }}</h1>
    <RouterLink :to="{ name: 'users-create' }">{{ t('users.create') }}</RouterLink>

    <p v-if="loading" role="status">{{ t('common.loading') }}</p>
    <div v-else-if="loadError" role="alert">
      <p>{{ t('users.loadError') }}</p>
      <button type="button" @click="loadUsers">{{ t('common.retry') }}</button>
    </div>
    <p v-else-if="!users.length">{{ t('users.empty') }}</p>
    <UsersList v-else :users="users" :disabled="updating" @toggle="toggleActive" />
    <p v-if="updateError" role="alert">{{ t('users.updateError') }}</p>
  </section>
</template>
