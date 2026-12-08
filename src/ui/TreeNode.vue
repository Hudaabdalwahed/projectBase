<script setup lang="ts">
  import { computed, ref, type PropType } from 'vue'
  import ModelComp from './ModelComp.vue'
  import { safeT } from '@/i18n/safet'
  const props = defineProps({
    node: {
      type: Object,
      required: true,
    },
    keyShow: {
      type: String,
      required: false,
      default: '',
    },
    excludedKeys: {
      type: Array as PropType<string[]>,
      required: true,
    },
  })
  const isObject = (value: any): boolean => {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
  }

  const hasChildren = (value: any): boolean => {
    return isObject(value) || Array.isArray(value)
  }
  const isNumber = (key: any): boolean => {
    return !isNaN(key) && key !== '' && key !== null && key !== undefined
  }

  const filteredNode = computed(() =>
    Object.fromEntries(
      Object.entries(props.node).filter(([key]) => !props.excludedKeys.includes(key))
    )
  )

  const isOpen = ref<string | null>(null)

  const toggleNode = (key: any) => {
    if (key === isOpen.value) {
      isOpen.value = null
    } else {
      isOpen.value = key
    }
  }
  const regex = /^[A-Z]{3}\d{2}[A-Z]\d{11}$/
  const code = ref('')
  const data = ref()
</script>
<template>
  <div class="tree-node">
    <div v-for="(value, key) in filteredNode" :key="key" class="node-item">
      <template v-if="key === 'image'">
        <img
          v-if="
            filteredNode['image'] &&
            typeof filteredNode['image'] === 'object' &&
            filteredNode['image'].preview
          "
          :src="filteredNode['image'].preview"
          alt="Image"
          class="node-image"
        />
      </template>
      <template v-else-if="value && hasChildren(value)">
        <div v-if="key !== 'flats_name'" class="node-header" @click="() => toggleNode(key)">
          <snap class="toggle-icon">{{
            isOpen === (safeT(props.keyShow ?? '') ?? '' + key) ? '-' : '+'
          }}</snap>
          <snap v-if="props.keyShow === 'flooerStracte'" class="info-key">
            {{ value.floor_name }}
          </snap>
          <snap v-else class="info-key">{{
            isNumber(key) ? safeT(props.keyShow ?? '') + (Number(key) + 1) : safeT(key)
          }}</snap>
        </div>
        <snap v-if="key === 'flats_name'">
          <div v-for="(item, index) in value" :key="index" class="item">
            {{ item }}
          </div>
        </snap>
        <template v-else-if="value && isOpen === key">
          <div class="nested-container">
            <TreeNode
              :node="value"
              :excluded-keys="excludedKeys"
              :keyShow="
                isNumber(key)
                  ? props.keyShow?.substring(0, props.keyShow.length - 2)
                  : key?.substring(0, key.length - 1)
              "
            />
          </div>
        </template>
      </template>
      <template v-else-if="regex.test(value)">
        <div class="flat">
          <snap class="info-value">{{ value.substring(15) }}</snap>
          <snap class="material-icons-round" @click="code = value">group</snap>
        </div>
        <ModelComp
          v-if="code === value"
          title="civils"
          :hidden="
            () => {
              code = ''
            }
          "
        >
          <TableComp v-if="data" v-model="data" :excluded-keys="excludedKeys" keyShow="civils" />
        </ModelComp>
      </template>
      <template v-else-if="value && key !== 'floor_name'">
        <snap class="info-key">{{ safeT(key) }}:</snap>
        {{ value }}
        <!-- <snap class="info-value">{{ t(value) }}</snap> -->
      </template>
    </div>
  </div>
</template>

<style scoped>
  .node-image {
    width: 98%;
    height: auto;
    margin: auto !important;
    margin-bottom: 5px !important;
    border-radius: var(--br1);
    box-shadow: var(--shadow-md);
  }

  .flat {
    width: 100%;
    display: flex;
    justify-content: space-around;
    align-items: center;
  }

  .tree-node {
    padding-right: 10px !important;
  }

  .node-item {
    margin-bottom: 10px !important;
    text-align: start;
  }

  .node-header {
    font-weight: bold;
    font-size: 1.1em;
    color: #333;
    cursor: pointer;
    /* تغيير المؤشر ليظهر أنه قابل للنقر */
  }

  .toggle-icon {
    display: inline-block;
    width: 15px;
    /* عرض الرموز */
    text-align: center;
    /* محاذاة الرموز */
  }

  .nested-container {
    padding-right: 15px;
    border-right: 1px dashed #ccc;
    /* خط يفصل بين العناصر */
    margin-right: 15px;
    /* تباعد إضافي */
    padding-top: 5px;
    padding-bottom: 5px;
  }

  .info-key {
    font-weight: bold;
    color: var(--mainColor);
  }

  .info-value {
    margin-right: 10px !important;
    color: #555;
    /* لون القيم */
  }
  .item {
    width: 90%;
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));

    margin: auto !important;
    margin-bottom: 5px !important;
    border-radius: var(--br1);
    color: var(--scColor);
    padding: 5px !important;
  }
</style>
