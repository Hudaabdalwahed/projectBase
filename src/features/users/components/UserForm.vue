<script setup lang="ts">
  import { reactive } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { CreateUserInput } from '../types/user'

  defineProps<{ pending: boolean }>()
  defineEmits<{ save: [input: CreateUserInput] }>()

  const { t } = useI18n()
  const fields = reactive<CreateUserInput>({ name: '', email: '', role: 'viewer' })
  const roles: CreateUserInput['role'][] = ['admin', 'editor', 'viewer']
</script>

<template>
  <form @submit.prevent="$emit('save', { ...fields })">
    <fieldset :disabled="pending">
      <label>{{ t('users.name') }} <input v-model.trim="fields.name" required /></label>
      <label
        >{{ t('auth.email') }} <input v-model.trim="fields.email" type="email" required
      /></label>
      <label>
        {{ t('users.role') }}
        <select v-model="fields.role">
          <option v-for="role in roles" :key="role" :value="role">
            {{ t(`users.roles.${role}`) }}
          </option>
        </select>
      </label>
      <button type="submit">{{ t('common.save') }}</button>
    </fieldset>
  </form>
</template>
