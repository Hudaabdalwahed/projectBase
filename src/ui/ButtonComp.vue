<script setup lang="ts">
  import { safeT } from '@/i18n/safet'
  import { computed } from 'vue'

  const props = withDefaults(
    defineProps<{
      title?: string
      do: () => void
      type?: 'primary' | 'secondary' | 'danger'
      disabled?: boolean
      icon?: string
    }>(),
    {
      type: 'primary',
      disabled: false,
    }
  )

  const buttonClasses = computed(() => [
    'button',
    `button-${props.type}`,
    { 'button-disabled': props.disabled },
  ])
</script>

<template>
  <button @click.prevent="props.do" :class="buttonClasses" :disabled="props.disabled">
    <span v-if="props.icon" class="material-icons-round button-icon">
      {{ props.icon }}
    </span>
    {{ safeT(props.title ?? '') }}
  </button>
</template>

<style scoped>
  .button {
    padding: 6px 15px !important;
    border-radius: var(--br1);
    border: 2px solid transparent;
    margin: 5px !important;
    cursor: pointer;
    font-weight: 600;
    font-size: 17px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    transition: var(--transition);
    min-width: 120px;
  }

  .button-primary {
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));

    color: var(--scColor);
    border-color: var(--mainColor);
  }

  .button-primary:hover:not(:disabled) {
    background-color: var(--therDarkColor);
    transform: translateY(-2px);
    box-shadow: var(--shadow-sm);
  }

  .button-secondary {
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));

    color: var(--scColor);
    border-color: var(--mainColor);
  }

  .button-secondary:hover:not(:disabled) {
    background-color: var(--therDarkColor);
  }

  .button-danger {
    background-color: var(--dangerColor);
    color: var(--scColor);
    border-color: var(--dangerColor);
  }

  .button-danger:hover:not(:disabled) {
    background-color: var(--textColor);
    opacity: 0.9;
  }

  .button-disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .button-icon {
    font-size: 20px;
  }

  @media (max-width: 480px) {
    .button {
      padding: 6px 12px !important;
      font-size: 12px;
      min-width: 100px;
    }
  }
</style>
