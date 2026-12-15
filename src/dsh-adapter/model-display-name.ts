import { cleanStatusFieldText } from './sanitize.js'
import { createTokenizer } from '../ink/termio/tokenize.js'
import { getLang } from '../i18n.js'

/** Badges are optional on older hosts. A picker row has room for one plain line. */
function plainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  const text = value.includes('\x1b')
    ? createTokenizer().feed(value).filter(token => token.type === 'text').map(token => token.value).join('')
    : value
  return cleanStatusFieldText(text, Infinity)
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
