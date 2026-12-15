import { cleanStatusFieldText } from './sanitize.js'
import { createTokenizer } from '../ink/termio/tokenize.js'
import { stringWidth } from '../ink/stringWidth.js'
import { getLang } from '../i18n.js'

// DCS, SOS, PM and APC carry opaque data up to ST. Pairing ESC with a
// non-backslash also consumes the doubled ESC in tmux passthrough, so an
// encoded inner ST cannot expose the rest of the payload.
const CONTROL_STRING = /\x1b[PX^_](?:[^\x1b]|\x1b[^\\])*(?:\x1b\\|\x1b?$)/gu

/** Badges are optional on older hosts. A picker row has room for one plain line. */
function plainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  // Ignore NUL/DEL in styles, drop the Arabic letter mark and expand C1.
  const normalized = value
    .replace(/[\x00\x7f\u061c]/gu, '')
    .replace(/[\x90\x98\x9b-\x9f]/gu, c => '\x1b' + String.fromCharCode(c.charCodeAt(0) - 0x40))
  // CAN and SUB cancel any incomplete sequence. Restart parsing after them.
  const text = normalized.includes('\x1b')
    ? normalized.split(/[\x18\x1a]/u).flatMap(part => createTokenizer().feed(part.replace(CONTROL_STRING, '')))
      .filter(token => token.type === 'text').map(token => token.value).join('')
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
