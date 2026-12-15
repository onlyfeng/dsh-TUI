import stripAnsi from 'strip-ansi'
import { getLang } from '../i18n.js'

/** Badges are optional on older hosts. A picker row has room for one plain line. */
function plainText(value: unknown): string {
  return typeof value === 'string' ? stripAnsi(value).replace(/[\p{Cc}\u2028\u2029]+/gu, ' ').trim() : ''
}

/** Localize only the display label. Never change the model id or host record. */
export function modelDisplayName(name: string, badge: unknown): string {
  if (!badge || typeof badge !== 'object' || !('text' in badge)) return name
  const { text } = badge
  const translations = text && typeof text === 'object' ? text as Record<string, unknown> : undefined
  const suffix = translations ? plainText(translations[getLang()]) || plainText(translations.en) : plainText(text)
  return suffix ? `${name} ${suffix}` : name
}
