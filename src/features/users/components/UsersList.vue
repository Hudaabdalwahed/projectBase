<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { User } from '../types/user'

  defineProps<{ users: User[]; disabled: boolean }>()
  defineEmits<{ toggle: [id: number] }>()

  const { t } = useI18n()
</script>

<template>
  <ul>
    <li v-for="user in users" :key="user.id">
      {{ user.name }} · <bdi>{{ user.email }}</bdi> · {{ t(`users.roles.${user.role}`) }}
      <button type="button" :disabled="disabled" @click="$emit('toggle', user.id)">
        {{ t(user.isActive ? 'users.deactivate' : 'users.activate') }}
      </button>
    </li>
  </ul>
</template>
