<template>
  <section
    class="form-section"
    :class="{
      'has-error': error,
      'is-collapsible': props.collapsible,
      'is-collapsed': isCollapsed,
    }"
  >
    <div
      v-if="title"
      class="section-header"
      @click="toggleCollapse"
      :class="{ clickable: props.collapsible }"
    >
      <div class="title-container">
        <p class="section-title">
          {{ title }}
          <span v-if="required" class="required-asterisk" aria-hidden="true">*</span>
        </p>
        <p v-if="props.required" class="required-text">
          {{ $t('required') }}
        </p>
      </div>

      <button
        v-if="props.collapsible"
        class="collapse-btn"
        :aria-label="isCollapsed ? $t('expand_section') : $t('collapse_section')"
        :aria-expanded="!isCollapsed"
      >
        <span class="collapse-icon" :class="{ collapsed: isCollapsed }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M12 10L8 6L4 10" stroke="currentColor" stroke-width="2" fill="none" />
          </svg>
        </span>
      </button>
    </div>

    <transition name="slide-fade">
      <div v-if="!isCollapsed">
        <p v-if="description" class="section-description" :id="`description-${_uid}`">
          {{ description }}
        </p>

        <div class="form-fields">
          <slot></slot>
        </div>

        <div v-if="error" class="section-error" role="alert" aria-live="polite">
          <span class="error-icon">⚠</span>
          {{ error }}
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup>
  import { ref, computed, onMounted } from 'vue'

  const props = defineProps({
    title: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    required: {
      type: Boolean,
      default: false,
    },
    error: {
      type: String,
      default: '',
    },
    collapsible: {
      type: Boolean,
      default: false,
    },
    startCollapsed: {
      type: Boolean,
      default: false,
    },
    sectionId: {
      type: String,
      default: '',
    },
  })

  const emit = defineEmits(['toggle', 'collapse', 'expand'])

  const isCollapsed = ref(props.startCollapsed)

  const sectionId = computed(
    () => props.sectionId || `form-section-${Math.random().toString(36).substr(2, 9)}`
  )

  const toggleCollapse = () => {
    if (!props.collapsible) return

    isCollapsed.value = !isCollapsed.value

    emit('toggle', isCollapsed.value)

    if (isCollapsed.value) {
      emit('collapse')
    } else {
      emit('expand')
    }
  }

  const collapse = () => {
    if (props.collapsible && !isCollapsed.value) {
      isCollapsed.value = true
      emit('collapse')
    }
  }

  const expand = () => {
    if (props.collapsible && isCollapsed.value) {
      isCollapsed.value = false
      emit('expand')
    }
  }

  // تعريف الدوال للاستخدام من الخارج
  defineExpose({
    collapse,
    expand,
    toggle: toggleCollapse,
    isCollapsed,
  })

  onMounted(() => {
    // إضافة إمكانية الوصول باللوحة المفاتيح
    const handleKeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        toggleCollapse()
      }
    }

    if (props.collapsible) {
      const header = document.querySelector(`#${sectionId.value} .section-header`)
      if (header) {
        header.addEventListener('keydown', handleKeydown)
      }
    }
  })
</script>

<style scoped>
  .form-section {
    padding: 1.5rem !important;
    border-radius: var(--br1);
    background-color: var(--scColor, #ffffff);
    box-shadow: var(--shadow-md);
    border-right: 4px solid var(--mainColor, #3b82f6);
    text-align: right;
    direction: rtl;
    width: 100%;
    margin: 0 auto 1.2rem;
    transition: var(--transition, all 0.3s ease);
    position: relative;
  }

  .form-section.has-error {
    border-right-color: var(--therColor, #ef4444);
    background-color: var(--error-bg, #fef2f2);
  }

  .form-section.is-collapsible {
    cursor: default;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 0.5rem;
    padding: 0;
    min-height: auto;
  }

  .section-header.clickable {
    cursor: pointer;
  }

  .section-header.clickable:hover {
    background-color: var(--hover-color, #f8fafc);
    border-radius: var(--br1);
  }

  .title-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .section-title {
    margin: 0;
    color: var(--mainColor, #1f2937);
    font-size: 1.125rem;
    font-weight: 600;
    line-height: 1.4;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .required-asterisk {
    color: var(--therColor, #ef4444);
    font-weight: bold;
    font-size: 1.25rem;
    line-height: 1;
  }

  .required-text {
    margin: 0;
    color: var(--text-secondary, #6b7280);
    font-size: 0.875rem;
    font-weight: 400;
  }

  .collapse-btn {
    background: none;
    border: none;
    padding: 0.5rem !important;
    border-radius: var(--br1);
    cursor: pointer;
    transition: var(--transition, all 0.2s ease);
    color: var(--text-secondary, #6b7280);
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 2rem;
    min-height: 2rem;
  }

  .collapse-btn:hover {
    background-color: var(--hover-color, #f3f4f6);
    color: var(--text-primary, #374151);
  }

  .collapse-btn:focus-visible {
    outline: 2px solid var(--mainColor, #3b82f6);
    outline-offset: 2px;
  }

  .collapse-icon {
    transition: var(--transition, all 0.3s ease);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .collapse-icon.collapsed {
    transform: rotate(180deg);
  }

  .section-description {
    margin: 0 0 1.5rem 0;
    color: var(--text-secondary, #6b7280);
    font-size: 0.95rem;
    line-height: 1.6;
    padding: 0.5rem 0 !important;
  }

  .form-fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
    align-items: start;
  }

  .section-error {
    margin-top: 1rem;
    color: var(--therColor, #ef4444);
    font-size: 0.9rem;
    font-weight: 500;
    padding: 0.75rem;
    background-color: var(--error-light, #fef2f2);
    border: 1px solid var(--error-border, #fecaca);
    border-radius: var(--br1);
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .error-icon {
    font-size: 1rem;
    flex-shrink: 0;
  }

  /* Animations */
  .slide-fade-enter-active,
  .slide-fade-leave-active {
    transition: all 0.3s ease;
  }

  .slide-fade-enter-from {
    opacity: 0;
    transform: translateY(-10px);
  }

  .slide-fade-leave-to {
    opacity: 0;
    transform: translateY(-10px);
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .form-section {
      padding: 1.25rem;
      margin-bottom: 1rem;
    }

    .form-fields {
      grid-template-columns: 1fr;
      gap: 0.875rem;
    }

    .section-header {
      flex-direction: row;
      align-items: center;
    }

    .section-title {
      font-size: 1rem;
    }
  }

  @media (max-width: 480px) {
    .form-section {
      padding: 1rem;
      border-radius: var(--br1);
    }
  }

  /* Reduced Motion Support */
  @media (prefers-reduced-motion: reduce) {
    .form-section,
    .collapse-btn,
    .collapse-icon,
    .slide-fade-enter-active,
    .slide-fade-leave-active {
      transition: none;
    }
  }

  /* High Contrast Support */
  @media (prefers-contrast: high) {
    .form-section {
      border-width: 2px;
    }

    .section-error {
      border-width: 2px;
    }
  }
</style>
