import { afterEach, expect, test, vi } from 'vitest'
import { findModel, generate, generateJson } from './ai'

const cfg = { key: 'test-key', model: 'gemini-helium' }
const reply = (status: number, data: object) => Promise.resolve(new Response(JSON.stringify(data), { status }))
const ok = (text: string, extra: object[] = []) =>
  reply(200, { candidates: [{ content: { parts: [...extra, { text }] } }] })

afterEach(() => vi.unstubAllGlobals())

test('generate sends the key in a header and skips thought parts', async () => {
  const fetch = vi.fn(() => ok('Ciao!', [{ text: 'thinking…', thought: true }]))
  vi.stubGlobal('fetch', fetch)
  expect(await generate(cfg, { system: 's', turns: [{ role: 'user', text: 'hi' }], thinking: 'low' })).toBe('Ciao!')
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
  expect(url).toContain('/v1beta/models/gemini-helium:generateContent')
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

test('findModel picks the plain helium id among the available models', async () => {
  vi.stubGlobal('fetch', () =>
    reply(200, {
      models: [
        { name: 'models/gemini-helium-preview-11-2026', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-helium', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/text-embedding-005', supportedGenerationMethods: ['embedContent'] },
      ],
    }),
  )
  expect((await findModel('k')).model).toBe('gemini-helium')
  vi.stubGlobal('fetch', () => reply(200, { models: [{ name: 'models/gemini-4-carbon', supportedGenerationMethods: ['generateContent'] }] }))
  await expect(findModel('k')).rejects.toThrow(/nie ma dostępu/)
})
