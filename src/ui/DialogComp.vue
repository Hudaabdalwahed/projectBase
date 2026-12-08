<script setup lang="ts">
  import { safeT } from '@/i18n/safet'
  import ButtonComp from './ButtonComp.vue'

  const props = defineProps<{
    title: string
    do: () => void
    hidden: () => void
    type?: 'info' | 'warning' | 'danger' | 'success'
    loading?: boolean
  }>()

  const confirm = () => {
    props.do()
  }
  const handleBackdropClick = (event: MouseEvent) => {
    if (event.target === event.currentTarget) {
      props.hidden()
    }
  }

  const getIcon = () => {
    switch (props.type) {
      case 'warning':
        return 'warning'
      case 'danger':
        return 'error'
      case 'success':
        return 'check_circle'
      case 'info':
      default:
        return 'info'
    }
  }

  const getTypeColor = () => {
    switch (props.type) {
      case 'warning':
        return 'var(--warning-color, #f59e0b)'
      case 'danger':
        return 'var(--error-color, #ef4444)'
      case 'success':
        return 'var(--success-color, #10b981)'
      case 'info':
      default:
        return 'var(--mainColor, #3b82f6)'
    }
  }
</script>

<template>
  <div class="dialog-overlay" @click="handleBackdropClick">
    <div class="dialog-container" :class="[`type-${type || 'info'}`]">
      <!-- الهيدر مع الأيقونة -->
      <div class="dialog-header">
        <div class="header-content">
          <div class="icon-wrapper" :style="{ color: getTypeColor() }">
            <span class="material-icons-round">{{ getIcon() }}</span>
          </div>
          <h2 class="dialog-title">{{ safeT(title) }}</h2>
        </div>
        <button
          class="close-btn"
          @click="props.hidden"
          :aria-label="safeT('close')"
          :disabled="loading"
        >
          <span class="material-icons-round">close</span>
        </button>
      </div>

      <!-- المحتوى -->
      <div class="dialog-content">
        <slot>
          <!-- Slot افتراضي إذا لم يتم توفير محتوى -->
          <p class="default-message">هل أنت متأكد من تنفيذ هذا الإجراء؟</p>
        </slot>
      </div>

      <!-- الأزرار -->
      <div class="dialog-footer">
        <ButtonComp
          :do="props.hidden"
          title="إلغاء"
          variant="secondary"
          :disabled="loading"
          :compact="true"
        />
        <ButtonComp
          :do="confirm"
          title="تأكيد"
          :variant="type === 'danger' ? 'danger' : 'primary'"
          :loading="loading"
          :disabled="loading"
          :compact="true"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
  .dialog-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: var(--l3, 1000);
    padding: 1rem;
    animation: overlayFadeIn 0.2s ease-out;
  }

  .dialog-container {
    background: var(--scColor, #ffffff);
    border-radius: var(--br2);
    box-shadow: var(--shadow-2xl, 0 25px 50px -12px rgba(0, 0, 0, 0.25));
    width: 100%;
    max-width: 420px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    animation: dialogSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid var(--border-color, #e5e7eb);
  }

  /* أنواع الديالوغ المختلفة */
  .dialog-container.type-warning {
    border-top: 4px solid var(--warning-color, #f59e0b);
  }

  .dialog-container.type-danger {
    border-top: 4px solid var(--error-color, #ef4444);
  }

  .dialog-container.type-success {
    border-top: 4px solid var(--success-color, #10b981);
  }

  .dialog-container.type-info {
    border-top: 4px solid var(--mainColor, #3b82f6);
  }

  .dialog-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 1.5rem 1.5rem 1rem 1.5rem;
    gap: 1rem;
  }

  .header-content {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    flex: 1;
  }

  .icon-wrapper {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--bg-secondary, #f8fafc);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 0.25rem;
  }

  .icon-wrapper .material-icons-round {
    font-size: 1.5rem;
  }

  .dialog-title {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
    line-height: 1.4;
    color: var(--text-primary, #1f2937);
    text-align: right;
  }

  .close-btn {
    background: none;
    border: none;
    padding: 0.5rem;
    border-radius: var(--br1);
    cursor: pointer;
    color: var(--text-secondary, #6b7280);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    flex-shrink: 0;
    width: 40px;
    height: 40px;
  }

  .close-btn:hover:not(:disabled) {
    background: var(--hover-color, #f3f4f6);
    color: var(--text-primary, #374151);
  }

  .close-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .close-btn:focus-visible {
    outline: 2px solid var(--mainColor, #3b82f6);
    outline-offset: 2px;
  }

  .dialog-content {
    padding: 0 1.5rem 1.5rem 1.5rem;
    flex: 1;
    overflow-y: auto;
  }

  .default-message {
    margin: 0;
    color: var(--text-secondary, #6b7280);
    font-size: 1rem;
    line-height: 1.6;
    text-align: center;
  }

  .dialog-content ::v-deep(*) {
    color: var(--text-secondary, #6b7280);
    line-height: 1.6;
  }

  .dialog-footer {
    display: flex;
    gap: 0.75rem;
    padding: 1rem 1.5rem 1.5rem 1.5rem;
    border-top: 1px solid var(--border-color, #f1f5f9);
    background: var(--bg-secondary, #f8fafc);
  }

  .dialog-footer ::v-deep(.button-comp) {
    flex: 1;
    min-width: 0;
  }

  /* Animations */
  @keyframes overlayFadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes dialogSlideIn {
    from {
      opacity: 0;
      transform: scale(0.9) translateY(-10px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  /* Responsive Design */
  @media (max-width: 480px) {
    .dialog-overlay {
      padding: 0.5rem;
    }

    .dialog-container {
      max-width: 100%;
      border-radius: var(--br2);
    }

    .dialog-header {
      padding: 1.25rem 1.25rem 0.75rem 1.25rem;
    }

    .dialog-content {
      padding: 0 1.25rem 1.25rem 1.25rem;
    }

    .dialog-footer {
      padding: 1rem 1.25rem 1.25rem 1.25rem;
      flex-direction: column-reverse;
    }

    .dialog-footer ::v-deep(.button-comp) {
      width: 100%;
    }

    .header-content {
      gap: 0.5rem;
    }

    .icon-wrapper {
      width: 36px;
      height: 36px;
    }

    .icon-wrapper .material-icons-round {
      font-size: 1.25rem;
    }

    .dialog-title {
      font-size: 1.125rem;
    }
  }

  @media (max-width: 360px) {
    .dialog-header {
      padding: 1rem 1rem 0.5rem 1rem;
    }

    .dialog-content {
      padding: 0 1rem 1rem 1rem;
    }

    .dialog-footer {
      padding: 0.75rem 1rem 1rem 1rem;
    }
  }

  /* Reduced Motion Support */
  @media (prefers-reduced-motion: reduce) {
    .dialog-overlay,
    .dialog-container,
    .close-btn {
      animation: none;
    }
  }

  /* High Contrast Support */
  @media (prefers-contrast: high) {
    .dialog-container {
      border-width: 2px;
    }

    .dialog-footer {
      border-top-width: 2px;
    }

    .close-btn:focus-visible {
      outline-width: 3px;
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
      background-color: var(--hover-color, #f3f4f6);
    }
  }
</style>
