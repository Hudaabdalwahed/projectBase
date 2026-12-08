<script setup lang="ts">
  import { computed, type PropType } from 'vue'
  import TreeNode from './TreeNode.vue'
  const props = defineProps({
    properties: {
      type: Object,
      required: true,
    },
    excludedKeys: {
      type: Array as PropType<string[]>,
      required: true,
    },
    hidden: {
      type: Function as PropType<() => void>,
      required: false,
      default: () => {},
    },
  })

  const filteredProperties = computed(() =>
    Object.fromEntries(
      Object.entries(props.properties).filter(([key]) => !props.excludedKeys.includes(key))
    )
  )
</script>
<template>
  <div class="tree-view">
    <div class="tree-container">
      <TreeNode :node="filteredProperties" :excluded-keys="props.excludedKeys" />
    </div>
  </div>
</template>

<style scoped>
  .tree-view {
    min-height: 25vh !important;
  }

  .tree-container {
    padding-left: 20px;
  }
</style>
