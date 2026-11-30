import { afterEach, expect, test, vi } from 'vitest'
import { lessons } from '../content'
import { findModel, generate, generateJson } from './ai'
import { describeProfile, learnerProfile, sanitizeDialogue } from './tutor'

const cfg = { key: 'test-key', model: 'gemini-4-hydrogen' }
const reply = (status: number, data: object) => Promise.resolve(new Response(JSON.stringify(data), { status }))
const ok = (text: string, extra: object[] = []) =>
  reply(200, { candidates: [{ content: { parts: [...extra, { text }] } }] })

afterEach(() => vi.unstubAllGlobals())

test('generate sends the key in a header and skips thought parts', async () => {
  const fetch = vi.fn(() => ok('Ciao!', [{ text: 'thinking…', thought: true }]))
  vi.stubGlobal('fetch', fetch)
  expect(await generate(cfg, { system: 's', turns: [{ role: 'user', text: 'hi' }], thinking: 'low' })).toBe('Ciao!')
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
  expect(url).toContain('/v1beta/models/gemini-4-hydrogen:generateContent')
  expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('test-key')
  expect(url).not.toContain('test-key')
  const body = JSON.parse(init.body as string)
  expect(body.systemInstruction.parts[0].text).toBe('s')
  expect(body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'low' })
})

test('generate retries without thinkingConfig when the model rejects it', async () => {
  const fetch = vi
    .fn()
    .mockReturnValueOnce(reply(400, { error: { message: 'thinking_level is not supported' } }))
    .mockReturnValueOnce(ok('Va bene'))
  vi.stubGlobal('fetch', fetch)
  expect(await generate(cfg, { system: 's', turns: [{ role: 'user', text: 'x' }], thinking: 'low' })).toBe('Va bene')
  expect(JSON.parse(fetch.mock.calls[1][1].body).generationConfig.thinkingConfig).toBeUndefined()
})

test('rate limits and bad keys get readable Polish messages', async () => {
  vi.stubGlobal('fetch', () => reply(429, { error: { message: 'Resource exhausted' } }))
  await expect(generate(cfg, { system: 's', turns: [] })).rejects.toThrow(/Limit darmowego planu/)
  vi.stubGlobal('fetch', () => reply(400, { error: { message: 'API key not valid.' } }))
  await expect(generate(cfg, { system: 's', turns: [] })).rejects.toThrow(/Klucz API/)
  await expect(generate({ ...cfg, key: '' }, { system: 's', turns: [] })).rejects.toThrow(/wpisz klucz/)
})

test('generateJson parses JSON, also when wrapped in a code fence', async () => {
  vi.stubGlobal('fetch', () => ok('```json\n{"a":1}\n```'))
  expect(await generateJson(cfg, { system: 's', turns: [], schema: { type: 'STRING' } })).toEqual({ a: 1 })
})

test('findModel picks the plain hydrogen id among the available models', async () => {
  vi.stubGlobal('fetch', () =>
    reply(200, {
      models: [
        { name: 'models/gemini-4-hydrogen-preview-11-2026', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-4-hydrogen', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/text-embedding-005', supportedGenerationMethods: ['embedContent'] },
      ],
    }),
  )
  expect((await findModel('k')).model).toBe('gemini-4-hydrogen')
  vi.stubGlobal('fetch', () => reply(200, { models: [{ name: 'models/gemini-4-carbon', supportedGenerationMethods: ['generateContent'] }] }))
  await expect(findModel('k')).rejects.toThrow(/nie ma dostępu/)
})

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
