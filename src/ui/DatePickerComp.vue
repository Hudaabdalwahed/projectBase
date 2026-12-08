<script setup lang="ts">
  import { watch, computed, ref } from 'vue'
  import dayjs from 'dayjs'
  import customParseFormat from 'dayjs/plugin/customParseFormat'
  import utc from 'dayjs/plugin/utc'
  import { safeT } from '@/i18n/safet'

  // تفعيل الإضافات الضرورية
  dayjs
  dayjs.extend(customParseFormat)
  dayjs.extend(utc)

  const props = defineProps<{
    title?: string
    readonly?: boolean
    helpText?: string
    style?: string
    preventFuture?: boolean // منع اختيار تاريخ مستقبلي
    minDate?: string // تاريخ أدنى مسموح (YYYY-MM-DD)
  }>()

  const model = defineModel<string | undefined>({ default: undefined })

  // هذا هو اللي بنعرضه في الـ input
  const rawDate = ref<string>('')

  // تاريخ اليوم بصيغة YYYY-MM-DD
  const todayStr = dayjs().format('YYYY-MM-DD')

  // دالة تحويل التاريخ من/إلى النموذج بأمان 100% باستخدام dayjs
  const syncDate = (inputValue: string | undefined) => {
    if (!inputValue) {
      rawDate.value = ''
      model.value = undefined
      return
    }

    // نضمن إنو الصيغة YYYY-MM-DD
    const parsed = dayjs(inputValue, 'YYYY-MM-DD', true) // strict mode
    if (parsed.isValid()) {
      rawDate.value = parsed.format('YYYY-MM-DD')
      model.value = parsed.format('YYYY-MM-DD')
    } else {
      console.warn('تاريخ غير صالح:', inputValue)
      rawDate.value = ''
      model.value = undefined
    }
  }

  // لما يختار المستخدم تاريخ من الـ input (حتى لو Android 15 غريب الأطوار)
  watch(rawDate, newVal => {
    if (!newVal) {
      model.value = undefined
      return
    }
    1

    // الحل السحري: dayjs بتفهم input type="date" مهما صار
    const date = dayjs(newVal) // dayjs بتعامل مع التوقيت المحلي تلقائيًا
    model.value = date.format('YYYY-MM-DD')
  })

  // لما يجي تاريخ من قاعدة البيانات (عند التعديل)
  watch(
    () => model.value,
    dbValue => {
      syncDate(dbValue)
    },
    { immediate: true }
  )

  // minDate نظيفة
  const minDateClean = computed(() => {
    if (!props.minDate) return undefined
    return dayjs(props.minDate).format('YYYY-MM-DD')
  })
</script>

<template>
  <div class="input" :style="props.style || ''">
    <label v-if="props.title" class="label">
      {{ safeT(props.title) }}
    </label>

    <input
      v-model="rawDate"
      type="date"
      :readonly="props.readonly"
      :max="props.preventFuture ? todayStr : undefined"
      :min="minDateClean"
      class="date-input"
      dir="ltr"
    />

    <p v-if="props.helpText" class="help-text">{{ props.helpText }}</p>
  </div>
</template>
