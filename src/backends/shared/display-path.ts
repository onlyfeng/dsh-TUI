/**
 * Paths as tool cards and prompts show them (shared by every backend, D15):
 * relative to the session cwd when inside it, else as given.
 */
import { isAbsolute, posix, relative } from 'node:path'

/**
 * A path for a title: relative to the session cwd when inside it.
 * Tool transcripts keep POSIX paths even when this process is Windows, and
 * `path.win32.isAbsolute('/repo/…')` is false, so those pairs use the POSIX
 * rules. Native paths stay on `node:path`.
 */
export function displayPath(path: string, cwd: string): string {
  if (cwd === '') return path
  if (posix.isAbsolute(path) && posix.isAbsolute(cwd)) {
    const rel = posix.relative(cwd, path)
    return rel === '' || rel.startsWith('..') || posix.isAbsolute(rel) ? path : rel
  }
  if (!isAbsolute(path)) return path
  const rel = relative(cwd, path)
  return rel === '' || rel.startsWith('..') || isAbsolute(rel) ? path : rel
}
