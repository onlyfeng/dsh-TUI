import assert from 'node:assert/strict'
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseEntryYaml } from '@deepseek-ai/cordis-plugin-include'
import { interpolate } from '@deepseek-ai/cordis-plugin-loader'
import { ensurePackagedPresets, packagedPresetRoot } from '../lib/types/dsh-adapter/packaged-presets.js'

const workspace = new URL('..', import.meta.url)
const packagedRoot = join(fileURLToPath(workspace), 'presets')
const temporary = await mkdtemp(join(tmpdir(), 'dsh-tui-presets-'))

try {
  assert.equal(packagedPresetRoot(), packagedRoot)
  const dshHome = join(temporary, 'home')
  assert.deepEqual(ensurePackagedPresets({ dshHome, sourceRoot: packagedRoot }), [
    { id: 'liangshen', status: 'installed' },
  ])
  assert.deepEqual(ensurePackagedPresets({ dshHome, sourceRoot: packagedRoot }), [
    { id: 'liangshen', status: 'current' },
  ])

  const installed = await readFile(join(dshHome, '.agent-presets', 'liangshen', 'agent.cordis.yml'), 'utf8')
  const rows = parseEntryYaml(installed)
  assert.deepEqual(rows, parseEntryYaml(await readFile(join(packagedRoot, 'liangshen', 'agent.cordis.yml'), 'utf8')))

  const delegation = rows.find(row => row.id === 'delegation').config
  const control = delegation.find(row => row.id === 'tool-subagent-control')
  const list = delegation.find(row => row.id === 'tool-subagent-list-agents')
  assert.equal(control.name, '@deepseek-ai/dsh-tool-subagent-control')
  assert.equal(control.disabled, undefined)
  assert.equal(list.name, `${control.name}/list-agents`)
  assert.equal(interpolate({ baseUrl: import.meta.url }, list.disabled), true,
    'the installed control plugin already registers list_agents')

  const legacy = join(temporary, 'node_modules', control.name)
  await mkdir(legacy, { recursive: true })
  await writeFile(join(legacy, 'package.json'), JSON.stringify({ exports: { './list-agents': './list-agents.js' } }))
  await writeFile(join(legacy, 'list-agents.js'), 'export {}\n')
  assert.equal(interpolate({ baseUrl: pathToFileURL(join(temporary, 'cordis.yml')).href }, list.disabled), false,
    'older control plugins need the separate list_agents entry')

  const conflictingHome = join(temporary, 'conflicting-home')
  const conflictingPreset = join(conflictingHome, '.agent-presets', 'liangshen')
  await mkdir(conflictingPreset, { recursive: true })
  await writeFile(join(conflictingPreset, 'keep.txt'), 'user-owned\n')
  assert.deepEqual(ensurePackagedPresets({ dshHome: conflictingHome, sourceRoot: packagedRoot }), [
    { id: 'liangshen', status: 'conflict' },
  ])
  assert.equal(await readFile(join(conflictingPreset, 'keep.txt'), 'utf8'), 'user-owned\n')

  const nextRoot = join(temporary, 'next')
  await cp(packagedRoot, nextRoot, { recursive: true })
  const markerPath = join(nextRoot, 'liangshen', '.dsh-tui-managed.json')
  const marker = JSON.parse(await readFile(markerPath, 'utf8'))
  marker.revision = `${marker.revision}-test-update`
  await writeFile(markerPath, `${JSON.stringify(marker, null, 2)}\n`)
  assert.deepEqual(ensurePackagedPresets({ dshHome, sourceRoot: nextRoot }), [
    { id: 'liangshen', status: 'updated' },
  ])
  assert.equal(JSON.parse(await readFile(join(dshHome, '.agent-presets', 'liangshen', '.dsh-tui-managed.json'), 'utf8')).revision, marker.revision)
} finally {
  await rm(temporary, { recursive: true, force: true })
}

console.log('packaged presets OK (install, discover, preserve conflict, update)')
