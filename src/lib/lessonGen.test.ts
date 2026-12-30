import { expect, test } from 'vitest'
import { lessons } from '../content'
import { describeProfile, learnerProfile, sanitizeDialogue } from './lessonGen'

test('sanitizeDialogue keeps valid parts and the right answer after shuffling', () => {
  const d = sanitizeDialogue({
    scene: 'W barze',
    lines: [{ who: 'A', it: 'Ciao!', pl: 'Cześć!' }, { who: 'B', it: 'Un caffè, per favore.', pl: 'Kawę, proszę.' }, { it: '' }],
    questions: [
      { q: 'Co zamawia B?', options: ['kawę', 'herbatę', 'wodę'], answer: 0 },
      { q: 'Zły indeks', options: ['a', 'b'], answer: 5 },
    ],
  })
  expect(d.lines).toHaveLength(2)
  expect(d.questions).toHaveLength(1)
  expect(d.questions[0].options[d.questions[0].answer]).toBe('kawę')
  expect(() => sanitizeDialogue({ lines: [] })).toThrow()
})

test('learner profile lists known words and flags the troublesome ones', () => {
  const first = lessons[0]
  const [hard, easy] = first.items
  const pr = learnerProfile({
    lessonsDone: [first.id],
    partial: {},
    cards: { [hard.id]: { box: 1, due: 1e9 }, [easy.id]: { box: 4, due: 1e9 } },
  })
  expect(pr.known).toHaveLength(first.items.length)
  expect(pr.weak.map((i) => i.id)).toEqual([hard.id])
  const text = describeProfile(pr)
  expect(text).toContain(`${hard.it} = ${hard.pl}`)
  expect(text).toContain(first.grammar.title)
})
