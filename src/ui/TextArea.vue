<script setup lang="ts">
  import { safeT } from '@/i18n/safet'

  const props = defineProps<{
    title: string
  }>()

  const model = defineModel<string>()
</script>
<template>
  <div class="input">
    <label>{{ safeT(props.title) }} :</label>
    <textarea v-model="model"></textarea>
  </div>
</template>

<style scoped>
  .input {
    direction: rtl;
    width: 100%;
    height: fit-content;
    display: flex;
    flex-direction: column;
    justify-content: start;
    align-items: start;
  }
  .input textarea {
    width: 100%;
    background-color: var(--scColor);
    color: var(--mainColor);
    border: none;
    outline: none;
    margin: 5px !important;
    border-bottom: 1px solid var(--mainColor);
  }
</style>
