<script setup lang="ts">
  import { useToastStore } from '@/composables/use-toast'

  const toast = useToastStore()
</script>

<template>
  <aside v-if="toast.toasts.length" class="app-toasts" aria-live="polite">
    <p v-for="message in toast.toasts" :key="message.id" :data-type="message.type">
      {{ message.message }}
    </p>
  </aside>
</template>

<style scoped>
  .app-toasts {
    position: fixed;
    inset-block-end: 1rem;
    inset-inline-end: 1rem;
    z-index: 10;
    text-align: start;
  }

  p {
    padding: 0.5rem 1rem;
    border-radius: 0.25rem;
    background: Canvas;
    color: CanvasText;
    border: 1px solid currentColor;
    box-shadow: 0 2px 8px #0002;
  }
</style>
