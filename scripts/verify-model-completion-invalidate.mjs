/**
 * Headless regression for `/model <provider/id>` completion cache invalidation.
 *
 * The completion list is a session-lifetime channel cache (modelNodeCache):
 * `commandCompletions('/model …')` warms it once and serves the snapshot
 * synchronously until something invalidates it. A `/provider` catalog change
 * (add / edit / delete / OAuth sign-in-out) must invalidate it — otherwise a
 * deleted provider keeps showing up in `/model` completion until a model
 * switch or a restart (the reported bug), and an added one stays invisible.
 *
 * Pins the contract:
 *   1. the cache warms across every registered provider;
 *   2. without invalidation the snapshot is stale after the catalog shrinks
 *      (the buggy behavior this regression exists to catch);
 *   3. `channel.invalidateModelCompletion()` drops the cache synchronously;
 *   4. the next `/model ` keystroke refetches the fresh catalog — the
 *      deleted provider is gone, the survivor is listed.
 *
 * Run with plain node against the compiled lib (after `pnpm build`):
 * `node scripts/verify-model-completion-invalidate.mjs`
 */
import { createChannel } from '../lib/types/dsh-adapter/channel.js'
import { mountChannelUi } from '../lib/types/dsh-adapter/channel-ui.js'
import { modelNameFor } from '../lib/types/modelGroups.js'
import { settled } from './lib/term-test.mjs'

