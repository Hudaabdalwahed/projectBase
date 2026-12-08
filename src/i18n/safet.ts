import type { Composer } from 'vue-i18n';
import { i18n } from './index';

export function safeT(key: string): string {
  const composer = i18n.global as Composer;

  if (!composer.te(key)) {
    return key;
  }

  const result = composer.t(key);

  return typeof result === 'string' ? result : key;
}
