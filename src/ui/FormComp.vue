<script setup lang="ts">
  import ButtonComp from './ButtonComp.vue'
  import { safeT } from '@/i18n/safet'
  interface Props {
    title: string
    do: () => void
    hidden: () => void
    loading?: boolean
    disabled?: boolean
    compact?: boolean
  }
  const props = withDefaults(defineProps<Props>(), {
    loading: false,
    disabled: false,
    compact: false,
  })

  const emit = defineEmits<{
    close: []
    submit: []
  }>()
  // إغلاق بالنقر خارج النموذج
  const closeOnBackdrop = (event: MouseEvent) => {
    if ((event.target as HTMLElement).classList.contains('Membrane')) {
      handleClose()
    }
  }

  const handleClose = () => {
    if (!props.loading) {
      emit('close')
      props.hidden()
    }
  }

  const handleSubmit = () => {
    if (!props.loading && !props.disabled) {
      emit('submit')
      props.do()
    }
  }
</script>

<template>
  <div class="Membrane" @click="closeOnBackdrop"></div>

  <div
    class="formComp"
    :class="{ compact: props.compact }"
    role="dialog"
    aria-modal="true"
    :aria-label="safeT(title)"
  >
    <div class="form-header">
      <h3>{{ safeT(title) }}</h3>
      <button
        class="close-btn"
        @click="handleClose"
        :aria-label="safeT('close')"
        :disabled="loading"
      >
        <span class="material-icons-round">close</span>
      </button>
    </div>

    <div class="form-body">
      <div class="form-content">
        <slot />
      </div>

      <div class="form-actions">
        <ButtonComp
          :do="handleSubmit"
          :title="loading ? 'sending' : 'send'"
          :icon="loading ? 'hourglass_empty' : 'send'"
          :loading="loading"
          :disabled="disabled || loading"
          :compact="props.compact"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
  .Membrane {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: var(--l2, 1000);
    backdrop-filter: blur(2px);
    animation: fadeIn 0.2s ease-in-out;
  }

  .formComp {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: var(--scColor);
    border-radius: var(--br1);
    box-shadow: var(
      --shadow-xl,
      0 20px 25px -5px rgba(0, 0, 0, 0.1),
      0 10px 10px -5px rgba(0, 0, 0, 0.04)
    );
    width: max-content !important;
    min-width: 400px;
    max-width: 90%;
    max-height: 85vh;
    overflow: hidden;
    z-index: var(--l3, 1001);
    animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    flex-direction: column;
  }

  .formComp.compact {
    max-width: 380px;
  }

  .form-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.25rem 0.5rem;
    border-bottom: 1px solid var(--borderColor, #e5e7eb);
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));
    flex-shrink: 0;
  }

  .form-header h3 {
    margin: 0;
    color: white;
    font-size: 1.25rem;
    font-weight: 600;
    line-height: 1.4;
  }

  .close-btn {
    background: none;
    border: none;
    padding: 0.5rem;
    border-radius: var(--br1);
    cursor: pointer;
    transition: all 0.2s ease-in-out;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--textSecondary, #6b7280);
    min-width: 40px;
    min-height: 40px;
  }

  .close-btn:hover:not(:disabled) {
    background-color: var(--hoverColor, #f3f4f6);
    color: var(--textPrimary, #374151);
  }

  .close-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .close-btn:focus-visible {
    outline: 2px solid var(--primaryColor, #3b82f6);
    outline-offset: 2px;
  }

  .form-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .form-content {
    flex: 1;
    padding: 1.5rem;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  /* تخطيط مرن للعناصر الداخلية */
  .form-content ::v-deep(.form-section) {
    margin-bottom: 0;
  }

  .form-content ::v-deep(.form-row) {
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
  }

  .form-content ::v-deep(.form-group) {
    flex: 1;
    min-width: 0;
  }

  .form-content ::v-deep(.form-field) {
    width: 100%;
    margin-bottom: 0;
  }

  /* تخطيط متجاوب للعناصر */
  .form-content ::v-deep(.auto-grid) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 0.75rem;
  }

  .form-content ::v-deep(.two-columns) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }

  .form-actions {
    padding: 1.25rem 1.5rem;
    border-top: 1px solid var(--borderColor, #f1f5f9);
    background-color: var(--scColor, #ffffff);
    flex-shrink: 0;
  }

  .center {
    display: flex;
    justify-content: center;
  }

  /* Animations */
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translate(-50%, -48%) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  }

  /* Scrollbar Styling */
  .form-content::-webkit-scrollbar {
    width: 6px;
  }

  .form-content::-webkit-scrollbar-track {
    background: var(--scrollbarTrack, #f1f5f9);
    border-radius: var(--br1);
  }

  .form-content::-webkit-scrollbar-thumb {
    background: var(--scrollbarThumb, #cbd5e1);
    border-radius: var(--br1);
  }

  .form-content::-webkit-scrollbar-thumb:hover {
    background: var(--scrollbarThumbHover, #94a3b8);
  }

  /* Responsive Design */
  @media (max-width: 480px) {
    .formComp {
      width: 95%;
      max-height: 90vh;
      border-radius: var(--br2);
    }

    .formComp.compact {
      max-width: 350px;
    }

    .form-header {
      padding: 1rem 1.25rem;
    }

    .form-content {
      padding: 1.25rem;
      gap: 0.875rem;
    }

    .form-actions {
      padding: 1rem 1.25rem;
    }

    .form-header h3 {
      font-size: 1.125rem;
    }

    /* تحسين التخطيط في الشاشات الصغيرة */
    .form-content ::v-deep(.form-row) {
      flex-direction: column;
      gap: 0.875rem;
    }

    .form-content ::v-deep(.two-columns) {
      grid-template-columns: 1fr;
      gap: 0.875rem;
    }

    .form-content ::v-deep(.auto-grid) {
      grid-template-columns: 1fr;
      gap: 0.875rem;
    }
  }

  @media (max-width: 360px) {
    .formComp {
      width: 98%;
      margin: 0.5rem;
    }

    .form-header {
      padding: 0.875rem 1rem;
    }

    .form-content {
      padding: 1rem;
      gap: 0.75rem;
    }

    .form-actions {
      padding: 0.875rem 1rem;
    }
  }

  /* Reduced Motion Support */
  @media (prefers-reduced-motion: reduce) {
    .Membrane,
    .formComp,
    .close-btn {
      animation: none;
      transition: none;
    }
  }

  /* High Contrast Support */
  @media (prefers-contrast: high) {
    .Membrane {
      background-color: rgba(0, 0, 0, 0.8);
    }

    .formComp {
      border: 2px solid currentColor;
    }

    .form-header {
      border-bottom-width: 2px;
    }

    .form-actions {
      border-top-width: 2px;
    }
  }

  /* تحسينات للأجهزة التي تدعم اللمس */
  @media (hover: none) and (pointer: coarse) {
    .close-btn {
      min-width: 44px;
      min-height: 44px;
    }

    .close-btn:hover {
      background-color: transparent;
    }

    .close-btn:active {
      background-color: var(--hoverColor, #f3f4f6);
    }
  }
</style>
