import { CHOOSE_MODES, type Exercise } from './session'
import { read, write } from './store'

export const MISTAKE_KINDS = [...CHOOSE_MODES, 'type', 'build'] as const
export type MistakeKind = (typeof MISTAKE_KINDS)[number]

/** One wrong answer, kept so later lessons can target what goes wrong. */
export interface Mistake {
  /** Item id, or the Italian sentence when kind is 'build'. */
  ref: string
  kind: MistakeKind
  /** What the learner picked, typed or built. */
  given: string
  /** Epoch milliseconds. */
  at: number
}

export const MAX_MISTAKES = 500
const KEY = 'italiano.mistakes.v1'

export function mistakeOf(ex: Exercise, given: string, at = Date.now()): Mistake | null {
  if (ex.kind === 'choose') return { ref: ex.item.id, kind: ex.mode, given, at }
  if (ex.kind === 'type') return { ref: ex.item.id, kind: 'type', given: given.trim(), at }
  if (ex.kind === 'build') return { ref: ex.sentence.it, kind: 'build', given, at }
  return null
}

/** Oldest first. */
export function loadMistakes(): Mistake[] {
  const saved = read<unknown>(KEY)
  return Array.isArray(saved) ? saved : []
}

export const saveMistakes = (list: Mistake[]) => write(KEY, list.slice(-MAX_MISTAKES))

/** Saved at once, so quitting mid-session loses nothing. */
export const logMistake = (m: Mistake) => saveMistakes([...loadMistakes(), m])
