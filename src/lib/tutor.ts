/**
 * What the AI tutor does, per docs/PLAN.md (stage 3): dialogues built from the
 * words this person actually knows (and struggles with), role-play scenes with
 * strict correction of free answers, and grammar questions.
 */
import { lessons } from '../content'
import type { Dialogue, Item } from '../content/types'
import { generate, generateJson, type AiConfig, type Schema, type Turn } from './ai'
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

const TEACHER = `Jesteś nauczycielem włoskiego dla Polaków. Uczeń jest na poziomie A1 i uczy się, żeby dogadać się we Włoszech (podróże, restauracja, sklep, small talk). Zawsze piszesz poprawną, naturalną włoszczyzną ze wszystkimi akcentami (è, à, perché…). Wyjaśnienia i tłumaczenia piszesz po polsku.`

const LIMIT_WORDS = `Używaj prawie wyłącznie słów, które uczeń zna (lista niżej), ich odmienionych form oraz najprostszych słów funkcyjnych (rodzajniki, e, ma, non, di, a, in, che, sì, no). Nowe słowo dopuszczalne najwyżej jedno na kilka zdań.`

// ---------- Dialogues ----------

const dialogueSchema: Schema = {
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

export async function makeDialogue(cfg: AiConfig, p: Progress, topic: string): Promise<Dialogue> {
  const system = `${TEACHER}

Napisz krótki dialog (6–10 kwestii, dwie lub trzy osoby) do ćwiczenia czytania i słuchania. ${LIMIT_WORDS} Wpleć co najmniej trzy słówka, z którymi uczeń ma kłopot (jeśli są). Zdania krótkie. Na koniec trzy pytania na zrozumienie po polsku, każde z trzema odpowiedziami po polsku.

${describeProfile(learnerProfile(p))}`
  const ask = topic.trim() ? `Temat dialogu: ${topic.trim()}` : 'Wybierz sytuację z życia, pasującą do poznanych słówek.'
  return sanitizeDialogue(await generateJson(cfg, { system, turns: [{ role: 'user', text: ask }], schema: dialogueSchema }))
}

// ---------- Role-play scenes ----------

export interface Scene {
  id: string
  emoji: string
  title: string
  /** Who the model plays and what is going on (Polish, also shown to the learner). */
  setup: string
}

export const SCENES: Scene[] = [
  { id: 'bar', emoji: '☕', title: 'W barze', setup: 'Jesteś baristą w barze w Rzymie, uczeń jest klientem i zamawia.' },
  { id: 'ristorante', emoji: '🍝', title: 'W restauracji', setup: 'Jesteś kelnerem w trattorii, uczeń przyszedł na kolację.' },
  { id: 'hotel', emoji: '🛎️', title: 'W hotelu', setup: 'Jesteś recepcjonistą w hotelu, uczeń przyjechał się zameldować.' },
  { id: 'strada', emoji: '🗺️', title: 'Pytanie o drogę', setup: 'Jesteś przechodniem w Bolonii, uczeń zaczepia cię na ulicy.' },
  { id: 'negozio', emoji: '🛍️', title: 'W sklepie', setup: 'Jesteś sprzedawcą na targu, uczeń chce coś kupić.' },
  { id: 'amici', emoji: '👋', title: 'Nowa znajomość', setup: 'Jesteś Włochem poznanym na wakacjach, rozmawiacie o sobie i rodzinie.' },
]

export interface SceneReply {
  /** Verdict on the learner's last message (absent for the opening line). */
  feedback?: { ok: boolean; corrected: string; explanation: string }
  reply_it: string
  reply_pl: string
  suggestion_it: string
  suggestion_pl: string
  done: boolean
}

const sceneSchema: Schema = {
  type: 'OBJECT',
  properties: {
    feedback: {
      type: 'OBJECT',
      description: 'Ocena ostatniej wypowiedzi ucznia. Pomiń przy pierwszej kwestii.',
      properties: {
        ok: { type: 'BOOLEAN', description: 'true tylko gdy wypowiedź jest w pełni poprawna, łącznie z akcentami.' },
        corrected: { type: 'STRING', description: 'Poprawiona wersja wypowiedzi ucznia po włosku (przy ok=true: taka sama).' },
        explanation: { type: 'STRING', description: 'Po polsku, 1–2 zdania: co było źle i dlaczego. Przy ok=true pusty tekst.' },
      },
      required: ['ok', 'corrected', 'explanation'],
    },
    reply_it: { type: 'STRING', description: 'Twoja kwestia w roli, po włosku, 1–2 krótkie zdania.' },
    reply_pl: { type: 'STRING', description: 'Tłumaczenie twojej kwestii na polski.' },
    suggestion_it: { type: 'STRING', description: 'Przykładowa krótka odpowiedź, którą uczeń mógłby teraz dać, po włosku.' },
    suggestion_pl: { type: 'STRING', description: 'Tłumaczenie podpowiedzi na polski.' },
    done: { type: 'BOOLEAN', description: 'true, gdy scenka doszła do naturalnego końca.' },
  },
  required: ['reply_it', 'reply_pl', 'suggestion_it', 'suggestion_pl', 'done'],
}

export const SCENE_START = '(Zacznij scenkę pierwszą kwestią.)'

/**
 * One turn of a scene. `turns` alternates user/model, starting with the
 * SCENE_START user turn; model turns hold the Italian lines only.
 */
export async function sceneTurn(cfg: AiConfig, p: Progress, scene: Scene, turns: Turn[]): Promise<SceneReply> {
  const system = `${TEACHER}

Prowadzisz z uczniem scenkę po włosku. ${scene.setup} Mówisz w roli krótko (1–2 zdania), prosto, na poziomie A1. ${LIMIT_WORDS} Zadawaj pytania, żeby uczeń musiał odpowiadać.

Każdą wypowiedź ucznia oceniasz RYGORYSTYCZNIE: pisownia, akcenty, rodzajniki, odmiana, szyk i dobór słów. Brak akcentu albo literówka to też błąd (ok=false). Wielkie litery i kropka na końcu się nie liczą. Jeśli uczeń napisał po polsku albo nie wie, co powiedzieć, pokaż w "corrected", jak to powiedzieć po włosku. Niezależnie od błędów kontynuuj scenkę w roli. Po 6–10 wymianach doprowadź scenkę do naturalnego końca i ustaw done=true.

${describeProfile(learnerProfile(p))}`
  const reply = await generateJson<SceneReply>(cfg, { system, turns, schema: sceneSchema, thinking: 'low' })
  if (!reply?.reply_it) throw new Error('Model nie odpowiedział w scence. Spróbuj ponownie.')
  return reply
}

// ---------- Grammar questions ----------

export async function askGrammar(cfg: AiConfig, p: Progress, turns: Turn[]): Promise<string> {
  const system = `${TEACHER}

Uczeń zadaje pytania o gramatykę, wymowę albo słownictwo. Odpowiadasz po polsku, krótko (do około 150 słów), prostym językiem, z 1–3 przykładami po włosku — najlepiej ze słówek, które uczeń zna. Porównuj z polskim, gdy to pomaga. Pisz zwykłym tekstem bez formatowania markdown: bez gwiazdek, nagłówków i tabel; każdy przykład w osobnej linijce w formie „włoski — polski”. Jeśli pytanie nie dotyczy nauki włoskiego, uprzejmie wróć do tematu.

${describeProfile(learnerProfile(p))}`
  return (await generate(cfg, { system, turns, temperature: 0.7 })).replace(/\*\*?|^#+\s*/gm, '').trim()
}
