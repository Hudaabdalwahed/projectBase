<script setup lang="ts">
  import { safeT } from '@/i18n/safet'
  import { watch } from 'vue'

  // Props
  const props = defineProps<{
    options: string[]
  }>()

  // Model binding
  const model = defineModel<'all' | string>()

  // Optional: Emit on update (if parent needs to know)
  // const emit = defineEmits<{
  //   (event: "update", value: string): void;
  // }>();

  const emit = defineEmits<{
    hidden: []
    update: [value: any] // With payload
  }>()

  watch(model, newVal => {
    if (newVal) {
      emit('update', newVal)
    }
  })
</script>

<template>
  <div class="input">
    <select v-model="model">
      <option value="all">{{ safeT('all') }}</option>
      <option v-for="item in props.options" :key="item" :value="item">
        {{ safeT(item) }}
      </option>
    </select>
  </div>
</template>

<style scoped>
  .input {
    direction: rtl;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: start;
  }

  .input select {
    font-size: 16px;
    padding: 10px;
    color: var(--mainColor);
    appearance: none;
    background-image: url('arrow-down.svg');
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 16px;

    width: 95%;
    background-color: var(--textColor);
    border: none;
    border-bottom: var(--mainColor) 1px solid;
    height: 30px;
    outline: none;
    margin: 5px !important;
  }

  option {
    background-color: var(--scColor);
    color: var(--mainColor);
    font-size: 12px;
    padding: 0px 5px !important;
    text-align: center;
  }

  option:hover {
    color: var(--scColor);
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));
  }
</style>
