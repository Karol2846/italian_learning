/**
 * Building blocks for AI-generated lessons: what the model is told about the
 * learner, and cleaning up the dialogue it returns.
 */
import { lessons } from '../content'
import type { Dialogue, Item } from '../content/types'
import type { Schema } from './ai'
import { shuffle } from './session'
import { isDue } from './srs'
import type { Progress } from './store'

export interface Profile {
  known: Item[]
  /** Known words recently answered wrong or due for review. */
  weak: Item[]
  grammar: string[]
  lessons: string[]
}

export function learnerProfile(p: Progress): Profile {
  const done = lessons.filter((l) => p.lessonsDone.includes(l.id))
  const known = done.flatMap((l) => l.items)
  const weak = known
    .filter((i) => {
      const card = p.cards[i.id]
      return card && (card.box <= 1 || isDue(card))
    })
    .slice(0, 12)
  return { known, weak, grammar: done.map((l) => l.grammar.title), lessons: done.map((l) => l.title) }
}

export function describeProfile(pr: Profile): string {
  const list = (items: Item[]) => items.map((i) => `- ${i.it} = ${i.pl}`).join('\n')
  return [
    `Ukończone lekcje: ${pr.lessons.join(', ') || 'jeszcze żadna (uczeń zaczyna od zera)'}.`,
    `Poznana gramatyka: ${pr.grammar.join('; ') || 'brak'}.`,
    `Słówka i zwroty, które uczeń zna (włoski = polski):\n${list(pr.known) || '- (brak)'}`,
    pr.weak.length ? `Słówka, z którymi uczeń ma kłopot — wplataj je częściej:\n${list(pr.weak)}` : '',
  ]
    .filter(Boolean)
    .join('\n\n')
}

export const dialogueSchema: Schema = {
  type: 'OBJECT',
  properties: {
    scene: { type: 'STRING', description: 'Krótki opis sytuacji po polsku, jedno zdanie.' },
    lines: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          who: { type: 'STRING', description: 'Imię albo rola mówiącego.' },
          it: { type: 'STRING', description: 'Kwestia po włosku.' },
          pl: { type: 'STRING', description: 'Tłumaczenie na polski.' },
        },
        required: ['who', 'it', 'pl'],
      },
    },
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          q: { type: 'STRING', description: 'Pytanie na zrozumienie po polsku.' },
          options: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Trzy odpowiedzi po polsku.' },
          answer: { type: 'INTEGER', description: 'Indeks poprawnej odpowiedzi w options (od 0).' },
        },
        required: ['q', 'options', 'answer'],
      },
    },
  },
  required: ['scene', 'lines', 'questions'],
}

/** Drops malformed parts of a generated dialogue and shuffles answer options. */
export function sanitizeDialogue(raw: unknown): Dialogue {
  const d = (raw ?? {}) as Partial<Record<keyof Dialogue, unknown>>
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  const lines = (Array.isArray(d.lines) ? d.lines : [])
    .map((l) => ({ who: str(l?.who) || '—', it: str(l?.it), pl: str(l?.pl) }))
    .filter((l) => l.it)
  if (lines.length < 2) throw new Error('Model zwrócił za krótki dialog. Spróbuj ponownie.')
  const questions = (Array.isArray(d.questions) ? d.questions : []).flatMap((q) => {
    const options: string[] = Array.isArray(q?.options) ? q.options.map(str).filter(Boolean) : []
    const right = options[q?.answer]
    if (!str(q?.q) || options.length < 2 || right === undefined || new Set(options).size !== options.length) return []
    const shuffled = shuffle(options)
    return [{ q: str(q.q), options: shuffled, answer: shuffled.indexOf(right) }]
  })
  return { scene: str(d.scene) || 'Dialog', lines, questions }
}
