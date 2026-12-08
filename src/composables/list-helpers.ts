import type { Ref } from 'vue';

/* ─────────────── ADD ─────────────── */

/**
 * إضافة عنصر جديد إلى القائمة
 *
 * @param list - القائمة المغلفة بـ ref
 * @param item - العنصر المراد إضافته
 */
export function addItem<T>(list: Ref<T[]>, item: T): void {
  list.value.push(item);
}

/**
 * إضافة عنصر إلى القائمة بشرط عدم وجود عنصر آخر
 * يملك نفس قيمة المفتاح المحدد (مثل id)
 *
 * @param list - القائمة المغلفة بـ ref
 * @param key - المفتاح المستخدم للتحقق من التكرار
 * @param item - العنصر المراد إضافته
 */
export function addItemByKey<T extends Record<string, any>, K extends keyof T>(
  list: Ref<T[]>,
  key: K,
  item: T
): void {
  if (!list.value.some((i) => i[key] === item[key])) {
    list.value.push(item);
  }
}

/* ─────────────── REMOVE ─────────────── */

/**
 * حذف عنصر من القائمة باستخدام الـ index
 *
 * @param list - القائمة المغلفة بـ ref
 * @param index - موقع العنصر داخل المصفوفة
 */
export function removeItemByIndex<T>(list: Ref<T[]>, index: number): void {
  if (index > -1) {
    list.value.splice(index, 1);
  }
}

/**
 * حذف عنصر من القائمة باستخدام مفتاح وقيمة
 * (مثال: حذف عنصر عن طريق id)
 *
 * @param list - القائمة المغلفة بـ ref
 * @param key - المفتاح المستخدم للمقارنة
 * @param value - القيمة المراد حذف العنصر بناءً عليها
 */
export function removeItemByKey<T extends Record<string, any>, K extends keyof T>(
  list: Ref<T[]>,
  key: K,
  value: T[K]
): void {
  list.value = list.value.filter((item) => item[key] !== value);
}

/* ─────────────── UPDATE ─────────────── */

/**
 * تحديث جزئي (Patch) لعنصر داخل القائمة
 * يتم دمج القيم الجديدة مع القيم القديمة
 *
 * @param list - القائمة المغلفة بـ ref
 * @param key - المفتاح المستخدم للبحث عن العنصر
 * @param value - قيمة المفتاح للعنصر المطلوب
 * @param payload - القيم المراد تحديثها
 */
export function patchItemByKey<T extends Record<string, any>, K extends keyof T>(
  list: Ref<T[]>,
  key: K,
  value: T[K],
  payload: Partial<T>
): void {
  const item = list.value.find((i) => i[key] === value);
  if (item) Object.assign(item, payload);
}

/**
 * استبدال عنصر بالكامل داخل القائمة
 * يتم العثور على العنصر باستخدام المفتاح
 *
 * @param list - القائمة المغلفة بـ ref
 * @param key - المفتاح المستخدم للبحث
 * @param updatedItem - العنصر الجديد بالكامل
 */
export function replaceItemByKey<T extends Record<string, any>, K extends keyof T>(
  list: Ref<T[]>,
  key: K,
  updatedItem: T
): void {
  const index = list.value.findIndex((item) => item[key] === updatedItem[key]);

  if (index !== -1) {
    list.value[index] = updatedItem;
  }
}

/* ─────────────── UPSERT ─────────────── */

/**
 * إضافة عنصر جديد أو تحديثه إذا كان موجودًا مسبقًا
 * (Add or Update)
 *
 * @param list - القائمة المغلفة بـ ref
 * @param key - المفتاح المستخدم للتحقق من الوجود
 * @param item - العنصر المراد إضافته أو تحديثه
 */
export function upsertItemByKey<T extends Record<string, any>, K extends keyof T>(
  list: Ref<T[]>,
  key: K,
  item: T
): void {
  const index = list.value.findIndex((i) => i[key] === item[key]);

  if (index === -1) {
    list.value.push(item);
  } else {
    list.value[index] = item;
  }
}

/* ─────────────── UTILS ─────────────── */

/**
 * تفريغ القائمة بالكامل
 *
 * @param list - القائمة المغلفة بـ ref
 */
export function clearList<T>(list: Ref<T[]>): void {
  list.value.length = 0;
}

/**
 * استبدال القائمة بالكامل بقائمة جديدة
 *
 * @param list - القائمة المغلفة بـ ref
 * @param newList - القائمة الجديدة
 */
export function setList<T>(list: Ref<T[]>, newList: T[]): void {
  list.value = newList;
}

/**
 * إضافة عنصر إذا لم يكن موجودًا
 * أو حذفه إذا كان موجودًا (Toggle)
 *
 * @param list - القائمة المغلفة بـ ref
 * @param key - المفتاح المستخدم للمقارنة
 * @param item - العنصر المراد إضافته أو حذفه
 */
export function toggleItemByKey<T extends Record<string, any>, K extends keyof T>(
  list: Ref<T[]>,
  key: K,
  item: T
): void {
  const index = list.value.findIndex((i) => i[key] === item[key]);

  index === -1 ? list.value.push(item) : list.value.splice(index, 1);
}
