<!-- <script setup lang="ts">
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from "vue";
import { useSafeI18n } from "@utils/translate";

const props = defineProps<{
  options: any[];
  title?: string;
  keyValue?: string;
  keyShow?: string;
  multiple?: boolean;
  helpText?: string;
  style?: string;
  filterKey?: string;
  filterValue?: any;
}>();

const model = defineModel<(string | number)[] | string | number | null>();

const activeModel = computed<(string | number)[]>({
  get() {
    if (!model.value) return [];
    return Array.isArray(model.value) ? model.value : [model.value];
  },
  set(value) {
    if (props.multiple) {
      // إرجاع مصفوفة فارغة إذا كان null
      model.value = value.length ? value : [];
    } else {
      model.value = value[0] ?? null;
    }
  },
});

const { t } = useI18n();
const emit = defineEmits(["focus"]);

const searchQuery = ref("");
const isOpen = ref(false);
const searchInputRef = ref<HTMLInputElement | null>(null);

const wrapperRef = ref<HTMLElement | null>(null);
const dropdownRef = ref<HTMLElement | null>(null);

const dropdownStyle = ref({
  top: "0px",
  left: "0px",
  width: "0px",
});

// ---------- فلترة ----------
const filteredOptions = computed(() => {
  let result = props.options;

  if (props.filterKey && props.filterValue != null) {
    result = result.filter(
      (item) => item[props.filterKey] === props.filterValue
    );
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase();
    result = result.filter((item) => {
      const text = props.keyShow ? item[props.keyShow] : item;
      return String(t(text)).toLowerCase().includes(q);
    });
  }

  return result;
});

const selectedDisplay = computed(() => {
  const list = activeModel.value;

  if (!props.multiple) {
    if (!list.length) return t("اختر...");

    const item = props.options.find((item) => {
      const value = props.keyValue ? item[props.keyValue] : item;
      return list.includes(value);
    });

    return item ? t(props.keyShow ? item[props.keyShow] : item) : t("اختر...");
  }

  // إذا كان multiple select
  if (!list.length) return t("اختر...");

  // عرض عدد العناصر المختارة من الإجمالي
  const totalCount = props.options.length;
  const selectedCount = list.length;

  if (selectedCount === totalCount) {
    return t("تم تحديد الكل") + ` (${selectedCount}/${totalCount})`;
  }

  return t("تم تحديد") + ` ${selectedCount} ` + t("من") + ` ${totalCount}`;
});

// ---------- تحديد / إلغاء تحديد ----------
const toggleOption = (item: any) => {
  const value = props.keyValue ? item[props.keyValue] : item;
  const current = [...activeModel.value];

  if (props.multiple) {
    const i = current.indexOf(value);
    i > -1 ? current.splice(i, 1) : current.push(value);
  } else {
    current.splice(0, current.length, value);
    closeDropdown();
  }

  activeModel.value = current;
};

// ---------- تحديد الكل (للمصفوفة المفلترة) ----------
const selectAll = () => {
  if (!props.multiple) return;

  const current = [...activeModel.value];
  const valuesToAdd = filteredOptions.value.map((item) =>
    props.keyValue ? item[props.keyValue] : item
  );

  // إضافة القيم غير الموجودة فقط
  valuesToAdd.forEach((value) => {
    if (!current.includes(value)) {
      current.push(value);
    }
  });

  activeModel.value = current;
};

// ---------- إلغاء تحديد الكل (للمصفوفة المفلترة) ----------
const deselectAll = () => {
  if (!props.multiple) return;

  const current = [...activeModel.value];
  const valuesToRemove = filteredOptions.value.map((item) =>
    props.keyValue ? item[props.keyValue] : item
  );

  // إزالة القيم الموجودة فقط
  activeModel.value = current.filter(
    (value) => !valuesToRemove.includes(value)
  );
};

// ---------- تحديد/إلغاء تحديد الكل حسب الحالة الحالية ----------
const toggleSelectAll = () => {
  if (!props.multiple) return;

  // تحقق إذا كانت جميع العناصر المفلترة مختارة
  const filteredValues = filteredOptions.value.map((item) =>
    props.keyValue ? item[props.keyValue] : item
  );

  const allFilteredSelected = filteredValues.every((value) =>
    activeModel.value.includes(value)
  );

  if (allFilteredSelected) {
    deselectAll();
  } else {
    selectAll();
  }
};

