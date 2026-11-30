import { useEffect, useRef, useState } from 'react'
import type { Dialogue } from './content/types'
import { DEFAULT_MODEL, findModel, type AiConfig, type Turn } from './lib/ai'
import type { Progress, Settings } from './lib/store'
import { speak } from './lib/tts'
import { askGrammar, learnerProfile, makeDialogue, SCENE_START, sceneTurn, SCENES, type Scene, type SceneReply } from './lib/tutor'
import { ACCENTS } from './Session'

const cfgOf = (s: Settings): AiConfig => ({ key: s.aiKey, model: s.aiModel || DEFAULT_MODEL })
const message = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Content of the "Rozmowa" tab. */
export function TutorHome(props: {
  progress: Progress
  settings: Settings
  onSettings: (s: Settings) => void
  onDialogue: (d: Dialogue) => void
  onScene: (s: Scene) => void
  onAsk: () => void
}) {
  const { progress, settings } = props
  const [setup, setSetup] = useState(!settings.aiKey)
  const [topic, setTopic] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const hasWords = progress.lessonsDone.length > 0
  const weak = learnerProfile(progress).weak.length

  const dialogue = async () => {
    setBusy(true)
    setError('')
    try {
      props.onDialogue(await makeDialogue(cfgOf(settings), progress, topic))
    } catch (e) {
      setError(message(e))
      setBusy(false)
    }
  }

  return (
    <>
      <header className="top">
        <h1>Rozmowa</h1>
        <p className="muted">Ćwiczenia z modelem Gemini Hydrogen, ułożone ze słówek, które już znasz.</p>
      </header>

      {setup || !settings.aiKey ? (
        <AiSetup
          settings={settings}
          onSave={(s) => {
            props.onSettings(s)
            if (s.aiKey) setSetup(false)
          }}
        />
      ) : (
        <>
          {!hasWords && (
            <p className="note">Ukończ pierwszą lekcję, żeby model wiedział, jakie słówka znasz. Pytania o gramatykę działają od razu.</p>
          )}

          <section className="ai-card">
            <h2>📖 Dialog z Twoich słówek</h2>
            <p className="muted">
              Nowy dialog do czytania i słuchania, tylko z poznanych słów
              {weak > 0 && `, z naciskiem na ${weak} sprawiających kłopot`}.
            </p>
            <input
              className="text-input small"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Temat (opcjonalnie), np. zamawiamy kawę"
              disabled={!hasWords || busy}
            />
            <button className="btn wide" disabled={!hasWords || busy} onClick={dialogue}>
              {busy ? 'Hydrogen pisze dialog…' : 'Wygeneruj dialog'}
            </button>
            {error && <p className="error">{error}</p>}
          </section>

          <section className="ai-card">
            <h2>🎭 Scenki</h2>
            <p className="muted">Rozmawiasz po włosku, a każda Twoja odpowiedź jest sprawdzana i poprawiana z wyjaśnieniem.</p>
            <div className="scenes">
              {SCENES.map((s) => (
                <button key={s.id} className="option" disabled={!hasWords} onClick={() => props.onScene(s)}>
                  <span className="emoji">{s.emoji}</span> {s.title}
                </button>
              ))}
            </div>
          </section>

          <button className="ai-card ask" onClick={props.onAsk}>
            <h2>❓ Zapytaj o gramatykę</h2>
            <p className="muted">Wymowa, odmiana, „czemu tak, a nie inaczej” — odpowiedź po polsku, z przykładami.</p>
          </button>

          <button className="link" onClick={() => setSetup(true)}>
            Ustawienia AI
          </button>
        </>
      )}
    </>
  )
}

