/**
 * Minimal Gemini API client (Google AI Studio). The phone talks to Google
 * directly: the API key is typed into the app and kept in localStorage on that
 * phone only, never in the repo or the built site.
 */

export const DEFAULT_MODEL = 'gemini-4-hydrogen'
const BASE = 'https://generativelanguage.googleapis.com/v1beta'

export interface AiConfig {
  key: string
  model: string
}

export interface Turn {
  role: 'user' | 'model'
  text: string
}

/** OpenAPI-style schema, the subset the Gemini API accepts as responseSchema. */
export type Schema =
  | { type: 'STRING'; description?: string }
  | { type: 'INTEGER'; description?: string }
  | { type: 'BOOLEAN'; description?: string }
  | { type: 'ARRAY'; items: Schema; description?: string }
  | { type: 'OBJECT'; properties: Record<string, Schema>; required?: string[]; description?: string }

export interface Request {
  system: string
  turns: Turn[]
  /** When given, the model must answer with JSON matching it. */
  schema?: Schema
  /** 'low' answers faster (chat); omitted uses the model's default depth. */
  thinking?: 'low'
  temperature?: number
}

export class AiError extends Error {}

/** Set once the model rejects thinkingConfig, so later calls don't send it. */
let noThinkingConfig = false

function friendly(status: number, message: string): string {
  if (status === 429) return 'Limit darmowego planu na chwilę wyczerpany. Odczekaj minutę i spróbuj ponownie.'
  if (status === 400 && /api key/i.test(message)) return 'Klucz API jest nieprawidłowy. Sprawdź go w ustawieniach.'
  if (status === 403) return 'Brak dostępu dla tego klucza. Sprawdź klucz w Google AI Studio.'
  if (status === 404) return 'Nie znaleziono modelu. W ustawieniach użyj „Sprawdź połączenie”, żeby dobrać nazwę modelu.'
  if (status >= 500) return 'Serwer Google ma chwilowy problem. Spróbuj za moment.'
  return message || `Błąd ${status}`
}

async function post(cfg: AiConfig, body: object): Promise<{ status: number; data: any }> {
  let res: Response
  try {
    res = await fetch(`${BASE}/models/${encodeURIComponent(cfg.model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.key },
      body: JSON.stringify(body),
    })
  } catch {
    throw new AiError('Brak połączenia z internetem.')
  }
  return { status: res.status, data: await res.json().catch(() => ({})) }
}

/** Sends one request; returns the model's text (JSON text when a schema is set). */
export async function generate(cfg: AiConfig, req: Request): Promise<string> {
  if (!cfg.key) throw new AiError('Najpierw wpisz klucz API w ustawieniach.')
  const generationConfig: Record<string, unknown> = { temperature: req.temperature ?? 1 }
  if (req.schema) {
    generationConfig.responseMimeType = 'application/json'
    generationConfig.responseSchema = req.schema
  }
  const body = {
    systemInstruction: { parts: [{ text: req.system }] },
    contents: req.turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    generationConfig,
  }
  const withThinking = req.thinking && !noThinkingConfig
  if (withThinking) generationConfig.thinkingConfig = { thinkingLevel: req.thinking }

  let { status, data } = await post(cfg, body)
  if (withThinking && status === 400 && /thinking/i.test(data?.error?.message ?? '')) {
    noThinkingConfig = true
    delete generationConfig.thinkingConfig
    ;({ status, data } = await post(cfg, body))
  }
  if (status !== 200) throw new AiError(friendly(status, data?.error?.message ?? ''))

  const cand = data.candidates?.[0]
  const text = (cand?.content?.parts ?? [])
    .filter((p: { thought?: boolean; text?: string }) => !p.thought && p.text)
    .map((p: { text: string }) => p.text)
    .join('')
  if (!text) {
    if (data.promptFeedback?.blockReason || cand?.finishReason === 'SAFETY') {
      throw new AiError('Model odmówił odpowiedzi na to pytanie. Spróbuj inaczej je sformułować.')
    }
    throw new AiError('Model nie zwrócił odpowiedzi. Spróbuj ponownie.')
  }
  return text
}

/** Like generate, but parses the JSON answer. */
export async function generateJson<T>(cfg: AiConfig, req: Request & { schema: Schema }): Promise<T> {
  const text = await generate(cfg, req)
  try {
    return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')) as T
  } catch {
    throw new AiError('Model zwrócił niepoprawną odpowiedź. Spróbuj ponownie.')
  }
}

/**
 * Checks the key and finds the Hydrogen model's exact id among the models this
 * key can use. Returns the id to save, or throws with a readable reason.
 */
export async function findModel(key: string, wanted = 'hydrogen'): Promise<{ model: string; others: string[] }> {
  let res: Response
  try {
    res = await fetch(`${BASE}/models?pageSize=1000`, { headers: { 'x-goog-api-key': key } })
  } catch {
    throw new AiError('Brak połączenia z internetem.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new AiError(friendly(res.status === 400 ? 400 : res.status, data?.error?.message ?? ''))
  const models: string[] = (data.models ?? [])
    .filter((m: { supportedGenerationMethods?: string[] }) => m.supportedGenerationMethods?.includes('generateContent'))
    .map((m: { name: string }) => m.name.replace(/^models\//, ''))
  const matches = models.filter((m) => m.includes(wanted))
  // Prefer the plain id over dated/preview variants: gemini-4-hydrogen before gemini-4-hydrogen-preview-11-2026.
  matches.sort((a, b) => a.length - b.length)
  if (!matches.length) throw new AiError(`Ten klucz nie ma dostępu do modelu „${wanted}”. Dostępne: ${models.slice(0, 8).join(', ')}…`)
  return { model: matches[0], others: matches.slice(1) }
}
