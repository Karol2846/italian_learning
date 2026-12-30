import { expect, test } from 'vitest'
import { curriculum } from './curriculum'
import { unit03 } from './unit03'

test('units 3-12 are contiguous and lesson ids follow the order', () => {
  expect(curriculum.map((u) => u.id)).toEqual(Array.from({ length: 10 }, (_, i) => `u${i + 3}`))
  for (const u of curriculum) {
    expect(u.lessons.map((l) => l.id)).toEqual(u.lessons.map((_, i) => `${u.id}l${i + 1}`))
  }
  const ids = curriculum.flatMap((u) => u.lessons.map((l) => l.id))
  expect(new Set(ids).size).toBe(ids.length)
})

test('every unit has 4-5 lessons and no field is empty', () => {
  for (const u of curriculum) {
    expect([4, 5], u.id).toContain(u.lessons.length)
    for (const text of [u.title, u.description]) expect(text.trim(), u.id).not.toBe('')
    for (const l of u.lessons) {
      for (const text of [l.title, l.goal, l.grammar]) expect(text.trim(), l.id).not.toBe('')
    }
  }
})

test('unit 3 matches its hand-written fallback', () => {
  const slots = (u: { lessons: { id: string; title: string; goal: string }[] }) =>
    u.lessons.map(({ id, title, goal }) => ({ id, title, goal }))
  expect(slots(curriculum[0])).toEqual(slots(unit03))
})
