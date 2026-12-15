import { cleanStatusFieldText } from './sanitize.js'
import { createTokenizer } from '../ink/termio/tokenize.js'
import { stringWidth } from '../ink/stringWidth.js'
import { getLang } from '../i18n.js'

/** Badges are optional on older hosts. A picker row has room for one plain line. */
function plainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  // Normalize C1 control strings, SOS and PM to the tokenizer's APC form.
  const normalized = value.replace(/\x1b[X^]|[\x90\x98\x9d-\x9f]/gu, '\x1b_').replace(/\x9c/gu, '\x1b\\')
  const text = normalized.includes('\x1b')
    ? createTokenizer().feed(normalized).filter(token => token.type === 'text').map(token => token.value).join('')
    : normalized
  const clean = cleanStatusFieldText(text, Infinity)
  return stringWidth(clean) > 0 ? clean : ''
}

/** Snapshot provider data once. Only inert strings cross the UI boundary. */
export function modelDisplayNames(name: string, badge: unknown) {
  if (!badge || typeof badge !== 'object' || !('text' in badge)) return { name }
  const { text } = badge
  const translations = text && typeof text === 'object' ? text as Record<string, unknown> : undefined
  const en = plainText(translations ? translations.en : text)
  const zh = translations ? plainText(translations.zh) || en : en
  const label = (suffix: string) => suffix ? `${name} ${suffix}` : name
  if (en === zh) return { name: label(en) }
  const localizedNames = { en: label(en), zh: label(zh) }
  return { name: localizedNames[getLang()], localizedNames }
}