function AiSetup({ settings, onSave }: { settings: Settings; onSave: (s: Settings) => void }) {
  const [key, setKey] = useState(settings.aiKey)
  const [model, setModel] = useState(settings.aiModel || DEFAULT_MODEL)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const check = async () => {
    setBusy(true)
    setStatus(null)
    try {
      const found = await findModel(key.trim())
      setModel(found.model)
      onSave({ ...settings, aiKey: key.trim(), aiModel: found.model })
      setStatus({ ok: true, text: `Działa! Model: ${found.model}` })
    } catch (e) {
      setStatus({ ok: false, text: message(e) })
    }
    setBusy(false)
  }

  return (
    <section className="ai-card">
      <h2>Połącz z Google AI Studio</h2>
      <ol className="steps">
        <li>
          Wejdź na{' '}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            aistudio.google.com/apikey
          </a>{' '}
          i utwórz klucz API (darmowy plan wystarczy).
        </li>
        <li>Wklej go poniżej i stuknij „Sprawdź połączenie”.</li>
      </ol>
      <p className="muted">
        Klucz zostaje tylko na tym telefonie — nie trafia do repozytorium ani na stronę. Każde z was wpisuje go u siebie;
        przy jednym wspólnym kluczu dzielicie limit darmowego planu.
      </p>
      <label className="field">
        Klucz API
        <input
          className="text-input small"
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          placeholder="AIza…"
        />
      </label>
      <details className="advanced">
        <summary>Zaawansowane</summary>
        <label className="field">
          Model
          <input
            className="text-input small"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
        <button className="link" onClick={() => onSave({ ...settings, aiKey: key.trim(), aiModel: model.trim() || DEFAULT_MODEL })}>
          Zapisz bez sprawdzania
        </button>
      </details>
      <button className="btn wide" disabled={!key.trim() || busy} onClick={check}>
        {busy ? 'Sprawdzam…' : 'Sprawdź połączenie'}
      </button>
      {status && <p className={status.ok ? 'success' : 'error'}>{status.text}</p>}
      {settings.aiKey && (
        <button
          className="link danger"
          onClick={() => {
            setKey('')
            setStatus(null)
            onSave({ ...settings, aiKey: '' })
          }}
        >
          Usuń klucz z telefonu
        </button>
      )}
    </section>
  )
}

/** Text field with the accent buttons and a send button, pinned to the bottom. */
function Composer(props: { placeholder: string; italian?: boolean; disabled: boolean; onSend: (text: string) => void }) {
  const [value, setValue] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const send = () => {
    if (props.disabled || !value.trim()) return
    props.onSend(value.trim())
    setValue('')
  }
  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
    >
      {props.italian && (
        <div className="accents">
          {ACCENTS.map((a) => (
            <button
              type="button"
              key={a}
              onClick={() => {
                setValue((v) => v + a)
                input.current?.focus()
              }}
            >
              {a}
            </button>
          ))}
        </div>
      )}
      <div className="composer-row">
        <input
          ref={input}
          className="text-input"
          lang={props.italian ? 'it' : 'pl'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoCapitalize={props.italian ? 'none' : 'sentences'}
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          placeholder={props.placeholder}
        />
        <button className="btn" disabled={props.disabled || !value.trim()} aria-label="Wyślij">
          ➤
        </button>
      </div>
    </form>
  )
}

/** Keeps the newest message in view. */
function useScrollToEnd(dep: unknown) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Block body on purpose: newer browsers return a Promise from scrollIntoView.
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [dep])
  return end
}

type SceneMsg =
  | { from: 'tutor'; reply: SceneReply }
  | { from: 'me'; text: string; feedback?: SceneReply['feedback'] }

