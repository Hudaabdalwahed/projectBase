<script setup lang="ts">
  import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
  import InputComp from './InputComp.vue'
  import SearchComp from './SearchComp.vue'
  import ButtonComp from './ButtonComp.vue'
  import ExcelJS from 'exceljs'

  // import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
  // import { Capacitor } from '@capacitor/core';
  import { safeT } from '@/i18n/safet'
  interface TableData {
    [key: string]: string | number | boolean | Date | null | undefined
  }

  interface TableProps {
    excludedKeys: string[]
    columnTools?: boolean
    add?: () => void
    enableColumnReorder?: boolean
    rtl?: boolean
    mainColor?: string
    columnTypes?: {
      [key: string]: 'string' | 'number' | 'date' | 'time' | 'boolean' | 'enum'
    }
    columnConfigs?: { [key: string]: { options?: any[] } }
    exportServices?: Array<{
      name: string
      icon: string
      action: (data: TableData[]) => void
    }>
  }

  const props = withDefaults(defineProps<TableProps>(), {
    rtl: true,
    exportServices: () => [],
  })

  const data = defineModel<TableData[]>()
  // Refs
  const searchQuery = ref('')
  const sortKey = ref<string | undefined>()
  const sortOrder = ref<'asc' | 'desc'>('desc')
  const selectedFilters = ref<{ [key: string]: any }>({})
  const isLoading = ref(false)
  const activeFilterKey = ref<string | null>(null)
  const filterSearchQuery = ref('')
  const selectAll = ref(false)
  const columnWidths = ref<{ [key: string]: number }>({})
  const visibleColumns = ref<string[]>([])
  // const tableRef = ref();
  const IsshowColumn = ref(false)
  // const IsshowColumnTools = ref(false);
  const showExportMenu = ref(false)

  const emit = defineEmits<{
    (e: 'update:visibleColumns', columns: string[]): void
    (e: 'update:data', data: TableData[]): void
  }>()

  const hasData = computed(() => data.value && data.value.length > 0)

  const keys = computed(() => {
    if (!data.value) return
    if (hasData.value) {
      const allKeys = Object.keys(data.value[0] || {}).filter(
        item => !props.excludedKeys.includes(item)
      )
      // if (!sortKey.value && allKeys.length > 0) {
      //   sortKey.value = allKeys[Math.min(2, allKeys.length - 1)] || allKeys[0];
      // }
      return allKeys
    }
    return []
  })

  watch(keys, () => {
    visibleColumns.value = []
    toggleAllColumns()
  })

  onMounted(() => {
    initColumns()
    document.addEventListener('click', closeFilter)
    window.addEventListener('resize', updateRowWidths)
  })

  onUnmounted(() => {
    document.removeEventListener('click', closeFilter)
    window.removeEventListener('resize', updateRowWidths)
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', stopResize)
  })

  const initColumns = () => {
    if (!keys.value) return
    visibleColumns.value = [...keys.value]
    emit('update:visibleColumns', visibleColumns.value)
    initColumnWidths()
    updateRowWidths()
  }

  const initColumnWidths = () => {
    visibleColumns.value.forEach(key => {
      if (!columnWidths.value[key]) {
        columnWidths.value[key] = 200
      }
    })
  }

  const toggleAllColumns = () => {
    if (!keys.value) return
    if (visibleColumns.value.length === keys.value.length) {
      visibleColumns.value = []
    } else {
      visibleColumns.value = [...keys.value]
    }
    emit('update:visibleColumns', visibleColumns.value)
    updateRowWidths()
  }

  const contextMenu = ref({
    visible: false,
    x: 0,
    y: 0,
    element: null as any | null,
  })

  const handleClick = (event: MouseEvent, element: any) => {
    event.preventDefault()
    const screenWidth = window.innerWidth
    const screenHeight = window.innerHeight
    contextMenu.value = {
      visible: contextMenu.value.element === element ? false : true,
      x: Math.min(event.clientX, screenWidth),
      y: Math.min(event.clientY, screenHeight),
      element,
    }
    if (!contextMenu.value.visible) contextMenu.value.element = null
  }

  const closeContextMenu = () => {
    contextMenu.value.visible = false
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$|^\d{2}\/\d{2}\/\d{4}$/
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/

  const detectDataType = (value: any): 'string' | 'number' | 'date' | 'time' | 'boolean' => {
    if (value === null || value === undefined || value === '') return 'string'
    if (typeof value === 'boolean') return 'boolean'
    if (!isNaN(Number(value)) && value !== '') return 'number'
    if (dateRegex.test(String(value))) return 'date'
    if (timeRegex.test(String(value))) return 'time'
    return 'string'
  }

  const uniqueValues = computed(() => {
    if (!data.value) return
    if (!activeFilterKey.value || !hasData.value) {
      return { type: 'string', values: [], min: null, max: null }
    }

    const columnType =
      props.columnTypes?.[activeFilterKey.value] ||
      detectDataType(data.value[0]?.[activeFilterKey.value])
    const values = data.value
      .map(item => item[String(activeFilterKey.value)])
      .filter(v => v !== null && v !== undefined)

    if (columnType === 'number') {
      const validValues = values.map(Number).filter(v => !isNaN(v))
      return {
        type: 'number',
        min: validValues.length ? Math.min(...validValues) : null,
        max: validValues.length ? Math.max(...validValues) : null,
        values: [],
      }
    } else if (columnType === 'date') {
      const validDates = values.filter(
        v => v && dateRegex.test(String(v)) && !isNaN(new Date(String(v)).getTime())
      )
      return {
        type: 'date',
        min: validDates.length
          ? new Date(Math.min(...validDates.map((v: any) => new Date(v).getTime())))
              .toISOString()
              .split('T')[0]
          : '',
        max: validDates.length
          ? new Date(Math.max(...validDates.map((v: any) => new Date(v).getTime())))
              .toISOString()
              .split('T')[0]
          : '',
        values: [],
      }
    } else if (columnType === 'time') {
      const validTimes = values.filter(v => v && timeRegex.test(String(v)))
      return {
        type: 'time',
        min: validTimes.length ? validTimes.sort()[0] : '00:00',
        max: validTimes.length ? validTimes.sort().slice(-1)[0] : '23:59',
        values: [],
      }
    } else if (columnType === 'boolean') {
      return {
        type: 'boolean',
        values: ['all', true, false],
        min: null,
        max: null,
      }
    } else if (columnType === 'enum') {
      const options = props.columnConfigs?.[activeFilterKey.value]?.options || []
      const unique = options.length
        ? options
        : [...new Set(values.map(String).filter(v => v !== ''))]
      return {
        type: 'enum',
        values: unique,
        min: null,
        max: null,
      }
    } else {
      const unique = [...new Set(values.map(String).filter(v => v !== ''))]
      return {
        type: 'string',
        values: unique,
        min: null,
        max: null,
      }
    }
  })
  function toTimestamp(value: unknown): number | null {
    if (value instanceof Date) return value.getTime()

    if (typeof value === 'string' || typeof value === 'number') {
      const time = new Date(value).getTime()
      return Number.isNaN(time) ? null : time
    }
    return null
  }

  const filteredData = computed(() => {
    let filtered = data.value?.filter(item => {
      const matchesSearch = Object.values(item).some(value =>
        String(value || '')
          .toLowerCase()
          .includes(searchQuery.value.toLowerCase())
      )
      const matchesFilter = Object.keys(selectedFilters.value).every(key => {
        const filter = selectedFilters.value[key]
        if (!filter || (Array.isArray(filter) && filter.length === 0)) return true

        const columnType = props.columnTypes?.[key] || detectDataType(item[key])
        const itemValue = item[key]
        if (columnType === 'number') {
          const value = Number(itemValue)
          return (
            !isNaN(value) &&
            (!filter.min || value >= filter.min) &&
            (!filter.max || value <= filter.max)
          )
        } else if (columnType === 'date') {
          const value =
            itemValue && dateRegex.test(String(itemValue))
              ? new Date(String(itemValue)).toISOString().split('T')[0]
              : ''
          return (
            value && (!filter.min || value >= filter.min) && (!filter.max || value <= filter.max)
          )
        } else if (columnType === 'time') {
          const value = itemValue && timeRegex.test(String(itemValue)) ? itemValue : ''
          return (
            value && (!filter.min || value >= filter.min) && (!filter.max || value <= filter.max)
          )
        } else if (columnType === 'boolean') {
          return filter === 'all' || itemValue === filter
        } else {
          return filter.includes(String(itemValue || ''))
        }
      })
      return matchesSearch && matchesFilter
    })

    if (sortKey.value && filtered) {
      const KeyString = String(sortKey.value)
      filtered.sort((a, b) => {
        const aValue = a[KeyString]
        const bValue = b[KeyString]
        const columnType = props.columnTypes?.[KeyString] || detectDataType(aValue)
        if (columnType === 'number') {
          return sortOrder.value === 'asc'
            ? Number(aValue) - Number(bValue)
            : Number(bValue) - Number(aValue)
        } else if (columnType === 'date') {
          const aTime = toTimestamp(aValue)
          const bTime = toTimestamp(bValue)
          if (aTime === null || bTime === null) return 0
          return sortOrder.value === 'asc' ? aTime - bTime : bTime - aTime
        } else if (columnType === 'time') {
          return sortOrder.value === 'asc'
            ? String(aValue).localeCompare(String(bValue))
            : String(bValue).localeCompare(String(aValue))
        } else if (columnType === 'boolean') {
          return sortOrder.value === 'asc'
            ? Number(aValue) - Number(bValue)
            : Number(bValue) - Number(aValue)
        } else {
          const aStr = String(aValue || '')
          const bStr = String(bValue || '')
          return sortOrder.value === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr)
        }
      })
    }
    return filtered || []
  })

  const handleSort = (key: string) => {
    if (sortKey.value === key) {
      sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortKey.value = key
      sortOrder.value = 'asc'
    }
  }

  const toggleFilterValue = (column: string, value: any) => {
    if (!data.value) return
    const columnType = props.columnTypes?.[column] || detectDataType(data.value[0]?.[column])
    if (columnType === 'number' || columnType === 'date' || columnType === 'time') {
      selectedFilters.value[column] = {
        ...selectedFilters.value[column],
        ...value,
      }
    } else if (columnType === 'boolean') {
      selectedFilters.value[column] = value
    } else {
      if (!selectedFilters.value[column]) {
        selectedFilters.value[column] = []
      }
      const index = selectedFilters.value[column].indexOf(value)
      if (index === -1) {
        selectedFilters.value[column].push(value)
      } else {
        selectedFilters.value[column].splice(index, 1)
      }
    }
  }

  const clearFilter = (column: string) => {
    selectedFilters.value[column] = []
  }

  const setActiveFilterKey = (key: string, event: MouseEvent) => {
    if (!data.value) return
    event.stopPropagation()
    activeFilterKey.value = key === activeFilterKey.value ? null : key
    filterSearchQuery.value = ''
    if (activeFilterKey.value) {
      const type = props.columnTypes?.[key] || detectDataType(data.value[0]?.[key])
      if (type === 'number' || type === 'date' || type === 'time') {
        selectedFilters.value[key] = { min: '', max: '' }
      } else if (type === 'boolean') {
        selectedFilters.value[key] = 'all'
      } else {
        selectedFilters.value[key] = []
      }
    }
  }

  watch(selectAll, newVal => {
    if (activeFilterKey.value && data.value && uniqueValues.value) {
      const type =
        props.columnTypes?.[activeFilterKey.value] ||
        detectDataType(data.value[0]?.[activeFilterKey.value])
      if (type === 'string' || type === 'enum') {
        selectedFilters.value[activeFilterKey.value] = newVal ? [...uniqueValues.value.values] : []
      }
    }
  })

  const contextMenuRef = ref<HTMLElement | null>(null)
  const closeFilter = (event: MouseEvent): void => {
    const target = event.target as HTMLElement

    const clickedInsideFilter = target.closest('.filter-popup')
    const clickedToggleBtn = target.closest('.filter-toggle-btn')
    const clickedColumnDropdown = target.closest('.column-visibility-dropdown')
    const clickedRow = target.closest('.row')
    const table = target.closest('.container5')
    const clickedExportMenu = target.closest('.export-dropdown')
    const clickedContextMenu = contextMenuRef.value?.contains(target) ?? false
    if (
      !clickedInsideFilter &&
      !clickedToggleBtn &&
      !clickedColumnDropdown &&
      !clickedContextMenu &&
      !clickedRow &&
      !clickedExportMenu &&
      table
    ) {
      activeFilterKey.value = null
      IsshowColumn.value = false
      contextMenu.value.visible = false
      showExportMenu.value = false
    }
  }

  const adjustedX = computed(() => {
    const menuWidth = 200
    return contextMenu.value.x + menuWidth > window.innerWidth
      ? window.innerWidth - menuWidth - 150
      : contextMenu.value.x
  })

  const adjustedY = computed(() => {
    const menuHeight = 300
    return contextMenu.value.y + menuHeight > window.innerHeight
      ? window.innerHeight - menuHeight - 150
      : contextMenu.value.y
  })

  const saveFile = async (filename: string, data: string | ArrayBuffer, type: string) => {
    if (navigator && navigator.userAgent.includes('Mozilla')) {
      const blob = new Blob([data], { type })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = filename
      link.click()
      return
    }

    // const base64Data =
    //   data instanceof ArrayBuffer
    //     ? btoa(String.fromCharCode(...new Uint8Array(data)))
    //     : btoa(unescape(encodeURIComponent(data)));

    // const filePath = `${filename}`;
    // await Filesystem.writeFile({
    //   path: filePath,
    //   data: base64Data,
    //   directory: Directory.Documents,
    //   encoding: Encoding.UTF8,
    // });
  }
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet(safeT('sheet_name'))
    const headers = visibleColumns.value.map(key => safeT(key))
    worksheet.addRow(headers)

    filteredData.value?.forEach(row => {
      worksheet.addRow(visibleColumns.value.map(key => String(row[key] ?? '')))
    })

    worksheet.columns.forEach(col => {
      col.width = 20
    })

    const buffer = await workbook.xlsx.writeBuffer()

    await saveFile(
      `${safeT('table_filename')}.xlsx`,
      buffer,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
  }

  const exportCSV = async () => {
    const headers = visibleColumns.value.map(key => safeT(key))
    const rows = filteredData.value?.map(row =>
      visibleColumns.value.map(key => String(row[key] ?? ''))
    )
    const csvContent = [headers.join(','), ...(rows?.map(row => row.join(',')) || [])].join('\n')
    await saveFile(`${safeT('table_filename')}.csv`, csvContent, 'text/csv')
  }

  const exportJSON = async () => {
    const jsonData = filteredData.value?.map(row => {
      const obj: any = {}
      visibleColumns.value.forEach(key => {
        obj[safeT(key)] = row[key]
      })
      return obj
    })
    const jsonString = JSON.stringify(jsonData, null, 2)
    await saveFile(`${safeT('table_filename')}.json`, jsonString, 'application/json')
  }

  const defaultExportServices = [
    {
      name: 'export_excel',
      icon: 'table_chart',
      action: exportExcel,
    },
    {
      name: 'export_csv',
      icon: 'grid_on',
      action: exportCSV,
    },
    // {
    //   name: "export_pdf",
    //   icon: "picture_as_pdf",
    //   action: exportPDF,
    // },
    {
      name: 'export_json',
      icon: 'code',
      action: exportJSON,
    },
  ]

  const allExportServices = [...defaultExportServices, ...props.exportServices]

  const showColumn = () => {
    IsshowColumn.value = !IsshowColumn.value
  }

  const toggleExportMenu = () => {
    showExportMenu.value = !showExportMenu.value
  }

  let resizingColumn: string | null = null
  let startX = 0
  let startWidth = 0
  const startResize = (event: MouseEvent, key: string) => {
    event.preventDefault()
    resizingColumn = key
    startX = event.pageX
    startWidth = columnWidths.value[key] || 200

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', stopResize)
  }

  const handleMouseMove = (event: MouseEvent) => {
    if (!resizingColumn) return

    const delta = props.rtl ? startX - event.pageX : event.pageX - startX
    const newWidth = Math.max(60, startWidth + delta)
    columnWidths.value[resizingColumn] = newWidth
    requestAnimationFrame(() => {
      updateWidthsInstantly(resizingColumn!, newWidth)
    })
  }

  const updateWidthsInstantly = (key: string, width: number) => {
    const headers = document.querySelectorAll(
      `.header[data-key="${key}"]`
    ) as NodeListOf<HTMLElement>
    const cells = document.querySelectorAll(
      `.tools-cell:nth-child(${visibleColumns.value.indexOf(key) + 1})`
    ) as NodeListOf<HTMLElement>

    headers.forEach(h => {
      h.style.width = `${width}px`
      h.style.minWidth = `${width}px`
    })

    cells.forEach(c => {
      c.style.width = `${width}px`
      c.style.minWidth = `${width}px`
    })
  }

  const stopResize = async () => {
    if (!resizingColumn) return

    await nextTick()
    updateRowWidths()

    resizingColumn = null
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', stopResize)
  }

  const updateRowWidths = async () => {
    await nextTick()

    visibleColumns.value.forEach((key, index) => {
      const width = columnWidths.value[key] || 200

      const header = document.querySelector(`.header[data-key="${key}"]`) as HTMLElement
      if (header) {
        header.style.width = `${width}px`
        header.style.minWidth = `${width}px`
      }

      const cells = document.querySelectorAll(
        `.row .tools-cell:nth-child(${index + 1})`
      ) as NodeListOf<HTMLElement>
      cells.forEach(cell => {
        cell.style.width = `${width}px`
        cell.style.minWidth = `${width}px`
      })
    })
  }

  watch(visibleColumns, () => {
    nextTick(() => {
      initColumnWidths()
      updateRowWidths()
    })
  })