let failed = 0
function check(name, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}${extra ? `  (${extra})` : ''}`)
  if (!ok) failed += 1
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// The `llm` service seam the channel reads: the provider set is a live
// variable so the test can "delete" a provider by shrinking the catalog —
// the same observable the dsh-llm-pi-ai adapter produces when a profile is
// unset from the `llm-pi-ai` settings section.
let providerCatalog = [
  { id: 'deepseek', name: 'DeepSeek' },
  { id: 'my-gateway', name: 'My Gateway' },
]
const llmStub = {
  listProviders() {
    return providerCatalog.map(entry => ({ id: entry.id, name: entry.name }))
  },
  listModels(provider) {
    if (provider === 'deepseek') return Promise.resolve([{ provider, id: 'ds-1', name: 'DeepSeek 1' }])
    if (provider === 'my-gateway') return Promise.resolve([{ provider, id: 'gw-1', name: 'Gateway 1' }])
    return Promise.resolve([])
  },
}

const handlers = new Map()
const ctx = {
  on(event, handler) {
    handlers.set(event, handler)
    return () => handlers.delete(event)
  },
  get(service) {
    return service === 'llm' ? llmStub : undefined
  },
  logger: { warn() {} },
}

const stubAgentCtx = { on: () => () => {} }
const agent = {
  id: 'a1',
  status: 'idle',
  session: { id: 's1', seq: 0, events: [] },
  ctx: stubAgentCtx,
  followup() {},
  steer() {},
  inbox: { remove() { return true } },
}

const channel = createChannel(ctx, agent, {
  model: 'deepseek-chat',
  cwd: '/tmp',
  provider: 'deepseek',
  activity: false,
})

const completionNames = input => channel.commandCompletions(input).map(node => node.name)
const has = (names, spec) => names.some(name => name.endsWith(` ${spec}`))

// 1. Warm the session-lifetime cache across every registered provider.
check('completion warms both providers', await settled(() => {
  const names = completionNames('/model ')
  return names.length === 2 && has(names, 'my-gateway/gw-1') && has(names, 'deepseek/ds-1')
}, { timeoutMs: 4000 }), JSON.stringify(completionNames('/model ')))

// 2. The catalog shrinks: `/provider` deleted my-gateway. The cache is
//    session-lifetime, so without invalidation the stale snapshot lingers —
//    exactly the reported bug (deleted provider still visible in /model).
providerCatalog = providerCatalog.filter(entry => entry.id !== 'my-gateway')
check('stale snapshot still lists the deleted provider until invalidated',
  has(completionNames('/model '), 'my-gateway/gw-1'))

// 3. The fix: the catalog-changing path calls invalidateModelCompletion().
//    The cache is dropped synchronously — the next keystroke refetches.
channel.invalidateModelCompletion()
check('invalidateModelCompletion drops the cache synchronously',
  completionNames('/model ').length === 0, JSON.stringify(completionNames('/model ')))

// 4. The next `/model ` keystroke refetches the fresh catalog: the deleted
//    provider is gone, the survivor is listed.
check('completion refetches without the deleted provider', await settled(() => {
  const names = completionNames('/model ')
  return names.length === 1 && has(names, 'deepseek/ds-1') && !has(names, 'my-gateway/gw-1')
}, { timeoutMs: 4000 }), JSON.stringify(completionNames('/model ')))

// Host-advertised model badges decorate display names only: route IDs and the
// shared catalog stay intact, localization follows the active UI language with
// an English fallback, and absent or blank badges add nothing.
const { setLang, getLang } = await import('../lib/types/i18n.js')
const mount = mountChannelUi(ctx, channel, undefined, 'new')
providerCatalog = ['deepseek-account', 'deepseek-official', 'custom'].map(id => ({ id, name: id }))
const catalog = providerCatalog.flatMap(({ id: provider }) => [
  Object.freeze({
    provider, id: 'deepseek-flash', name: 'DeepSeek-V4.1-Flash',
    ...(provider === 'deepseek-official' ? {} : { badge: Object.freeze({ text: provider === 'custom' ? 'preview' : '1214', tone: 'info' }) }),
  }),
  Object.freeze({ provider, id: 'localized', name: 'Localized Model', badge: Object.freeze({ text: Object.freeze({ en: 'EN-tag', zh: '中文标记' }), tone: 'warning' }) }),
  Object.freeze({ provider, id: 'fallback', name: 'Fallback Model', badge: Object.freeze({ text: Object.freeze({ en: 'en-tag' }), tone: 'neutral' }) }),
  Object.freeze({ provider, id: 'blank-zh', name: 'Preview', badge: { text: { en: 'Beta', zh: ' ' } } }),
  Object.freeze({ provider, id: 'invisible', name: 'Preview', badge: { text: { en: 'Beta', zh: '\u200B' } } }),
  Object.freeze({ provider, id: 'joiner', name: 'Preview', badge: { text: { en: 'Beta', zh: '\u200D' } } }),
  Object.freeze({ provider, id: 'emoji', name: 'Preview', badge: { text: '👩‍💻' } }),
  Object.freeze({ provider, id: 'private', name: 'Preview', badge: { text: '\x1b^hidden\x1b\\\x98private\x9cBeta' } }),
  Object.freeze({ provider, id: 'c1', name: 'Preview', badge: { text: { en: 'Beta', zh: '\x9b31m\x9b0m' } } }),
  Object.freeze({ provider, id: 'passthrough', name: 'Preview', badge: { text: 'Be\x1bPtmux;\x07payload\x1b\\ta' } }),
  Object.freeze({ provider, id: 'nested', name: 'Preview', badge: { text: 'Be\x1bPtmux;\x1b\x1b]0;title\x1b\x1b\\hidden\x1b\\ta' } }),
  Object.freeze({ provider, id: 'formatting', name: 'Preview', badge: { text: { en: 'Beta', zh: '\u061c\x1b[3\x001m\x9b0\x7fm' } } }),
  Object.freeze({ provider, id: 'cancelled', name: 'Preview', badge: { text: '\x1b]0;title\x18Be\x1bPdata\x1ata' } }),
  Object.freeze({ provider, id: 'controls', name: 'Preview', badge: { text: 'Beta\x1b_hidden\x1b\\\x1bPprivate\x1b\\' } }),
  Object.freeze({ provider, id: 'blank', name: 'Blank Badge', badge: Object.freeze({ text: '  ', tone: 'info' }) }),
  Object.freeze({ provider, id: 'malformed', name: 'Malformed Badge', badge: Object.freeze({ text: null, tone: 'info' }) }),
  Object.freeze({ provider, id: 'multiline', name: 'Multiline', badge: Object.freeze({ text: '\x1b[31mnew\x1b[0m\r\nversion' }) }),
])
llmStub.listModels = async provider => catalog.filter(model => model.provider === provider)
const named = (models, provider, id) => {
  const model = models.find(model => model.provider === provider && model.id === id)
  return model && modelNameFor(model, getLang())
}
setLang('en')
const modelsEn = await mount.channel.listModels()
check('English badge text follows the active UI language',
  providerCatalog.every(({ id }) => named(modelsEn, id, 'localized') === 'Localized Model EN-tag'))
check('localized badge falls back to English',
  providerCatalog.every(({ id }) => named(modelsEn, id, 'fallback') === 'Fallback Model en-tag'))
setLang('zh')
check('a previously opened picker relabels its rows without reloading',
  Object.isFrozen(modelsEn) && named(modelsEn, 'custom', 'localized') === 'Localized Model 中文标记')
const models = await mount.channel.listModels()
check('Chinese badge text follows the active UI language',
  providerCatalog.every(({ id }) => named(models, id, 'localized') === 'Localized Model 中文标记'))
check('missing active-language translation falls back to English',
  providerCatalog.every(({ id }) => named(models, id, 'fallback') === 'Fallback Model en-tag'))
check('blank translation falls back to English', named(models, 'custom', 'blank-zh') === 'Preview Beta')
check('invisible translation falls back to English', named(models, 'custom', 'invisible') === 'Preview Beta')
check('a zero-cell translation falls back to English', named(models, 'custom', 'joiner') === 'Preview Beta')
check('joiners inside visible emoji are preserved', named(models, 'custom', 'emoji') === 'Preview 👩‍💻')
check('private control strings are omitted', named(models, 'custom', 'private') === 'Preview Beta')
check('C1 formatting alone falls back to English', named(models, 'custom', 'c1') === 'Preview Beta')
check('a bell inside DCS does not expose the payload', named(models, 'custom', 'passthrough') === 'Preview Beta')
check('a doubled escape inside tmux passthrough does not end the outer string', named(models, 'custom', 'nested') === 'Preview Beta')
check('ignored bytes in styles and bidi marks alone do not suppress fallback', named(models, 'custom', 'formatting') === 'Preview Beta')
check('text following a cancelled control string survives', named(models, 'custom', 'cancelled') === 'Preview Beta')
check('terminal control strings do not leak their payload', named(models, 'custom', 'controls') === 'Preview Beta')
check('badges are specific to the provider, even for identical model ids',
  named(models, 'deepseek-account', 'deepseek-flash') === 'DeepSeek-V4.1-Flash 1214'
    && named(models, 'custom', 'deepseek-flash') === 'DeepSeek-V4.1-Flash preview',
  JSON.stringify(models.filter(model => model.id === 'deepseek-flash').map(model => model.name)))
check('blank badge leaves the display name untouched',
  providerCatalog.every(({ id }) => named(models, id, 'blank') === 'Blank Badge'))
check('malformed badge leaves the display name untouched without throwing',
  providerCatalog.every(({ id }) => named(models, id, 'malformed') === 'Malformed Badge'))
check('official Flash without a badge keeps its plain name',
  named(models, 'deepseek-official', 'deepseek-flash') === 'DeepSeek-V4.1-Flash')
check('badges are plain, single-line display text',
  named(models, 'custom', 'multiline') === 'Multiline new version')
check('display decoration preserves route identities',
  [modelsEn, models].every(list => list.length === catalog.length
    && list.every((model, index) => model.id === catalog[index].id && model.provider === catalog[index].provider)))
check('display decoration never modifies the shared catalog',
  catalog.every(model => !['1214', 'EN-tag', '中文标记', 'en-tag'].some(text => model.name.includes(text))))
channel.invalidateModelCompletion()
check('model completion shows the badged display name', await settled(() => channel.commandCompletions('/model ')
  .some(node => node.name.endsWith('deepseek-account/deepseek-flash') && node.description === 'DeepSeek-V4.1-Flash 1214')))
let extraReads = 0
llmStub.listModels = async () => { extraReads += 1; throw new Error('temporarily offline') }
setLang('en')
check('language switch relabels existing routes synchronously without fetching the catalog',
  channel.commandCompletions('/model ').some(node => node.name.endsWith('deepseek-account/localized')
    && node.description === 'Localized Model EN-tag') && extraReads === 0)
setLang('zh')
check('switching back restores localized completion badge text', channel.commandCompletions('/model ')
  .some(node => node.name.endsWith('deepseek-account/localized') && node.description === 'Localized Model 中文标记'))

// A load spanning a language switch should serve both languages from one read.
let resolveInFlight
const inFlight = new Promise(resolve => { resolveInFlight = resolve })
const reads = new Map()
llmStub.listModels = async provider => {
  reads.set(provider, (reads.get(provider) ?? 0) + 1)
  const list = await inFlight
  return list.filter(model => model.provider === provider)
}
channel.invalidateModelCompletion()
setLang('en')
check('a pending catalog load starts empty', channel.commandCompletions('/model ').length === 0)
setLang('zh')
check('a second language can query the pending catalog', channel.commandCompletions('/model ').length === 0)
resolveInFlight(catalog)
await new Promise(resolve => setImmediate(resolve))
check('a pending load uses the language at display time', channel.commandCompletions('/model ')
  .some(node => node.name.endsWith('deepseek-account/localized') && node.description === 'Localized Model 中文标记'))
setLang('en')
check('switching back reuses the loaded catalog', channel.commandCompletions('/model ')
  .some(node => node.name.endsWith('deepseek-account/localized') && node.description === 'Localized Model EN-tag'))
check('only one catalog load per provider spans both language switches',
  providerCatalog.every(({ id }) => reads.get(id) === 1))

// A faulty provider must not leave a throwing getter in the render path.
llmStub.listModels = async provider => {
  if (provider === 'deepseek-account') return [
    { provider, id: 'bad', get name() { throw new Error('bad name') } },
    { provider, id: 'good', name: 'Sibling' },
  ]
  if (provider === 'deepseek-official') return [
    { provider, id: 'plain', name: 'Plain', badge: { get text() { throw new Error('bad badge') } } },
  ]
  class Route {
    get provider() { return provider }
    get id() { return 'ok' }
    get name() { return 'Healthy' }
    get inputModalities() { return ['text', 'image'] }
    get description() { return 'Example model' }
  }
  return [new Route(), { provider, id: 'extra', name: 'Safe', localizedNames: { en: 'Injected' } }]
}
const projected = await mount.channel.listModels()
const healthy = projected.find(model => model.provider === 'custom' && model.id === 'ok')
check('prototype-backed routes retain identity, description and input modalities',
  healthy?.description === 'Example model' && healthy?.inputModalities?.includes('image'))
check('a broken row does not hide another model on its provider',
  named(projected, 'deepseek-account', 'good') === 'Sibling')
check('unreadable badges leave the base name intact',
  named(projected, 'deepseek-official', 'plain') === 'Plain')
check('provider extensions cannot override the projected translations',
  named(projected, 'custom', 'extra') === 'Safe')
channel.invalidateModelCompletion()
check('healthy completions survive unreadable metadata from other providers', await settled(() =>
  mount.channel.commandCompletions('/model ').some(node => node.description === 'Healthy' && node.name.endsWith('custom/ok'))))
mount.dispose()

if (failed === 0) {
  console.log('verify-model-completion-invalidate: all checks passed')
} else {
  console.error(`verify-model-completion-invalidate: ${failed} FAILURE(S)`)
}
process.exit(failed === 0 ? 0 : 1)
