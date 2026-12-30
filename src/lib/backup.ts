import { loadMistakes, MISTAKE_KINDS, saveMistakes, type Mistake } from './history'
import { MAX_BOX } from './srs'
import { loadProgress, MAX_PARTS, saveProgress, saveSession, type Progress } from './store'

/** Contents of an exported file. Never holds settings: they include the API key. */
export interface Backup {
  app: 'italiano'
  version: 1
  /** Epoch milliseconds. */
  exportedAt: number
  progress: Progress
  mistakes: Mistake[]
}

export const makeBackup = (progress: Progress, now = Date.now()): Backup => ({
  app: 'italiano',
  version: 1,
  exportedAt: now,
  progress,
  mistakes: loadMistakes(),
})

export const backupName = (now = new Date()) => {
  const two = (n: number) => String(n).padStart(2, '0')
  return `italiano-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isInt = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max

const KINDS: readonly unknown[] = MISTAKE_KINDS

const validCard = (c: unknown) => isRecord(c) && isInt(c.box, 1, MAX_BOX) && isInt(c.due, 0)
/** Too many parts would leave some without words, and a session can't be empty. */
const validPart = (p: unknown) =>
  isRecord(p) && isInt(p.parts, 1, MAX_PARTS) && isInt(p.done, 0) && (p.done as number) < (p.parts as number)
const validMistake = (m: unknown) =>
  isRecord(m) && typeof m.ref === 'string' && typeof m.given === 'string' && KINDS.includes(m.kind) && isInt(m.at, 0)

/** Reads an exported file; throws with a readable reason when it can't be trusted. */
export function parseBackup(text: string): Backup {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    raw = null
  }
  if (!isRecord(raw) || raw.app !== 'italiano') throw new Error('To nie jest plik z postępem z tej apki.')
  if (raw.version !== 1) throw new Error('Plik pochodzi z nowszej wersji apki. Zaktualizuj ją i spróbuj ponownie.')

  const p = raw.progress
  const ok =
    isInt(raw.exportedAt, 0) &&
    isRecord(p) &&
    isRecord(p.cards) &&
    Object.values(p.cards).every(validCard) &&
    Array.isArray(p.lessonsDone) &&
    p.lessonsDone.every((id) => typeof id === 'string') &&
    isRecord(p.partial) &&
    Object.values(p.partial).every(validPart) &&
    Array.isArray(raw.mistakes) &&
    raw.mistakes.every(validMistake)
  if (!ok) throw new Error('Plik z postępem jest uszkodzony. Nic nie zostało zmienione.')
  return raw as unknown as Backup
}

/** Replaces the progress on this phone, putting the old one back if saving fails. */
export function restoreBackup(b: Backup) {
  const before = { progress: loadProgress(), mistakes: loadMistakes() }
  if (!saveProgress(b.progress) || !saveMistakes(b.mistakes)) {
    saveProgress(before.progress)
    saveMistakes(before.mistakes)
    throw new Error('Nie udało się zapisać postępu na telefonie (brak miejsca albo tryb prywatny).')
  }
  // A session in flight belongs to the progress that was just replaced.
  saveSession(null)
}

/** Share sheet where files can be shared (installed iOS apps can't download), otherwise a download. */
export async function shareBackup(name: string, json: string) {
  const file = new File([json], name, { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file] })
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      // Some browsers claim to share JSON and then refuse: download instead.
    }
  }
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
