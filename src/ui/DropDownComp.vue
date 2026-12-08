<script setup lang="ts">
  import { ref, computed } from 'vue'
  const showDropdown = ref(false)

  const props = defineProps<{
    item: string
    title?: string
    value?: any
    filterKey?: string
  }>()

  const list = defineModel<any[]>('list')
  const filterValue = defineModel<any>('filterValue')

  const searchTerm = ref(props.value || '')
  // const emit = defineEmits<{
  //     (_event: "done", item: any): void,
  //     (_event:"foces"): void,

  // }>();

  const emit = defineEmits<{
    foces: [] // No payload
    done: [item: any] // With payload
  }>()
  const hideDropdown = () => {
    setTimeout(() => {
      showDropdown.value = false
    }, 200)
  }

  const selectItem = (item: any) => {
    searchTerm.value = item[props.item]
    showDropdown.value = false
    emit('done', item)
  }
  const filteredList = computed(() => {
    return list.value?.filter(item => {
      if (props.filterKey && filterValue.value) {
        if (
          item[props.item].includes(searchTerm.value) &&
          item[props.filterKey] === filterValue.value
        ) {
          return item[props.item].includes(searchTerm.value)
        }
      } else {
        return item[props.item].includes(searchTerm.value)
      }
    })
  })

  const focus = () => {
    searchTerm.value = ''
    showDropdown.value = true
    emit('foces')
  }
</script>
<template>
  <div class="input">
    <label>{{ props.title }}</label>
    <div class="dropdown-container">
      <article class="collapse-drop">▼</article>
      <input v-model="searchTerm" type="text" @focus="focus" @blur="hideDropdown" />
      <div v-if="showDropdown && filteredList && filteredList?.length > 0" class="dropdown-list">
        <div v-for="item in filteredList" :item="item.id" @mousedown="selectItem(item)">
          {{ item[props.item] }}
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
  .dropdown-container {
    position: relative;
    width: 100%;
  }
  .collapse-drop {
    position: absolute;
    top: 7px;
    left: 10px;
  }

  .dropdown-list {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    border-bottom: 1px solid #ccc;
    max-height: 150px;
    overflow-y: auto;
    background-color: white;
    z-index: var(--l3);
    box-shadow: var(--shadow-sm);
  }

  .dropdown-list div {
    padding: 8px !important;
    cursor: pointer;
  }

  .dropdown-list div:hover {
    background-color: #f0f0f0;
  }
</style>