// ---------- هل تم تحديد كل العناصر المفلترة؟ ----------
const isAllFilteredSelected = computed(() => {
  if (!props.multiple || filteredOptions.value.length === 0) return false;

  const filteredValues = filteredOptions.value.map((item) =>
    props.keyValue ? item[props.keyValue] : item
  );

  return filteredValues.every((value) => activeModel.value.includes(value));
});

// ---------- حساب موضع القائمة ----------
const updateDropdownPosition = () => {
  if (!wrapperRef.value || !dropdownRef.value) return;

  const rect = wrapperRef.value.getBoundingClientRect();

  dropdownStyle.value = {
    top: rect.bottom + window.scrollY + "px",
    left: rect.left + window.scrollX + "px",
    width: rect.width + "px",
  };
};

// ---------- فتح ----------
const openDropdown = () => {
  if (isOpen.value) return;

  isOpen.value = true;

  nextTick(() => {
    updateDropdownPosition();
    searchInputRef.value?.focus();
    emit("focus");
  });
};

// ---------- إغلاق ----------
const closeDropdown = () => {
  isOpen.value = false;
  searchQuery.value = "";
};

// ---------- إغلاق عند النقر خارج ----------
const handleClickOutside = (e: MouseEvent) => {
  if (!wrapperRef.value) return;

  if (
    !wrapperRef.value.contains(e.target as Node) &&
    !dropdownRef.value?.contains(e.target as Node)
  ) {
    closeDropdown();
  }
};

// ---------- أحداث الشاشة ----------
const handleResizeOrScroll = () => {
  if (isOpen.value) updateDropdownPosition();
};

onMounted(() => {
  window.addEventListener("scroll", handleResizeOrScroll, true);
  window.addEventListener("resize", handleResizeOrScroll);
  document.addEventListener("click", handleClickOutside);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleResizeOrScroll, true);
  window.removeEventListener("resize", handleResizeOrScroll);
  document.removeEventListener("click", handleClickOutside);
});

// ---------- تصفير عند تغيير الفلتر ----------
watch(
  () => props.filterValue,
  () => {
    activeModel.value = [];
  }
);
</script>

<template>
  <div class="searchable-select" :style="props.style || ''" ref="wrapperRef">
    <label v-if="props.title" class="label">{{ t(props.title) }}</label>

    <div
      class="select-trigger"
      @click="isOpen ? closeDropdown() : openDropdown()"
    >
      <div class="select-display">{{ selectedDisplay }}</div>
      <span class="arrow" :class="{ open: isOpen }">▼</span>
    </div>

    <p v-if="props.helpText" class="help-text">{{ props.helpText }}</p>
  </div>

  <Teleport to="body">
    <div
      v-if="isOpen"
      class="options-container floating"
      ref="dropdownRef"
      :style="dropdownStyle"
    >
      <input
        ref="searchInputRef"
        v-model="searchQuery"
        :placeholder="t('ابحث...')"
        class="search-input"
      />

      <div class="options-list">
        <div
          v-if="multiple && filteredOptions.length > 0"
          class="select-all-options"
        >
          <div class="option select-all" @click="toggleSelectAll">
            <span class="checkbox">
              {{ isAllFilteredSelected ? "✓" : "" }}
            </span>
            {{ t(isAllFilteredSelected ? "إلغاء تحديد الكل" : "تحديد الكل") }}
            <span class="select-all-count">
              ({{ activeModel.length }}/{{ options.length }})
            </span>
          </div>

          <div
            class="option clear-all"
            @click="activeModel = []"
            v-if="activeModel.length > 0"
          >
            {{ t("إزالة الكل") }}
          </div>

          <div class="separator"></div>
        </div>

        <div
          v-for="(item, i) in filteredOptions"
          :key="i"
          class="option"
          :class="{
            selected: activeModel.includes(
              props.keyValue ? item[props.keyValue] : item
            ),
          }"
          @click="toggleOption(item)"
        >
          <span v-if="props.multiple" class="checkbox">
            {{
              activeModel.includes(props.keyValue ? item[props.keyValue] : item)
                ? "✓"
                : ""
            }}
          </span>

          {{ t(props.keyShow ? item[props.keyShow] : item) }}
        </div>

        <div v-if="filteredOptions.length === 0" class="no-results">
          {{ t("لا توجد نتائج") }}
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.searchable-select {
  position: relative;
  width: 100% !important;
  direction: rtl !important;
  max-width: 300px;
  margin: auto;
}

