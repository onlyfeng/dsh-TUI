#!/usr/bin/env node
// Polyfill Intl.Segmenter for pkg small-icu builds so string-width, wrap-ansi, and ansi-tokenize work seamlessly
if (typeof Intl !== 'undefined') {
  let needsPolyfill = false
  try {
    const test = new Intl.Segmenter()
    test.segment('test')
  } catch {
    needsPolyfill = true
  }
  if (needsPolyfill) {
    Intl.Segmenter = class Segmenter {
      constructor(locale, options) {
        this.granularity = options?.granularity || 'grapheme'
      }
      segment(input) {
        const str = String(input ?? '')
        return {
          *[Symbol.iterator]() {
            let index = 0
            for (const char of str) {
              yield {
                segment: char,
                index,
                input: str,
                isWordLike: /\w/.test(char),
              }
              index += char.length
            }
          },
        }
      }
    }
  }
}
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { x as extractTar } from 'tar'

const cliCommand = process.argv[2]
// The bundled launcher cannot load the profile or npm entry on read-only paths.
function updateLanguage() {
  const explicit = process.env.DSH_TUI_LANG
  if (explicit === 'en' || explicit === 'zh') return explicit
  try {
    const home = homedir() || process.env.USERPROFILE || process.env.HOME || ''
    const saved = JSON.parse(readFileSync(join(home, '.dsh-tui', 'lang.json'), 'utf8'))?.lang
    if (saved === 'en' || saved === 'zh') return saved
  } catch { /* No saved preference. */ }
  const locale = (process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || '').split('.')[0]
  return !locale || /^zh/i.test(locale) ? 'zh' : 'en'
}

// A bare update must never reach DSH as an initial prompt. Portable updates
// run inside the TUI. Managed installations supply their own instructions.
const updateHint = process.env.DSH_TUI_UPDATE_MANAGED_BY?.trim()
if (cliCommand === 'update') {
  const args = process.argv.slice(3)
  if (args.length === 0 && updateHint) {
    process.stderr.once('error', () => process.exit(1))
    await new Promise(resolve => process.stderr.write(`${updateHint}\n`, resolve))
    process.exit(1)
  }
  const separator = args.indexOf('--')
  const options = separator < 0 ? args : args.slice(0, separator)
  const help = options.some(arg => arg === 'help' || arg === '--help' || arg === '-h')
  const zh = updateLanguage() === 'zh'
  const guidance = zh ? '请在终端界面中输入 /update 查看更新选项。' : 'Run /update in the TUI for update options.'
  const invalid = zh ? '参数无效。请运行 dsh-tui update --help' : 'Invalid argument. Run dsh-tui update --help'
  const message = help
    ? `${zh ? '用法：' : 'Usage: '}dsh-tui update {help|--help|-h}\n${guidance}`
    : (args.length === 0 ? guidance : invalid)
  const stream = help ? process.stdout : process.stderr
  stream.once('error', () => process.exit(help ? 1 : 2))
  const error = await new Promise(resolve => stream.write(message + '\n', resolve))
  process.exit(help ? (error ? 1 : 0) : 2)
}

const require = createRequire(import.meta.url)
const fs = require('node:fs')
const {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} = fs

// issue #1831: Linux process listings show the main thread's name, and Node
// starts it as "MainThread" — which would hide the binary's own name. The
// compiled binary is the dsh-tui process (it drives `dsh --profile` below), so
// name it the way the npm launcher does (bin/dsh-tui.js, same approach): only
// the thread name changes, argv keeps the entry path. No trailing newline:
// the kernel stores the bytes verbatim and comm would show up as "dsh-tui?".
if (process.platform === 'linux') {
  try {
    writeFileSync('/proc/self/comm', 'dsh-tui')
  } catch {
    // Read-only /proc: keep the inherited name.
  }
}

// Runtime cache integrity guard (hash manifest + runtimeReady/ensureRuntime;
// single source of truth in cacheGuard.cjs, tested directly by
// scripts/verify-standalone-cache-guard.mjs).
const { ensureRuntime } = require('./cacheGuard.cjs')

const TUI_VERSION = '0.15.0'
const DSH_VERSION = '0.2.0-rc.2'
const BUNDLE_ID = `tui-${TUI_VERSION}-dsh-${DSH_VERSION}`
const PROFILE = 'dsh-tui'
const archivePath = fileURLToPath(new URL('./runtime.tar.gz', import.meta.url))

