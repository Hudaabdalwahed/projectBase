import type { Ref } from 'vue';

/* ─────────────── UPDATE ─────────────── */

/**
 * تحديث جزئي (Patch) لكائن داخل Ref
 * يقوم بدمج القيم الجديدة مع القيم القديمة
 * ولا يحذف الخصائص غير الموجودة في payload
 *
 * @param item - الكائن المغلف بـ ref
 * @param payload - القيم المراد تحديثها جزئياً
 */
export function patchItem<T extends Record<string, any>>(item: Ref<T>, payload: Partial<T>): void {
  Object.assign(item.value, payload);
}

/**
 * استبدال الكائن بالكامل داخل Ref
 * يتم حذف القيم القديمة واستبدالها بـ newItem
 *
 * @param item - الكائن المغلف بـ ref
 * @param newItem - الكائن الجديد بالكامل
 */
export function replaceItem<T>(item: Ref<T>, newItem: T): void {
  item.value = newItem;
}

/* ─────────────── RESET ─────────────── */

/**
 * إعادة تعيين الكائن إلى قيمته الابتدائية
 * يتم استخدام structuredClone لتجنب مشاركة المرجع
 *
 * @param item - الكائن المغلف بـ ref
 * @param initialValue - القيمة الابتدائية الأصلية
 */
export function resetItem<T>(item: Ref<T>, initialValue: T): void {
  item.value = structuredClone(initialValue);
}
