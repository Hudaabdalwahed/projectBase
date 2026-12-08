<script lang="ts" setup>
  import { ref, computed } from 'vue'
  import NotificationsDrawer from './NotificationsDrawer.vue' // تأكد من المسار الصحيح

  interface Notification {
    [key: string]: any
  }

  interface Props {
    /** مصفوفة الإشعارات */
    notifications: Notification[]

    /** مفتاح العنوان */
    titleKey?: string

    /** مفتاح النص */
    bodyKey?: string

    /** مفتاح التاريخ */
    dateKey?: string

    /** عنوان الصندوق */
    drawerTitle?: string

    /** عدد الإشعارات غير المقروءة (اختياري - إذا ما مررته بنحسبه من الطول) */
    unreadCount?: number

    /** موقع الأيقونة: top-right (افتراضي), top-left, bottom-right, bottom-left */
    position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
  }

  const props = withDefaults(defineProps<Props>(), {
    titleKey: 'title',
    bodyKey: 'body',
    dateKey: 'date',
    drawerTitle: 'الإشعارات',
    unreadCount: undefined,
    position: 'top-right',
  })

  const showDrawer = ref(false)

  const actualUnreadCount = computed(() => {
    return props.unreadCount !== undefined ? props.unreadCount : props.notifications.length
  })

  const toggleDrawer = () => {
    showDrawer.value = !showDrawer.value
  }

  const positionClasses = computed(() => {
    switch (props.position) {
      case 'top-left':
        return 'top-4 left-4'
      case 'bottom-right':
        return 'bottom-4 right-4'
      case 'bottom-left':
        return 'bottom-4 left-4'
      case 'top-right':
      default:
        return 'top-4 right-4'
    }
  })
</script>

<template>
  <!-- أيقونة الجرس الثابتة -->
  <div class="notifications-bell-wrapper" :class="positionClasses">
    <button class="bell-button" @click="toggleDrawer" aria-label="الإشعارات" title="الإشعارات">
      <span class="material-icons-round bell-icon">notifications</span>

      <!-- Badge عدد الإشعارات -->
      <span v-if="actualUnreadCount > 0" class="badge">
        {{ actualUnreadCount > 99 ? '99+' : actualUnreadCount }}
      </span>
    </button>
  </div>

  <!-- صندوق الإشعارات (Drawer) -->
  <NotificationsDrawer
    v-model:show="showDrawer"
    :notifications="notifications"
    :title-key="titleKey"
    :body-key="bodyKey"
    :date-key="dateKey"
    :drawer-title="drawerTitle"
  />
</template>

<style scoped>
  .notifications-bell-wrapper {
    position: fixed;
    z-index: 9999; /* فوق كل شيء تقريباً */
    pointer-events: none; /* عشان ما يمنع التفاعل مع العناصر تحتها */
  }

  .bell-button {
    pointer-events: all; /* بس الزر يتفاعل */
    width: 56px;
    height: 56px;
    background: var(--mainColor, #3b82f6);
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    cursor: pointer;
    backdrop-filter: blur(10px);
    position: relative;
  }

  .bell-button:hover {
    transform: scale(1.1);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  }

  .bell-button:active {
    transform: scale(0.95);
  }

  .bell-icon {
    font-size: 28px;
    animation: ring 2s infinite ease-in-out;
  }

  @keyframes ring {
    0%,
    100% {
      transform: rotate(0);
    }
    10% {
      transform: rotate(15deg);
    }
    20% {
      transform: rotate(-10deg);
    }
    30% {
      transform: rotate(10deg);
    }
    40% {
      transform: rotate(-5deg);
    }
    50% {
      transform: rotate(5deg);
    }
    60% {
      transform: rotate(0);
    }
  }

  /* إيقاف التحريك إذا ما في إشعارات جديدة */
  .bell-button .bell-icon {
    animation: none;
  }

  .bell-button:has(+ .badge) .bell-icon,
  .bell-button .badge ~ .bell-icon {
    animation: ring 2s infinite ease-in-out;
  }

  .badge {
    position: absolute;
    top: -6px;
    right: -6px;
    background: #ff4444;
    color: white;
    font-size: 0.75rem;
    font-weight: bold;
    min-width: 20px;
    height: 20px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid white;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  }

  /* للموبايل */
  @media (max-width: 768px) {
    .bell-button {
      width: 50px;
      height: 50px;
    }
    .bell-icon {
      font-size: 26px;
    }
    .notifications-bell-wrapper {
      top: 12px !important;
      right: 12px !important;
      left: auto !important;
      bottom: auto !important;
    }
  }
</style>
