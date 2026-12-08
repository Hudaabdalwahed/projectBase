<script setup lang="ts">
  import { safeT } from '@/i18n/safet'
  import ButtonComp from './ButtonComp.vue'

  const props = defineProps<{
    title?: string
    readonly?: boolean
    helpText?: string
    style?: string
  }>()

  const model = defineModel<string | undefined>()

  const setCurrentTime = () => {
    const now = new Date()
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    const seconds = String(now.getSeconds()).padStart(2, '0')
    model.value = `${hours}:${minutes}:${seconds}`
  }
</script>

<template>
  <div class="input" :style="`${props.style || ''};`">
    <label v-if="props.title">{{ safeT(props.title) }}</label>
    <div class="inputTime">
      <input v-model="model" type="time" :readonly="props.readonly" step="1" />
      <ButtonComp title="now" :do="setCurrentTime" />
      <p v-if="props.helpText">{{ props.helpText }}</p>
    </div>
  </div>
</template>
<style scoped>
  .inputTime {
    display: flex;
    align-items: center;
    justify-content: center;
    input {
      height: 40px;
      width: 100% !important;
      flex: 0 0 175px;
    }
    button {
      height: 40px;
      flex: 0 0 40px;
    }
  }
</style>
