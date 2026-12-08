<script setup lang="ts">
  import { safeT } from '@/i18n/safet'
  import TreeNode from './TreeNode.vue'
  import { computed, ref } from 'vue'

  const props = defineProps<{
    title: string
    data?: Object
    excludedKeys?: string[]
    hidden: () => void
  }>()

  const isFullscreen = ref(false)
  const filteredProperties = computed(() =>
    props.data
      ? Object.fromEntries(
          Object.entries(props.data).filter(([key]) => !props.excludedKeys?.includes(key))
        )
      : {}
  )

  const toggleFullscreen = () => {
    isFullscreen.value = !isFullscreen.value
  }
</script>

<template>
  <div class="overlay-bg" @click="props.hidden"></div>
  <div class="modal-container" :class="{ fullscreen: isFullscreen }" @click.stop>
    <div class="modal-header-bar">
      <div class="modal-header-content">
        <div class="modal-title-section">
          <div class="modal-icon-wrapper">
            <span class="material-icons-round">dataset</span>
          </div>
          <h2 class="modal-title-text">{{ safeT(props.title) }}</h2>
        </div>

        <div class="modal-actions">
          <button
            class="btn-action"
            @click="toggleFullscreen"
            :title="isFullscreen ? 'تصغير' : 'تكبير'"
          >
            <span class="material-icons-round">
              {{ isFullscreen ? 'fullscreen_exit' : 'open_in_full' }}
            </span>
          </button>

          <button class="btn-action btn-close" @click="props.hidden" title="إغلاق">
            <span class="material-icons-round">close</span>
          </button>
        </div>
      </div>

      <div class="modal-stats" v-if="props.data">
        <div class="modal-stat-item">
          <span class="modal-stat-icon material-icons-round">category</span>
          <span class="modal-stat-value">
            {{ Object.keys(filteredProperties).length }}
          </span>
          <span class="modal-stat-label">خاصية</span>
        </div>
      </div>
    </div>

    <div class="modal-body">
      <div class="modal-body-wrapper">
        <div v-if="props.data" class="tree-view-wrapper">
          <div class="tree-content">
            <TreeNode :node="filteredProperties" :excluded-keys="props.excludedKeys ?? []" />
          </div>
        </div>

        <div class="modal-slot-content" v-if="$slots.default">
          <hr class="modal-divider" />
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  /* Overlay */
  .overlay-bg {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(8px);
    z-index: var(--l2);
    animation: fadeIn 0.3s ease;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .modal-container {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 85vw;
    height: 70vh;
    max-width: 600px;
    background: var(--scColor);
    border-radius: var(--br1);
    box-shadow:
      0 25px 50px rgba(0, 0, 0, 0.25),
      0 8px 24px rgba(0, 0, 0, 0.15);
    z-index: var(--l3);
    display: flex;
    flex-direction: column;
    overflow: auto;
    scrollbar-width: none;
    animation: modalSlideIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: translate(-50%, -48%) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
  }

  .modal-container.fullscreen {
    width: 98vw;
    height: 98vh;
    max-width: 98vw;

    overflow: auto;
  }

  /* Header */
  .modal-header-bar {
    background: linear-gradient(135deg, var(--mainColor), var(--therDarkColor));
    color: white;
  }

  .modal-header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px;
  }

  .modal-title-section {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .modal-icon-wrapper {
    width: 48px;
    height: 48px;
    background: rgba(255, 255, 255, 0.15);
    border-radius: var(--br1);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .modal-title-text {
    margin: 0;
    font-weight: 700;
    max-width: 70vw;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Actions */
  .modal-actions {
    display: flex;
    gap: 4px;
  }

  .btn-action {
    width: 44px;
    height: 44px;
    background: rgba(255, 255, 255, 0.15);
    border: none;
    border-radius: var(--br1);
    color: white;
    cursor: pointer;
  }

  .btn-action:hover {
    background: rgba(255, 255, 255, 0.25);
  }

  .btn-close:hover {
    background: rgba(239, 68, 68, 0.9);
  }

  /* Stats */
  .modal-stats {
    padding: 6px 8px;
    background: rgba(0, 0, 0, 0.2);
  }

  .modal-stat-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  /* Body */
  .modal-body {
    flex: 1;
    background: linear-gradient(180deg, #f8fafc, #ffffff);
    overflow: hidden;
  }

  .modal-body-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .tree-view-wrapper {
    flex: 1;
    overflow: auto;
  }

  .tree-content {
    padding: 8px;
    direction: rtl;
    animation: fadeInUp 0.5s ease both;
  }

  /* Scrollbar */
  .tree-content::-webkit-scrollbar {
    width: 8px;
  }
  .tree-content::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, var(--mainColor), var(--therDarkColor));
    border-radius: var(--br1);
  }

  .modal-slot-content {
    padding: 8px;
    background: white;
    max-height: 100%;
  }

  .modal-divider {
    height: 1px;
    border: none;
    background: linear-gradient(90deg, transparent, #e2e8f0, transparent);
  }

  /* Fullscreen Fix */
  .modal-container.fullscreen .tree-view-wrapper {
    height: 100%;
  }

  /* Animations */
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* Responsive */
  @media (max-width: 480px) {
    .modal-icon-wrapper {
      width: 40px;
      height: 40px;
    }
    .btn-action {
      width: 40px;
      height: 40px;
    }
  }
</style>
