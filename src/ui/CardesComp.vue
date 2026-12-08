<script setup lang="ts">
  import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
  import SearchComp from './SearchComp.vue'
  import ButtonComp from './ButtonComp.vue'
  import { safeT } from '@/i18n/safet'

  const props = withDefaults(
    defineProps<{
      excludedKeys: string[]
      add?: () => void
      control?: boolean
    }>(),
    {
      control: true,
    }
  )
  const data = defineModel<any[]>()
  const keys = ref<any[]>([])
  const windowWidth = ref(window.innerWidth)
  const searchQuery = ref('')
  const sortKey = ref<string>()
  const sortOrder = ref<'asc' | 'desc'>('asc')
  const selectedFilters = ref<{ [key: string]: string[] }>({})
  const activeFilterKey = ref<string | null>(null)
  const selectall = ref(false)

  const uniqueValues = computed(() => {
    if (!activeFilterKey.value || !data.value) return []
    return [...new Set(data.value.map(item => item[activeFilterKey.value!]))]
  })

  const filteredData = computed(() => {
    let result = data.value?.filter(item => {
      const matchesSearch = Object.values(item).some(value =>
        String(value).toLowerCase().includes(searchQuery.value.toLowerCase())
      )

      const matchesFilter = Object.keys(selectedFilters.value).every(key => {
        if (selectedFilters.value[key]?.length === 0) return true
        return selectedFilters.value[key]?.includes(item[key])
      })

      return matchesSearch && matchesFilter
    })

    if (sortKey.value && result) {
      result.sort((a, b) => {
        if (a[sortKey.value!] < b[sortKey.value!]) return sortOrder.value === 'asc' ? -1 : 1
        if (a[sortKey.value!] > b[sortKey.value!]) return sortOrder.value === 'asc' ? 1 : -1
        return 0
      })
    }

    return result
  })

  // Methods
  const toggleAllFilterValues = (selectAll: boolean) => {
    if (activeFilterKey.value) {
      selectedFilters.value[activeFilterKey.value] = selectAll ? [...uniqueValues.value] : []
    }
  }

  // Watchers
  watch(selectall, newVal => {
    toggleAllFilterValues(newVal)
  })

  watch(data, newVal => {
    if (newVal && newVal.length > 0) {
      keys.value = Object.keys(newVal[0]).filter(item => !props.excludedKeys.includes(item))
      if (keys.value[0]) {
        sortKey.value = keys.value[0]
      }
    }
  })

  // Lifecycle Hooks
  onMounted(() => {
    window.addEventListener('resize', handleResize)
    if (data.value && data.value.length > 0) {
      keys.value = Object.keys(data.value[0]).filter(item => !props.excludedKeys.includes(item))
      sortKey.value = keys.value[0]
    }
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
  })

  const handleResize = () => {
    windowWidth.value = window.innerWidth
  }
</script>

<template>
  <div class="data-table-container">
    <div class="data-table-controls" v-if="props.control">
      <ButtonComp v-if="props.add" :do="props.add" :title="safeT('add')" />
      <div class="data-table-search">
        <SearchComp v-model="searchQuery" />
      </div>
    </div>

    <div class="data-table-cards" v-if="keys.length > 0 && filteredData && filteredData.length > 0">
      <div v-for="(element, index) in filteredData" :key="index" class="data-table-card">
        <div class="data-table-card-header">
          {{ safeT('element') }}
        </div>
        <div class="data-table-card-content">
          <div v-for="(key, keyIndex) in keys" :key="keyIndex" class="data-table-card-row">
            <span class="data-table-card-label">{{ safeT(key) }}:</span>
            <span class="data-table-card-value">{{ element[key] }}</span>
          </div>
        </div>
        <slot :element="element" />
      </div>
    </div>

    <div class="empty-state">
      <p>
        {{ safeT('no_results_found') }}
      </p>
    </div>
  </div>
</template>

<style scoped>
  /* Container Styles */
  .data-table-container {
    padding: 0 10px !important;
    background-color: var(--scColor);
    color: var(--mainColor);
    height: 100%;
    width: 100%;
    overflow: hidden;
    direction: rtl;
    text-align: start;
    word-spacing: 3px;
    letter-spacing: 1px;
  }

  /* Controls Section */
  .data-table-controls {
    margin-bottom: 10px !important;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    max-height: 150px;
  }

  .data-table-search {
    width: 250px;
  }

  /* Loading State */
  .data-table-loading {
    padding: 20px !important;
    text-align: center;
    color: var(--mainColor);
  }

  /* Cards Layout */
  .data-table-cards {
    width: 100%;
    max-height: 90%;
    overflow-y: auto;
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
    scrollbar-width: none;
  }

  /* Individual Card Styles */
  .data-table-card {
    width: fit-content;
    min-width: 350px;
    background-color: var(--textColor);
    margin: 10px !important;
    border-radius: var(--br1);
    position: relative;
    box-shadow: var(--shadow-md);
  }

  .data-table-card-header {
    background-color: var(--therColor);
    padding: 5px 10px !important;
    border-bottom: 1px solid var(--therColor);
    color: var(--scColor);
    border-radius: var(--br1) var(--br1) 0 0;
    text-align: center;
  }

  .data-table-card-content {
    padding: 10px !important;
  }

  .data-table-card-row {
    margin-bottom: 8px !important;
    display: flex;
    justify-content: space-between;
  }

  .data-table-card-label {
    font-weight: bold;
    margin-left: 8px !important;
  }

  .data-table-card-value {
    text-align: left;
  }

  .data-table-card-actions {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
  }

  .data-table-card-actions > * {
    padding: 5px !important;
    border-radius: var(--br1);
    background-color: var(--scColor);
    margin: 0 5px !important;
  }

  /* Empty State */
  .data-table-empty {
    padding: 20px !important;
    text-align: center;
    color: var(--mainColor);
  }

  /* Responsive Styles */
  @media (max-width: 650px) {
    .data-table-card {
      width: 98%;
      margin: 5px auto !important;
    }

    .data-table-cards {
      display: block;
    }

    .data-table-controls {
      flex-direction: column;
      gap: 10px;
    }

    .data-table-search {
      width: 100%;
    }
  }
</style>
