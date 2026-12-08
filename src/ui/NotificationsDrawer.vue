<script lang="ts" setup>
  import { computed, ref, onMounted, onUnmounted } from 'vue'
  import { formatDistanceToNow } from 'date-fns'
  import { ar } from 'date-fns/locale'
  import { safeT } from '@/i18n/safet'

  interface Notification {
    [key: string]: any
  }
  interface Props {
    notifications: Notification[]

    titleKey?: string

    /** مفتاح النص/المحتوى (افتراضي: body) */
    bodyKey?: string

    /** مفتاح التاريخ (افتراضي: date) - يجب أن يكون Date أو string قابل للتحويل إلى Date */
    dateKey?: string

    /** عنوان الصندوق */
    drawerTitle?: string

    /** هل يُغلق عند الضغط على الخلفية؟ */
    closeOnBackdrop?: boolean

    /** منع الإغلاق بمفتاح Escape أو زر الرجوع في الموبايل */
    preventEscape?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    titleKey: 'title',
    bodyKey: 'body',
    dateKey: 'date',
    drawerTitle: 'الإشعارات',
    closeOnBackdrop: true,
    preventEscape: false,
  })

  const show = defineModel<boolean>('show', { default: false })
  const isVisible = ref(false)

  const formattedNotifications = computed(() => {
    return props.notifications.map(notif => {
      const dateValue = notif[props.dateKey]
      let formattedDate = ''

      if (dateValue) {
        const date = dateValue instanceof Date ? dateValue : new Date(dateValue)
        if (!isNaN(date.getTime())) {
          formattedDate = formatDistanceToNow(date, {
            addSuffix: true,
            locale: ar,
          })
        }
      }

      return {
        title: notif[props.titleKey] || '',
        body: notif[props.bodyKey] || '',
        date: formattedDate,
        rawDate: dateValue,
      }
    })
  })

  const handleClose = () => {
    isVisible.value = false
    setTimeout(() => {
      show.value = false
    }, 300)
  }

  const handleBackdropClick = (e: MouseEvent) => {
    if (props.closeOnBackdrop && e.target === e.currentTarget) {
      handleClose()
    }
  }

  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !props.preventEscape) {
      handleClose()
    }
  }

  onMounted(() => {
    if (show.value) {
      requestAnimationFrame(() => {
        isVisible.value = true
      })
    }
    document.body.style.overflow = 'hidden'
  })

  onUnmounted(() => {
    document.body.style.overflow = ''
  })

  defineExpose({
    close: handleClose,
    open: () => {
      show.value = true
      requestAnimationFrame(() => {
        isVisible.value = true
      })
    },
  })
</script>

<template>
  <Teleport to="body">
    <transition name="drawer-overlay">
      <div
        v-if="show"
        class="drawer-overlay"
        @click="handleBackdropClick"
        @keydown="handleKeydown"
        tabindex="-1"
      >
        <transition name="drawer-slide">
          <div
            v-if="isVisible"
            class="drawer-container"
            role="dialog"
            aria-modal="true"
            :aria-label="safeT(drawerTitle)"
          >
            <header class="drawer-header">
              <div class="header-content">
                <button
                  class="close-button icon-close"
                  @click="handleClose"
                  aria-label="إغلاق"
                  title="إغلاق"
                >
                  <span class="material-icons-round">close</span>
                </button>

                <div class="title-content">
                  <h1 class="drawer-title">{{ safeT(drawerTitle) }}</h1>
                  <span class="notifications-count" v-if="notifications.length > 0">
                    {{ notifications.length }}
                  </span>
                </div>

                <div class="header-spacer"></div>
              </div>
            </header>

            <main class="drawer-content">
              <div class="notifications-list">
                <div v-if="notifications.length === 0" class="empty-state">
                  <span class="material-icons-round empty-icon">notifications_none</span>
                  <p>{{ safeT('no_notifications') }}</p>
                </div>

                <div
                  v-else
                  v-for="(notif, index) in formattedNotifications"
                  :key="index"
                  class="notification-item"
                >
                  <div class="notification-header">
                    <h3 class="notification-title">{{ notif.title }}</h3>
                    <span class="notification-time">{{ notif.date }}</span>
                  </div>
                  <p class="notification-body">{{ notif.body }}</p>
                </div>
              </div>
            </main>
          </div>
        </transition>
      </div>
    </transition>
  </Teleport>
</template>

<style scoped>
  .drawer-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
    z-index: 1000;
  }

  .drawer-container {
    position: absolute;
    top: 0;
    right: 0;
    width: 420px;
    max-width: 90vw;
    height: 100%;
    background: var(--background, #ffffff);
    display: flex;
    flex-direction: column;
    box-shadow: -8px 0 25px rgba(0, 0, 0, 0.15);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .drawer-header {
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));
    color: #fff;
    padding: 0;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    flex-shrink: 0;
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
    justify-content: center;
    width: 44px;
    height: 44px;
    border: none;
    background: rgba(255, 255, 255, 0.1);
    color: inherit;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.2s ease;
    backdrop-filter: blur(10px);
  }

  .close-button:hover {
    background: rgba(255, 255, 255, 0.2);
  }

  .title-content {
    flex: 1;
    text-align: center;
    position: relative;
  }

  .drawer-title {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
  }

  .notifications-count {
    position: absolute;
    left: -10px;
    top: 50%;
    transform: translateY(-50%);
    background: #ff4444;
    color: white;
    font-size: 0.75rem;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
  }

  .header-spacer {
    width: 44px;
    height: 44px;
  }

  .drawer-content {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .notifications-list {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #666;
    font-size: 1.1rem;
  }

  .empty-icon {
    font-size: 64px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  .notification-item {
    background: var(--card-bg, #f9fafb);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 12px;
    border-left: 4px solid var(--mainColor);
    transition: all 0.2s ease;
  }

  .notification-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  .notification-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 8px;
  }

  .notification-title {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--text-primary, #111);
    flex: 1;
  }

  .notification-time {
    font-size: 0.85rem;
    color: #666;
    white-space: nowrap;
    margin-left: 12px;
  }

  .notification-body {
    margin: 0;
    color: #444;
    line-height: 1.5;
    font-size: 0.95rem;
  }

  /* Transitions */
  .drawer-overlay-enter-active,
  .drawer-overlay-leave-active {
    transition: opacity 0.3s ease;
  }

  .drawer-overlay-enter-from,
  .drawer-overlay-leave-to {
    opacity: 0;
  }

  .drawer-slide-enter-active {
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .drawer-slide-leave-active {
    transition: transform 0.25s ease;
  }

  .drawer-slide-enter-from,
  .drawer-slide-leave-to {
    transform: translateX(100%);
  }

  /* Responsive */
  @media (max-width: 768px) {
    .drawer-container {
      width: 100vw;
      max-width: 100vw;
    }
  }
</style>