.label {
  margin-bottom: 0.4rem;
  font-weight: 500;
  display: block;
}

.select-trigger {
  border: 1px solid #d1d5db;
  border-radius: var(--br1);
  background: #fff;
  padding: 0.5rem 2.5rem 0.5rem 1rem;
  min-height: 42px;
  display: flex;
  align-items: center;
  cursor: pointer;
  position: relative;
  transition: border-color 0.2s;
}

.select-trigger:hover {
  border-color: #6b7280;
}

.select-display {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrow {
  position: absolute;
  right: 1rem;
  color: #6b7280;
  transition: transform 0.2s;
  font-size: 0.8rem;
}

.arrow.open {
  transform: rotate(180deg);
}

.help-text {
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #6b7280;
}

/* القائمة العائمة */
.floating {
  position: absolute;
  z-index: 9999;
}

.options-container {
  max-height: 320px;
  border: 1px solid #d1d5db;
  border-radius: var(--br1);
  background: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.search-input {
  padding: 0.75rem 1rem;
  border: none;
  border-bottom: 1px solid #e5e7eb;
  outline: none;
  font-size: 0.875rem;
  direction: rtl;
}

.search-input:focus {
  border-bottom-color: #3b82f6;
}

.options-list {
  max-height: 250px;
  overflow-y: auto;
  direction: rtl;
}

.select-all-options {
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.option {
  padding: 0.75rem 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background-color 0.15s;
  font-size: 0.875rem;
}

.option:hover {
  background-color: #f3f4f6;
}

.option.selected {
  background-color: #eff6ff;
  font-weight: 500;
}

.option.select-all {
  font-weight: 600;
  color: #1f2937;
}

.option.clear-all {
  color: #ef4444;
  font-weight: 500;
}

.option.clear-all:hover {
  background-color: #fee2e2;
}

.checkbox {
  width: 16px;
  height: 16px;
  border: 2px solid #d1d5db;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
}

.option.selected .checkbox {
  background-color: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.select-all .checkbox {
  border-color: #6b7280;
}

.select-all-count {
  margin-right: auto;
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: normal;
}

.separator {
  height: 1px;
  background: #e5e7eb;
  margin: 0.25rem 0;
}

.no-results {
  padding: 1.5rem 1rem;
  text-align: center;
  color: #6b7280;
  font-style: italic;
}

/* شريط التمرير */
.options-list::-webkit-scrollbar {
  width: 6px;
}

.options-list::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.options-list::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.options-list::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style> -->

<script setup lang="ts">
  import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
  import { safeT } from '@/i18n/safet'

  const props = defineProps<{
    options: any[]
    title?: string
    keyValue?: string
    keyShow?: string
    multiple?: boolean
    helpText?: string
    style?: string
    filterKey?: string
    filterValue?: any
  }>()

  const model = defineModel<(string | number)[] | string | number | null>()

  const emit = defineEmits(['focus'])

  const wrapperRef = ref<HTMLElement | null>(null)
  const dropdownRef = ref<HTMLElement | null>(null)
  const searchInputRef = ref<HTMLInputElement | null>(null)

  const isOpen = ref(false)
  const searchQuery = ref('')

  /* =========================
   Normalize model
========================= */
  const activeModel = computed<(string | number)[]>({
    get() {
      if (!model.value) return []
      return Array.isArray(model.value) ? model.value : [model.value]
    },
    set(val) {
      model.value = props.multiple ? val : (val[0] ?? null)
    },
  })

  /* =========================
   Filtering
========================= */
  const filteredOptions = computed(() => {
    let list = props.options

    if (props.filterKey && props.filterValue != null) {
      list = list.filter(i => i[props.filterKey!] === props.filterValue)
    }

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      list = list.filter(item => {
        const text = props.keyShow ? item[props.keyShow] : item
        return String(safeT(text)).toLowerCase().includes(q)
      })
    }

    return list
  })

  const selectedDisplay = computed(() => {
    if (!activeModel.value.length) return safeT('اختر...')

    if (!props.multiple) {
      const item = props.options.find(
        o => (props.keyValue ? o[props.keyValue] : o) === activeModel.value[0]
      )
      return item ? safeT(props.keyShow ? item[props.keyShow] : item) : safeT('اختر...')
    }

    const total = props.options.length
    const selected = activeModel.value.length

    if (selected === total) {
      return `${safeT('تم تحديد الكل')} (${selected}/${total})`
    }

    return `${safeT('تم تحديد')} ${selected} ${safeT('من')} ${total}`
  })

  const getValue = (item: any) => (props.keyValue ? item[props.keyValue] : item)

  const toggleOption = (item: any) => {
    const value = getValue(item)
    const current = [...activeModel.value]

    if (props.multiple) {
      const i = current.indexOf(value)
      i > -1 ? current.splice(i, 1) : current.push(value)
    } else {
      current.splice(0, current.length, value)
      closeDropdown()
    }

    activeModel.value = current
  }

  const filteredValues = computed(() => filteredOptions.value.map(getValue))

  const isAllFilteredSelected = computed(
    () =>
      filteredValues.value.length > 0 &&
      filteredValues.value.every(v => activeModel.value.includes(v))
  )

  const isPartialFilteredSelected = computed(() => {
    const count = filteredValues.value.filter(v => activeModel.value.includes(v)).length

    return count > 0 && count < filteredValues.value.length
  })

  const toggleSelectAll = () => {
    if (isAllFilteredSelected.value) {
      activeModel.value = activeModel.value.filter(v => !filteredValues.value.includes(v))
    } else {
      const merged = new Set([...activeModel.value, ...filteredValues.value])
      activeModel.value = Array.from(merged)
    }
  }

  /* =========================
   Dropdown position
========================= */
  const dropdownStyle = ref({})

  const updatePosition = () => {
    if (!wrapperRef.value || !dropdownRef.value) return
    const r = wrapperRef.value.getBoundingClientRect()

    dropdownStyle.value = {
      top: `${r.bottom + window.scrollY}px`,
      left: `${r.left + window.scrollX}px`,
      width: `${r.width}px`,
    }
  }

  /* =========================
   Open / Close
========================= */
  const openDropdown = () => {
    if (isOpen.value) return
    isOpen.value = true

    nextTick(() => {
      updatePosition()
      searchInputRef.value?.focus()
      emit('focus')
    })
  }

  const closeDropdown = () => {
    isOpen.value = false
    searchQuery.value = ''
  }

  /* =========================
   Outside click (SAFE)
========================= */
  const handlePointerDown = (e: PointerEvent) => {
    if (
      wrapperRef.value?.contains(e.target as Node) ||
      dropdownRef.value?.contains(e.target as Node)
    ) {
      return
    }
    closeDropdown()
  }

  /* =========================
   Lifecycle
========================= */
  onMounted(() => {
    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', handlePointerDown)
    window.removeEventListener('scroll', updatePosition, true)
    window.removeEventListener('resize', updatePosition)
  })

  /* =========================
   Reset on external filter
========================= */
  watch(
    () => props.filterValue,
    () => {
      activeModel.value = []
    }
  )
</script>

<template>
  <div class="searchable-select" ref="wrapperRef" :style="props.style">
    <label v-if="props.title" class="label">{{ safeT(props.title) }}</label>

    <div class="select-trigger" @click="isOpen ? closeDropdown() : openDropdown()">
      <div class="select-display">{{ selectedDisplay }}</div>
      <span class="arrow" :class="{ open: isOpen }">▼</span>
    </div>

    <p v-if="props.helpText" class="help-text">{{ props.helpText }}</p>
  </div>

  <Teleport to="body">
    <div
      v-if="isOpen"
      ref="dropdownRef"
      class="options-container floating"
      :style="dropdownStyle"
      @pointerdown.stop
      @click.stop
    >
      <input
        ref="searchInputRef"
        v-model="searchQuery"
        class="search-input"
        :placeholder="safeT('ابحث...')"
      />

      <div class="options-list">
        <div v-if="props.multiple && filteredOptions.length" class="select-all-options">
          <div class="option select-all" @click="toggleSelectAll">
            <span class="checkbox">
              {{ isAllFilteredSelected ? '✓' : isPartialFilteredSelected ? '−' : '' }}
            </span>
            {{ safeT(isAllFilteredSelected ? 'إلغاء تحديد الكل' : 'تحديد الكل') }}
          </div>
          <div class="separator"></div>
        </div>

        <div
          v-for="(item, i) in filteredOptions"
          :key="i"
          class="option"
          :class="{ selected: activeModel.includes(getValue(item)) }"
          @click="toggleOption(item)"
        >
          <span v-if="props.multiple" class="checkbox">
            {{ activeModel.includes(getValue(item)) ? '✓' : '' }}
          </span>
          {{ safeT(props.keyShow ? item[props.keyShow] : item) }}
        </div>

        <div v-if="!filteredOptions.length" class="no-results">
          {{ safeT('لا توجد نتائج') }}
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
  .searchable-select {
    position: relative;
    width: 100% !important;
    direction: rtl !important;
    max-width: 300px;
    margin: auto;
  }

  .label {
    margin-bottom: 0.4rem;
    font-weight: 500;
    display: block;
  }

  .select-trigger {
    border: 1px solid #d1d5db;
    border-radius: var(--br1);
    background: #fff;
    padding: 0.5rem 2.5rem 0.5rem 1rem;
    min-height: 42px;
    display: flex;
    align-items: center;
    cursor: pointer;
    position: relative;
    transition: border-color 0.2s;
  }

  .select-trigger:hover {
    border-color: #6b7280;
  }

  .select-display {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .arrow {
    position: absolute;
    right: 1rem;
    color: #6b7280;
    transition: transform 0.2s;
    font-size: 0.8rem;
  }

  .arrow.open {
    transform: rotate(180deg);
  }

  .help-text {
    margin-top: 0.25rem;
    font-size: 0.875rem;
    color: #6b7280;
  }

  /* القائمة العائمة */
  .floating {
    position: absolute;
    z-index: 9999;
  }

  .options-container {
    max-height: 320px;
    border: 1px solid #d1d5db;
    border-radius: var(--br1);
    background: white;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .search-input {
    padding: 0.75rem 1rem;
    border: none;
    border-bottom: 1px solid #e5e7eb;
    outline: none;
    font-size: 0.875rem;
    direction: rtl;
  }

  .search-input:focus {
    border-bottom-color: #3b82f6;
  }

  .options-list {
    max-height: 250px;
    overflow-y: auto;
    direction: rtl;
  }

  .select-all-options {
    border-bottom: 1px solid #e5e7eb;
    background: #f9fafb;
  }

  .option {
    padding: 0.75rem 1rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: background-color 0.15s;
    font-size: 0.875rem;
  }

  .option:hover {
    background-color: #f3f4f6;
  }

  .option.selected {
    background-color: #eff6ff;
    font-weight: 500;
  }

  .option.select-all {
    font-weight: 600;
    color: #1f2937;
  }

  .option.clear-all {
    color: #ef4444;
    font-weight: 500;
  }

  .option.clear-all:hover {
    background-color: #fee2e2;
  }

  .checkbox {
    width: 16px;
    height: 16px;
    border: 2px solid #d1d5db;
    border-radius: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    flex-shrink: 0;
  }

  .option.selected .checkbox {
    background-color: #3b82f6;
    border-color: #3b82f6;
    color: white;
  }

  .select-all .checkbox {
    border-color: #6b7280;
  }

  .select-all-count {
    margin-right: auto;
    font-size: 0.75rem;
    color: #6b7280;
    font-weight: normal;
  }

  .separator {
    height: 1px;
    background: #e5e7eb;
    margin: 0.25rem 0;
  }

  .no-results {
    padding: 1.5rem 1rem;
    text-align: center;
    color: #6b7280;
    font-style: italic;
  }

  /* شريط التمرير */
  .options-list::-webkit-scrollbar {
    width: 6px;
  }

  .options-list::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  .options-list::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;
  }

  .options-list::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8;
  }
</style>