export function SceneChat({ scene, progress, settings, onBack }: { scene: Scene; progress: Progress; settings: Settings; onBack: () => void }) {
  const [msgs, setMsgs] = useState<SceneMsg[]>([])
  const [turns, setTurns] = useState<Turn[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  /** Turns of the request that failed, to retry as is. */
  const [failed, setFailed] = useState<Turn[] | null>(null)
  const [shown, setShown] = useState<Set<number>>(new Set())
  const [hint, setHint] = useState(false)
  const started = useRef(false)
  const end = useScrollToEnd(msgs.length + (busy ? 1 : 0))
  const last = msgs.at(-1)
  const done = last?.from === 'tutor' && last.reply.done

  const run = async (next: Turn[]) => {
    setBusy(true)
    setError('')
    setFailed(null)
    setHint(false)
    try {
      const reply = await sceneTurn(cfgOf(settings), progress, scene, next)
      setMsgs((m) => {
        const out = [...m]
        const mine = out.at(-1)
        if (mine?.from === 'me' && next.length > 1) out[out.length - 1] = { ...mine, feedback: reply.feedback }
        return [...out, { from: 'tutor', reply }]
      })
      setTurns([...next, { role: 'model', text: reply.reply_it }])
      speak(reply.reply_it)
    } catch (e) {
      setError(message(e))
      setFailed(next)
    }
    setBusy(false)
  }

  const restart = () => {
    setMsgs([])
    setShown(new Set())
    run([{ role: 'user', text: SCENE_START }])
  }

  useEffect(() => {
    if (started.current) return
    started.current = true
    restart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const send = (text: string) => {
    setMsgs((m) => [...m, { from: 'me', text }])
    run([...turns, { role: 'user', text }])
  }

  return (
    <div className="page chat">
      <button className="link" onClick={onBack}>
        ← Rozmowa
      </button>
      <h1>
        {scene.emoji} {scene.title}
      </h1>
      <p className="muted">Odpowiadaj po włosku. Dotknij kwestii, żeby zobaczyć tłumaczenie.</p>

      <div className="messages">
        {msgs.map((m, i) =>
          m.from === 'tutor' ? (
            <div key={i} className="msg tutor">
              <button className="sound" onClick={() => speak(m.reply.reply_it)} aria-label="Odtwórz">
                🔊
              </button>
              <button className="line" onClick={() => setShown((s) => new Set(s).add(i))}>
                <span lang="it">{m.reply.reply_it}</span>
                {shown.has(i) && <span className="tr">{m.reply.reply_pl}</span>}
              </button>
            </div>
          ) : (
            <div key={i} className="msg me">
              <p lang="it">{m.text}</p>
              {m.feedback &&
                (m.feedback.ok ? (
                  <p className="verdict good">✓ Dobrze</p>
                ) : (
                  <div className="verdict bad">
                    <strong>Poprawnie:</strong>{' '}
                    <span lang="it">{m.feedback.corrected}</span>{' '}
                    <button className="sound mini" onClick={() => speak(m.feedback!.corrected)} aria-label="Odtwórz">
                      🔊
                    </button>
                    {m.feedback.explanation && <p>{m.feedback.explanation}</p>}
                  </div>
                ))}
            </div>
          ),
        )}
        {busy && <p className="typing">…</p>}
        {error && (
          <div className="error">
            {error}{' '}
            {failed && (
              <button className="link" onClick={() => run(failed)}>
                Spróbuj ponownie
              </button>
            )}
          </div>
        )}
        {last?.from === 'tutor' && !done && !busy && (
          <div className="hint-box">
            {hint ? (
              <>
                <span lang="it">{last.reply.suggestion_it}</span>
                <span className="tr">{last.reply.suggestion_pl}</span>
              </>
            ) : (
              <button className="link" onClick={() => setHint(true)}>
                💡 Podpowiedź
              </button>
            )}
          </div>
        )}
        {done && (
          <div className="scene-done">
            <p>
              <strong>Scenka zakończona. Bravo! 🎉</strong>
            </p>
            <button className="btn" onClick={restart}>
              Jeszcze raz
            </button>
            <button className="link" onClick={onBack}>
              Wróć
            </button>
          </div>
        )}
        <div ref={end} />
      </div>

      {!done && <Composer italian placeholder="po włosku…" disabled={busy || !turns.length} onSend={send} />}
    </div>
  )
}

export function GrammarChat({ progress, settings, onBack }: { progress: Progress; settings: Settings; onBack: () => void }) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const end = useScrollToEnd(turns.length + (busy ? 1 : 0))
  const lastTopic = learnerProfile(progress).grammar.at(-1)
  const examples = [
    lastTopic && `Wyjaśnij jeszcze raz: ${lastTopic}`,
    'Kiedy mówić „tu”, a kiedy „Lei”?',
    'Jak czytać „gli”, „gn” i „ch”?',
    'Czym się różni „è” od „e”?',
  ].filter((x): x is string => !!x)

  const ask = async (text: string) => {
    const next: Turn[] = [...turns, { role: 'user', text }]
    setTurns(next)
    setBusy(true)
    setError('')
    try {
      const answer = await askGrammar(cfgOf(settings), progress, next)
      setTurns([...next, { role: 'model', text: answer }])
    } catch (e) {
      setError(message(e))
      setTurns(turns)
    }
    setBusy(false)
  }

  return (
    <div className="page chat">
      <button className="link" onClick={onBack}>
        ← Rozmowa
      </button>
      <h1>Zapytaj o gramatykę</h1>
      <p className="muted">Pytaj po polsku o wszystko, co dotyczy włoskiego.</p>

      <div className="messages">
        {turns.length === 0 && (
          <div className="examples">
            {examples.map((q) => (
              <button key={q} className="option" disabled={busy} onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        {turns.map((t, i) => (
          <div key={i} className={`msg ${t.role === 'user' ? 'me' : 'tutor answer'}`}>
            <p>{t.text}</p>
          </div>
        ))}
        {busy && <p className="typing">…</p>}
        {error && <p className="error">{error}</p>}
        <div ref={end} />
      </div>

      <Composer placeholder="Twoje pytanie…" disabled={busy || !settings.aiKey} onSend={ask} />
    </div>
  )
}