const cacheBase = resolve(
  process.env.DSH_TUI_STANDALONE_CACHE ??
    join(process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache'), 'dsh-tui-standalone'),
)
const runtimeRoot = join(cacheBase, BUNDLE_ID)
const dshBin = join(runtimeRoot, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js')
const tuiRoot = join(runtimeRoot, 'node_modules', '@deepseek-harness-tui', 'dsh-tui')

/**
 * Ensure the bundled runtime archive is unpacked into the cache directory.
 * Delegates to cacheGuard.cjs (hash-manifest guard + extraction flow).
 */
async function ensureRuntimeReady() {
  await ensureRuntime({
    cacheBase,
    runtimeRoot,
    bundleId: BUNDLE_ID,
    archivePath,
    extract: extractTar,
    requiredPaths: [
      'node_modules/@deepseek-ai/dsh/lib/bin.js',
      'node_modules/@deepseek-harness-tui/dsh-tui/cordis.patch.yml',
      'node_modules/@deepseek-harness-tui/dsh-tui/cli/entry.mjs',
      'node_modules/@deepseek-harness-tui/dsh-tui/cli/adapters/dsh/management-plugin.mjs',
    ],
    log: text => process.stderr.write(text),
  })
}

/**
 * Link or update the node_modules symbolic link in the target profile directory.
 *
 * @param profileDir - Absolute path to the standalone profile directory.
 */
function replaceNodeModulesLink(profileDir) {
  const linkPath = join(profileDir, 'node_modules')
  const target = join(runtimeRoot, 'node_modules')
  try {
    const stat = lstatSync(linkPath)
    if (stat.isSymbolicLink() && resolve(dirname(linkPath), readlinkSync(linkPath)) === target) return
    rmSync(linkPath, { recursive: true, force: true })
  } catch {
    // Missing links are created below.
  }
  const type = process.platform === 'win32' ? 'junction' : 'dir'
  symlinkSync(target, linkPath, type)
}

/**
 * Configure and initialize the standalone profile environment with cordis patch and dependencies.
 */
function ensureProfile() {
  const standaloneHome = resolve(
    process.env.DSH_TUI_STANDALONE_HOME ?? join(homedir(), '.dsh-tui-standalone'),
  )
  process.env.DSH_HOME = standaloneHome

  const profileDir = join(standaloneHome, 'profiles', PROFILE)
  mkdirSync(profileDir, { recursive: true })
  writeFileSync(
    join(profileDir, 'package.json'),
    `${JSON.stringify({
      name: 'dsh-profile-dsh-tui-standalone',
      private: true,
      dependencies: {
        '@deepseek-harness-tui/dsh-tui': TUI_VERSION,
      },
      dsh: {
        profile: {
          bundles: ['@deepseek-ai/dsh-base'],
        },
      },
    }, null, 2)}\n`,
  )
  copyFileSync(join(tuiRoot, 'cordis.patch.yml'), join(profileDir, 'cordis.patch.yml'))
  replaceNodeModulesLink(profileDir)
}

// Clean up Windows .old backup file from a previous update
if (process.platform === 'win32' && !updateHint) {
  try {
    const oldBinary = `${process.execPath}.old`
    if (existsSync(oldBinary)) rmSync(oldBinary, { force: true })
  } catch {
    // Best effort cleanup.
  }
}

await ensureRuntimeReady()
const cliEntry = join(tuiRoot, 'cli', 'entry.mjs')
if (['cli', 'run', '-p', '--print', 'session', 'models', 'skills', 'mcp', 'auth', 'capabilities', 'dsh'].includes(cliCommand)) {
  // Bypass TUI profile initialization. The standalone cache supplies the same
  // independently shipped CLI; DSH owns its own headless profile and home.
  process.env.DSH_HOME ??= resolve(process.env.DSH_TUI_STANDALONE_HOME ?? join(homedir(), '.dsh-tui-standalone'))
  process.env.DSH_TUI_CLI_INSTALL_ANCHOR ??= dirname(dirname(dshBin))
  const node = process.env.DSH_TUI_CLI_NODE ?? 'node'
  const { spawn } = await import('node:child_process')
  const child = spawn(node, [cliEntry, ...process.argv.slice(2)], { stdio: 'inherit', shell: false })
  child.on('error', () => { console.error('CLI_NODE_UNAVAILABLE: install Node ^22.19 or >=24, or set DSH_TUI_CLI_NODE.'); process.exit(3) })
  child.on('exit', (code, signal) => { if (signal) process.kill(process.pid, signal); else process.exit(code ?? 1) })
  await new Promise(resolve => child.once('close', resolve))
  process.exit(0)
}
ensureProfile()

process.env.DSH_TUI_STANDALONE = '1'
process.env.DSH_TUI_STANDALONE_BINARY = process.execPath
process.env.DSH_TUI_LAUNCHER_VERSION = TUI_VERSION
process.argv = [process.execPath, dshBin, '--profile', PROFILE, ...process.argv.slice(2)]
await import(pathToFileURL(dshBin).href)