</script>

<template>
  <div class="container5" role="grid">
    <span id="table-description" class="sr-only">{{ safeT('table_description') }}</span>

    <div class="controls">
      <div class="Buttons">
        <ButtonComp v-if="props.add" :do="props.add" title="add" icon="add" variant="primary" />
        <slot name="ToolsTable" />
        <template v-if="props.columnTools">
          <div class="export-dropdown">
            <ButtonComp :do="toggleExportMenu" title="export" icon="download" variant="secondary" />
            <div v-if="showExportMenu" class="export-menu">
              <div class="export-header">
                <span class="material-icons-round">file_download</span>
                <span>{{ safeT('export_options') }}</span>
              </div>
              <div class="export-options">
                <button
                  v-for="service in allExportServices"
                  :key="service.name"
                  @click="service.action(filteredData || [])"
                  class="export-option"
                >
                  <span class="material-icons-round">{{ service.icon }}</span>
                  <span>{{ safeT(service.name) }}</span>
                </button>
              </div>
            </div>
          </div>
          <div class="column-visibility-dropdown">
            <ButtonComp :do="showColumn" title="column" icon="view_column" variant="secondary" />

            <div v-if="IsshowColumn" class="dropdown-content">
              <div class="select-all itemColumn">
                <label>
                  <input
                    type="checkbox"
                    :checked="visibleColumns.length === keys?.length"
                    @change="toggleAllColumns"
                    :aria-label="safeT('select_all_columns')"
                  />
                  {{ safeT('select_all') }}
                </label>
              </div>
              <div v-for="key in keys" :key="key" class="itemColumn">
                <label>
                  <input
                    type="checkbox"
                    v-model="visibleColumns"
                    :value="key"
                    :aria-label="safeT(key)"
                  />
                  {{ safeT(key) }}
                </label>
              </div>
            </div>
          </div>
        </template>
      </div>
      <div class="search">
        <SearchComp v-model="searchQuery" :aria-label="safeT('search_table')" />
      </div>
    </div>

    <div class="table-scroll-container5" :dir="props.rtl ? 'rtl' : 'ltr'">
      <div v-if="!hasData" class="no-data">
        {{ safeT('no_data_available') }}
      </div>
      <div v-else>
        <div class="TableHeader sticky-header">
          <div
            v-for="item in visibleColumns"
            :key="item"
            :class="{ active: sortKey === item }"
            class="header"
            role="columnheader"
            :style="{
              width: `${columnWidths[item]}px`,
              minWidth: `${columnWidths[item]}px`,
            }"
            :data-key="item"
          >
            <button
              @click="handleSort(item)"
              class="filter-toggle-btn"
              :aria-label="`Sort by ${safeT(item)}`"
              :aria-sort="
                sortKey === item ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'
              "
            >
              <span>{{ safeT(item) }}</span>
              <span v-if="sortKey === item" aria-hidden="true">
                {{ sortOrder === 'asc' ? '▲' : '▼' }}
              </span>
            </button>
            <button @click="setActiveFilterKey(item, $event)" class="filter-toggle-btn">
              <article
                class="material-icons-round"
                v-if="
                  !selectedFilters[item] ||
                  (Array.isArray(selectedFilters[item]) && selectedFilters[item].length <= 0) ||
                  (!Array.isArray(selectedFilters[item]) &&
                    !selectedFilters[item].min &&
                    !selectedFilters[item].max)
                "
              >
                filter_alt
              </article>
              <article class="material-icons-round" v-else>filter_alt_off</article>
            </button>
            <span
              class="resize-handle"
              @mousedown="startResize($event, item)"
              :aria-label="safeT('resize_column')"
            ></span>

            <!-- نافذة التصفية -->
            <div
              v-if="activeFilterKey && activeFilterKey === item"
              class="filter-popup"
              :style="{
                left: props.rtl ? 'auto' : '0',
                right: props.rtl ? '0' : 'auto',
              }"
            >
              <button
                v-if="
                  selectedFilters[item]?.length ||
                  selectedFilters[item]?.min ||
                  selectedFilters[item]?.max
                "
                @click="clearFilter(item)"
                class="clear-filter-btn"
                :aria-label="safeT('clear_filter')"
              >
                {{ safeT('clear_filter') }}
              </button>

              <div v-if="uniqueValues?.type === 'number'" class="range-filter">
                <label>
                  {{ safeT('min') }}
                  <input
                    type="number"
                    v-model="selectedFilters[item].min"
                    :aria-label="safeT('min_value')"
                    @input="
                      toggleFilterValue(item, {
                        min: selectedFilters[item].min,
                        max: selectedFilters[item].max,
                      })
                    "
                  />
                </label>
                <label>
                  {{ safeT('max') }}
                  <input
                    type="number"
                    v-model="selectedFilters[item].max"
                    :aria-label="safeT('max_value')"
                    @input="
                      toggleFilterValue(item, {
                        min: selectedFilters[item].min,
                        max: selectedFilters[item].max,
                      })
                    "
                  />
                </label>
              </div>

              <div v-if="uniqueValues?.type === 'date'" class="range-filter">
                <label>
                  {{ safeT('from_date') }}
                  <input
                    type="date"
                    v-model="selectedFilters[item].min"
                    :aria-label="safeT('from_date')"
                    @input="
                      toggleFilterValue(item, {
                        min: selectedFilters[item].min,
                        max: selectedFilters[item].max,
                      })
                    "
                  />
                </label>
                <label>
                  {{ safeT('to_date') }}
                  <input
                    type="date"
                    v-model="selectedFilters[item].max"
                    :aria-label="safeT('to_date')"
                    @input="
                      toggleFilterValue(item, {
                        min: selectedFilters[item].min,
                        max: selectedFilters[item].max,
                      })
                    "
                  />
                </label>
              </div>

              <div v-if="uniqueValues?.type === 'time'" class="range-filter">
                <label>
                  {{ safeT('from_time') }}
                  <input
                    type="time"
                    v-model="selectedFilters[item].min"
                    :aria-label="safeT('from_time')"
                    @input="
                      toggleFilterValue(item, {
                        min: selectedFilters[item].min,
                        max: selectedFilters[item].max,
                      })
                    "
                  />
                </label>
                <label>
                  {{ safeT('to_time') }}
                  <input
                    type="time"
                    v-model="selectedFilters[item].max"
                    :aria-label="safeT('to_time')"
                    @input="
                      toggleFilterValue(item, {
                        min: selectedFilters[item].min,
                        max: selectedFilters[item].max,
                      })
                    "
                  />
                </label>
              </div>

              <select
                v-if="uniqueValues?.type === 'boolean'"
                v-model="selectedFilters[item]"
                @change="toggleFilterValue(item, selectedFilters[item])"
                class="boolean-filter"
                :aria-label="safeT('boolean_filter')"
              >
                <option value="all">{{ safeT('all') }}</option>
                <option :value="true">{{ safeT('true') }}</option>
                <option :value="false">{{ safeT('false') }}</option>
              </select>

              <SearchComp
                key="filter"
                v-model="filterSearchQuery"
                v-if="uniqueValues?.type === 'string' || uniqueValues?.type === 'enum'"
                :aria-label="safeT('search_filter')"
              />

              <InputComp
                v-if="
                  !filterSearchQuery &&
                  (uniqueValues?.type === 'string' || uniqueValues?.type === 'enum') &&
                  uniqueValues?.values.length > 0
                "
                type="checkbox"
                title="selectall"
                v-model="selectAll"
                :aria-label="safeT('selectall')"
              />

              <div
                v-if="uniqueValues?.type === 'string' || uniqueValues?.type === 'enum'"
                v-for="value in uniqueValues?.values.filter(v =>
                  String(v).toLowerCase().includes(filterSearchQuery.toLowerCase())
                )"
                :key="value"
                @click="toggleFilterValue(item, value)"
                :class="{ selected: selectedFilters[item]?.includes(value) }"
                class="filter-option"
                role="option"
                :aria-selected="selectedFilters[item]?.includes(value)"
              >
                {{ value }}
              </div>
            </div>
          </div>
          <!-- <div class="header tools-header">
            <span>{{ t("tools") }}</span>
          </div> -->
        </div>

        <div class="TableBody" v-if="filteredData && filteredData.length > 0">
          <div
            v-for="(element, indexElement) in filteredData"
            :key="indexElement"
            :class="
              'row' + (contextMenu.element && contextMenu.element == element ? ' selectedRow' : '')
            "
            @click="handleClick($event, element)"
          >
            <div
              v-for="(item, indexKey) in visibleColumns"
              :key="indexKey"
              role="cell"
              class="tools-cell"
              :style="{
                width: `${columnWidths[item]}px`,
                minWidth: `${columnWidths[item]}px`,
              }"
            >
              {{ element[item]?.toString() ? safeT(element[item]?.toString() as string) : '_' }}
            </div>
            <!-- 
            <div class="tools-cell tools-column">
              <div class="tools-container">
                <slot
                  :element="element"
                  :open="
                    (event) => {
                      handleClick(event, element);
                    }
                  "
                ></slot>
              </div>
            </div> -->
          </div>
        </div>

        <div v-else class="no-results">
          {{ safeT('no_results_found') }}
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="loading-indicator">
      <span class="material-icons-round spin">autorenew</span>
      {{ safeT('loading') }}...
    </div>

    <Teleport to="body">
      <div
        v-if="contextMenu.visible"
        ref="contextMenuRef"
        class="context-menu"
        :style="{ top: `${adjustedY}px`, left: `${adjustedX}px` }"
        role="menu"
        @click.stop
      >
        <slot name="context-menu" :element="contextMenu.element" :close="closeContextMenu" />
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
  .container5 {
    display: flex;
    flex-direction: column;
    direction: rtl;
    gap: 16px;
    max-width: 100%;
    margin: 0 auto;
    height: 100%;
  }

  .controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding: 0 8px !important;
    gap: 12px;
  }

  .Buttons {
    display: flex;
    gap: 8px;
    align-items: center;
    position: relative;
  }

  .search {
    flex: 1;
    max-width: 320px;
  }

  /* قائمة التصدير المنسدلة */
  .export-dropdown {
    position: relative;
  }

  .export-menu {
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--scColor, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--br1);
    box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1));
    z-index: 20;
    min-width: 200px;
    animation: dropdownFadeIn 0.2s ease-out;
  }

  @keyframes dropdownFadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .export-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px !important;
    border-bottom: 1px solid var(--border-color, #e5e7eb);
    background: var(--bg-secondary, #f8fafc);
    font-weight: 600;
    color: var(--text-primary, #374151);
  }

  .export-options {
    padding: 8px 0 !important;
  }

  .export-option {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 12px 16px !important;
    border: none;
    background: none;
    cursor: pointer;
    transition: all 0.2s ease;
    color: var(--text-primary, #374151);
    font-size: 14px;
    text-align: right;
  }

  .export-option:hover {
    background: var(--hover-color, #f3f4f6);
    color: var(--mainColor, #3b82f6);
  }

  .export-option .material-icons-round {
    font-size: 18px;
    opacity: 0.7;
  }

  /* زر أدوات الأعمدة */
  .column-tools-btn {
    cursor: pointer;
    padding: 8px !important;
    border-radius: var(--br1);
    transition: all 0.2s ease;
    color: var(--text-secondary, #6b7280);
  }

  .column-tools-btn:hover {
    background: var(--hover-color, #f3f4f6);
    color: var(--text-primary, #374151);
  }

  /* بقية الأنماط */
  .column-visibility-dropdown {
    position: relative;
  }

  .dropdown-content {
    position: absolute;
    top: 100%;
    right: 0;
    background: var(--scColor, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--br1);
    box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1));
    padding: 8px !important;
    z-index: 20;
    min-width: 200px;
    max-height: 300px;
    overflow-y: auto;
  }

  .select-all {
    padding: 8px !important;
    border-bottom: 1px solid var(--border-color, #e5e7eb);
    font-weight: 600;
    color: var(--text-primary, #374151);
  }

  .itemColumn {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px !important;
    border-radius: var(--br1);
    transition: background 0.2s ease;
  }

  .itemColumn:hover {
    background: var(--hover-color, #f3f4f6);
  }

  .itemColumn label {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    font-size: 14px;
    color: var(--text-primary, #374151);
  }

  /* تصميم الجدول */
  .table-scroll-container5 {
    border-radius: var(--br1);
    background: var(--scColor, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    min-height: 500px;

    overflow: auto;
  }

  .TableHeader {
    display: flex;
    width: 100%;
    min-width: fit-content;
    background: linear-gradient(135deg, var(--mainColor, #3b82f6), var(--therDarkColor, #1e40af));
    color: white;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .sticky-header {
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px !important;
    position: relative;
    flex-shrink: 0;
    transition: background 0.2s ease;
    border-left: 1px solid rgba(255, 255, 255, 0.2);
    min-height: 48px;
    box-sizing: border-box;
  }

  .header.active {
    background: rgba(255, 255, 255, 0.15);
  }

  .tools-header {
    justify-content: center;
    font-weight: 600;
  }

  .resize-handle {
    position: absolute;
    left: v-bind('props.rtl ? "0" : "auto"');
    right: v-bind('props.rtl ? "auto" : "0"');
    top: 0;
    bottom: 0;
    width: 8px; /* أوسع شوية لتسهيل الإمساك */
    cursor: col-resize;
    background: transparent;
    z-index: 5;
    transition: background 0.2s;
  }
  .resize-handle:hover {
    background: rgba(255, 255, 255, 0.4);
  }
  .filter-toggle-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    color: inherit;
    transition: all 0.2s ease;
    padding: 4px 8px !important;
    border-radius: var(--br1);
  }

  .container5.resizing {
    cursor: col-resize;
    user-select: none;
  }
  .filter-toggle-btn:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  /* جسم الجدول */
  .TableBody {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: fit-content;
  }

  .row {
    display: flex;
    width: 100%;
    min-width: fit-content;
    transition: background 0.2s ease;
    border-bottom: 1px solid var(--border-color-light, #f3f4f6);
  }

  .row:nth-child(even) {
    background-color: var(--bg-secondary, #f8fafc);
  }

  .row:nth-child(odd) {
    background-color: var(--scColor, #ffffff);
  }

  .row:hover {
    background: var(--hover-color, #f3f4f6);
  }

  .selectedRow {
    background-color: var(--mainColor-light, #dbeafe) !important;
  }

  .tools-cell {
    display: flex;
    align-items: center;
    padding: 12px 16px !important;
    flex-shrink: 0;
    border-left: 1px solid var(--border-color-light, #f3f4f6);
    min-height: 52px;
    box-sizing: border-box;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tools-column {
    justify-content: center;
  }

  .tools-container {
    display: flex;
    gap: 8px;
  }

  /* نافذة التصفية */
  .filter-popup {
    position: absolute;
    top: 100%;
    background: var(--scColor, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--br1);
    box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1));
    padding: 12px !important;
    z-index: 20;
    min-width: 250px;
    max-height: 400px;
    overflow-y: auto;
  }

  .clear-filter-btn {
    display: block;
    width: 100%;
    padding: 8px 12px !important;
    margin-bottom: 8px;
    background: var(--mainColor, #3b82f6);
    color: white;
    border: none;
    border-radius: var(--br1);
    cursor: pointer;
    font-size: 14px;
    transition: all 0.2s ease;
  }

  .clear-filter-btn:hover {
    background: var(--mainColor-dark, #1e40af);
  }

  .range-filter {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
  }

  .range-filter label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 14px;
    color: var(--text-primary, #374151);
  }

  .range-filter input {
    padding: 6px 8px !important;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--br1);
    font-size: 14px;
  }

  .boolean-filter {
    width: 100%;
    padding: 6px 8px !important;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--br1);
    margin-bottom: 12px;
    font-size: 14px;

    color: var(--mainColor) !important;
  }

  .filter-option {
    padding: 8px 12px !important;
    cursor: pointer;
    transition: all 0.2s ease;
    margin-bottom: 4px;
    font-size: 14px;
    color: var(--mainColor) !important;
    background-color: var(--bgColor);
    border-radius: var(--br1);
  }

  .filter-option:hover {
    background: var(--hover-color, #f3f4f6);
  }

  .filter-option.selected {
    background: var(--mainColor-light, #dbeafe);
    color: var(--mainColor-dark, #1e40af);
    font-weight: 500;
  }

  /* حالات مختلفة */
  .no-data,
  .no-results {
    padding: 48px 24px !important;
    text-align: center;
    color: var(--text-secondary, #6b7280);
    font-size: 16px;
  }

  .loading-indicator {
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: center;
    padding: 16px !important;
    color: var(--text-secondary, #6b7280);
  }

  .spin {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .context-menu {
    position: fixed;
    background: var(--scColor, #ffffff);
    border-radius: var(--br1);
    box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1));
    z-index: 1000;
    animation: contextMenuFadeIn 0.15s ease-out;
  }

  @keyframes contextMenuFadeIn {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  /* تحسينات التجاوب */
  @media (max-width: 768px) {
    .controls {
      flex-direction: column;
      align-items: stretch;
      gap: 12px;
    }

    .Buttons {
      justify-content: space-between;
      width: 100%;
    }

    .search {
      max-width: 100%;
    }

    .export-menu {
      right: 0;
      left: auto;
    }

    .header,
    .tools-cell {
      min-width: 120px;
      padding: 8px 12px !important;
    }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
  }
</style>
