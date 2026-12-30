import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { lessons } from '../content'
import { makeBackup, parseBackup, restoreBackup } from './backup'
import { loadMistakes, logMistake, MAX_MISTAKES, mistakeOf, saveMistakes, type Mistake } from './history'
import type { Exercise } from './session'
import { loadProgress, loadSession, loadSettings, saveProgress, saveSession, saveSettings, type Progress } from './store'

let data: Map<string, string>
beforeEach(() => {
  data = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  })
})
afterEach(() => vi.unstubAllGlobals())

const item = lessons[0].items[0]
const sentence = lessons[0].sentences[0]
const progress: Progress = {
  cards: { [item.id]: { box: 2, due: 20_000 } },
  lessonsDone: ['u1l1'],
  partial: { u1l2: { parts: 3, done: 1 } },
}
const mistake: Mistake = { ref: item.id, kind: 'type', given: 'cao', at: 1000 }

test('a wrong answer is described by what was asked and what was given', () => {
  const section = 'x'
  const choose: Exercise = { kind: 'choose', item, mode: 'listen', options: [], review: false, section }
  const type: Exercise = { kind: 'type', item, review: false, section }
  const build: Exercise = { kind: 'build', sentence, tiles: [], section }
  expect(mistakeOf(choose, 'pies', 5)).toEqual({ ref: item.id, kind: 'listen', given: 'pies', at: 5 })
  expect(mistakeOf(type, ' cao ', 5)).toEqual({ ref: item.id, kind: 'type', given: 'cao', at: 5 })
  expect(mistakeOf(build, 'a b', 5)).toEqual({ ref: sentence.it, kind: 'build', given: 'a b', at: 5 })
  expect(mistakeOf({ kind: 'intro', item, section }, '')).toBeNull()
})

test('history keeps only the newest mistakes and survives unreadable data', () => {
  expect(loadMistakes()).toEqual([])
  for (let at = 0; at < MAX_MISTAKES + 5; at++) logMistake({ ...mistake, at })
  const saved = loadMistakes()
  expect(saved).toHaveLength(MAX_MISTAKES)
  expect(saved[0].at).toBe(5)
  expect(saved.at(-1)?.at).toBe(MAX_MISTAKES + 4)
  data.set('italiano.mistakes.v1', '{"not":"a list"}')
  expect(loadMistakes()).toEqual([])
})

test('progress saved by the first version of the app still loads', () => {
  data.set('italiano.progress.v1', JSON.stringify({ cards: progress.cards, lessonsDone: ['u1l1'] }))
  expect(loadProgress()).toEqual({ ...progress, partial: {} })
  expect(loadMistakes()).toEqual([])
})

test('phones with Hydrogen saved move to Helium, a hand-picked model stays', () => {
  saveSettings({ ipa: true, aiKey: 'k', aiModel: 'gemini-4-hydrogen' })
  expect(loadSettings()).toEqual({ ipa: true, aiKey: 'k', aiModel: 'gemini-helium' })
  saveSettings({ ipa: true, aiKey: 'k', aiModel: 'gemini-4-carbon' })
  expect(loadSettings().aiModel).toBe('gemini-4-carbon')
})

test('a backup restores progress and history, without the API key', () => {
  saveSettings({ ipa: false, aiKey: 'secret-key', aiModel: 'm' })
  saveMistakes([mistake])
  const file = JSON.stringify(makeBackup(progress, 123))
  expect(file).not.toContain('secret-key')

  saveProgress({ cards: {}, lessonsDone: [], partial: {} })
  saveMistakes([])
  saveSession({ title: 't', part: 0, parts: 1, queue: [], pos: 0, results: {} })
  restoreBackup(parseBackup(file))
  expect(loadProgress()).toEqual(progress)
  expect(loadMistakes()).toEqual([mistake])
  expect(loadSession()).toBeNull()
  expect(loadSettings().aiKey).toBe('secret-key')
})

test('foreign, newer and damaged files are refused', () => {
  const good = makeBackup(progress)
  const parse = (v: unknown) => () => parseBackup(JSON.stringify(v))
  expect(() => parseBackup('not json')).toThrow(/nie jest plik/)
  expect(parse({ hello: 1 })).toThrow(/nie jest plik/)
  expect(parse({ ...good, version: 2 })).toThrow(/nowszej wersji/)
  expect(parse({ ...good, progress: { ...progress, cards: { x: { box: 9, due: 1 } } } })).toThrow(/uszkodzony/)
  expect(parse({ ...good, progress: { ...progress, lessonsDone: null } })).toThrow(/uszkodzony/)
  expect(parse({ ...good, progress: { ...progress, partial: { u1l1: { parts: 50, done: 20 } } } })).toThrow(/uszkodzony/)
  expect(parse({ ...good, mistakes: [{ ref: 'x' }] })).toThrow(/uszkodzony/)
})

test('when saving fails the old progress stays', () => {
  saveProgress(progress)
  const backup = { ...makeBackup(progress), progress: { cards: {}, lessonsDone: [], partial: {} }, mistakes: [mistake] }
  const real = localStorage.setItem
  localStorage.setItem = (k, v) => {
    if (k === 'italiano.mistakes.v1' && v !== '[]') throw new Error('full')
    real(k, v)
  }
  expect(() => restoreBackup(backup)).toThrow(/Nie udało się/)
  expect(loadProgress()).toEqual(progress)
})
