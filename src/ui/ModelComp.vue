<script lang="ts" setup>
  import { safeT } from '@/i18n/safet'
  import { ref, computed } from 'vue'
  interface Props {
    title: string
    hidden: () => void
    width?: string
    closeOnBackdrop?: boolean
    preventEscape?: boolean
    userType?: 'mobile' | 'desktop' | 'auto'
  }
  const props = withDefaults(defineProps<Props>(), {
    width: '100vw',
    closeOnBackdrop: true,
    preventEscape: false,
    userType: 'auto',
  })

  const show = defineModel<boolean>({ default: true })
  const isVisible = ref(false)
  const detectedUserType = ref<'mobile' | 'desktop'>('desktop')

  const closeIcon = computed(() => {
    if (props.userType === 'auto') {
      return detectedUserType.value === 'mobile' ? 'arrow_back' : 'close'
    }
    return props.userType === 'mobile' ? 'arrow_back' : 'close'
  })

  const closeAriaLabel = computed(() =>
    closeIcon.value === 'arrow_back' ? safeT('go_back') : safeT('close')
  )
  const closeTitle = computed(() => (closeIcon.value === 'arrow_back' ? 'رجوع' : 'إغلاق'))

  // const detectUserDevice = () => {
  //   const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
  //     navigator.userAgent
  //   );
  //   detectedUserType.value = isMobile ? 'mobile' : 'desktop';
  // };

  const handleClose = () => {
    isVisible.value = false
    setTimeout(() => {
      props.hidden()
    }, 300)
  }

  const handleBackdropClick = (event: MouseEvent) => {
    if (props.closeOnBackdrop && event.target === event.currentTarget) handleClose()
  }

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !props.preventEscape) handleClose()
  }

  defineExpose({
    close: handleClose,
    show: () => {
      isVisible.value = true
      show.value = true
    },
    hide: handleClose,
    getUserType: () => detectedUserType.value,
  })
</script>

<template>
  <Teleport to="body">
    <transition name="model-overlay">
      <div v-if="show" class="model-overlay" @click="handleBackdropClick" @keydown="handleKeydown">
        <transition name="model-slide">
          <div
            v-if="isVisible"
            class="model-container"
            :class="[`user-${detectedUserType}`]"
            :style="{
              width: props.width,
              transform: isVisible ? 'translateX(0)' : 'translateX(-100%)',
            }"
            role="dialog"
            aria-modal="true"
            :aria-label="safeT(title)"
          >
            <header class="model-header">
              <div class="header-content">
                <button
                  class="close-button"
                  :class="`icon-${closeIcon}`"
                  @click="handleClose"
                  :aria-label="closeAriaLabel"
                  :title="closeTitle"
                >
                  <span class="material-icons-round" aria-hidden="true">
                    {{ closeIcon }}
                  </span>
                  <span class="button-text" v-if="closeIcon === 'arrow_back'"> رجوع </span>
                </button>

                <div class="title-content">
                  <h1 class="model-title">{{ safeT(title) }}</h1>
                </div>

                <div class="header-spacer"></div>
              </div>
            </header>

            <main class="model-content">
              <div class="content-scroller">
                <slot />
              </div>
            </main>

            <footer v-if="$slots.footer" class="model-footer">
              <slot name="footer" />
            </footer>
          </div>
        </transition>
      </div>
    </transition>
  </Teleport>
</template>

<style scoped>
  .model-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
    z-index: 1000;
    background-color: var(--scColor);
  }

  .model-container {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .model-header {
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));
    color: #fff;
    padding: 0;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    position: relative;
    z-index: 10;
    overflow: hidden;
  }

  .header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.25rem;
    gap: 1rem;
    min-height: 64px;
  }

  .close-button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    border: none;
    background: rgba(255, 255, 255, 0.1);
    color: inherit;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.2s ease;
    backdrop-filter: blur(10px);
    flex-shrink: 0;
    min-height: 44px;
    min-width: 40px;
    display: flex;
    justify-content: center;
  }

  .close-button:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: translateY(-1px);
  }
  .close-button:active {
    transform: translateY(0);
  }

  .title-content {
    flex: 1;
    display: flex;
    justify-content: center;
  }
  .model-title {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
    text-align: center;
    color: inherit;
  }
  .header-spacer {
    width: 44px;
    height: 44px;
    visibility: hidden;
  }

  .model-content {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    overflow: auto;
    height: 100%;
  }

  .content-scroller {
    flex: 1 1 auto;
    overflow-y: auto;
    padding: 15px;
    scrollbar-width: thin;
    scrollbar-color: var(--mainColor, #3b82f6) var(--scrollbar-track, #f1f5f9);
    height: 100%;
  }

  .content-scroller::-webkit-scrollbar {
    width: 6px;
  }
  .content-scroller::-webkit-scrollbar-track {
    background: var(--scrollbar-track, #f1f5f9);
    border-radius: 0.5rem;
  }
  .content-scroller::-webkit-scrollbar-thumb {
    background: var(--mainColor, #3b82f6);
    border-radius: 0.5rem;
  }
  .content-scroller::-webkit-scrollbar-thumb:hover {
    background: var(--mainColor-dark, #1e40af);
  }

  .model-footer {
    background: #fff;
    border-top: 1px solid #e5e7eb;
    padding: 1rem 1.5rem;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  }

  .model-overlay-enter-active,
  .model-overlay-leave-active {
    transition: opacity 0.3s ease;
  }
  .model-overlay-enter-from,
  .model-overlay-leave-to {
    opacity: 0;
  }
  .model-slide-enter-active {
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .model-slide-leave-active {
    transition: transform 0.25s cubic-bezier(0.4, 0, 1, 1);
  }
  .model-slide-enter-from,
  .model-slide-leave-to {
    transform: translateX(-100%);
  }

  @media (max-width: 768px) {
    .model-container {
      width: 100vw !important;
    }
    .header-content {
      padding: 0.875rem 1rem;
      min-height: 56px;
    }
    .model-title {
      font-size: 1.125rem;
    }
    .close-button {
      min-height: 40px;
    }
    .content-scroller {
      padding: 15px 10px;
    }
    .button-text {
      font-size: 0.8rem;
    }
  }

  @media (max-width: 480px) {
    .header-content {
      padding: 0.75rem 0.875rem;
    }
    .content-scroller {
      padding: 10px 8px;
    }
    .model-footer {
      padding: 0.875rem 1rem;
    }
    .button-text {
      display: none;
    }
  }

  .model-container.user-mobile .close-button,
  .model-container.user-desktop .close-button {
    border-radius: 0.5rem;
  }
</style>
