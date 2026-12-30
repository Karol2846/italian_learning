import { useRef, useState, type ChangeEvent } from 'react'
import { DEFAULT_MODEL, findModel } from './lib/ai'
import { backupName, makeBackup, parseBackup, restoreBackup, shareBackup, type Backup } from './lib/backup'
import type { Progress, Settings } from './lib/store'

interface Status {
  ok: boolean
  text: string
}

const StatusMessage = ({ status }: { status: Status | null }) =>
  status && <p className={status.ok ? 'success' : 'error'}>{status.text}</p>

const message = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Content of the "Ustawienia" tab. */
export function SettingsTab(props: {
  progress: Progress
  settings: Settings
  onSettings: (s: Settings) => void
  /** Called after a backup file has replaced the saved progress. */
  onRestored: () => void
}) {
  return (
    <>
      <header className="top">
        <h1>Ustawienia</h1>
      </header>
      <BackupCard progress={props.progress} onRestored={props.onRestored} />
      <AiSetup settings={props.settings} onSave={props.onSettings} />
    </>
  )
}

const summary = (p: Progress) => `słówka: ${Object.keys(p.cards).length}, ukończone lekcje: ${p.lessonsDone.length}`

function BackupCard({ progress, onRestored }: { progress: Progress; onRestored: () => void }) {
  const file = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Backup | null>(null)
  const [status, setStatus] = useState<Status | null>(null)

  const save = async () => {
    setStatus(null)
    try {
      await shareBackup(backupName(), JSON.stringify(makeBackup(progress)))
    } catch (e) {
      setStatus({ ok: false, text: message(e) })
    }
  }

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const chosen = input.files?.[0]
    if (!chosen) return
    setStatus(null)
    setPending(null)
    try {
      setPending(parseBackup(await chosen.text()))
    } catch (err) {
      setStatus({ ok: false, text: message(err) })
    }
    // Lets the same file be picked again.
    input.value = ''
  }

  const restore = (b: Backup) => {
    setPending(null)
    try {
      restoreBackup(b)
      onRestored()
      setStatus({ ok: true, text: 'Postęp wczytany.' })
    } catch (e) {
      setStatus({ ok: false, text: message(e) })
    }
  }

  return (
    <section className="settings-card">
      <h2>Kopia postępu</h2>
      <p className="muted">Postęp jest tylko na tym telefonie. Zapisz go do pliku, żeby go nie stracić. Klucza API w pliku nie ma.</p>
      <button className="btn wide" onClick={save}>
        Zapisz do pliku
      </button>
      <button className="link" onClick={() => file.current?.click()}>
        Wczytaj z pliku
      </button>
      <input ref={file} type="file" accept=".json,application/json" hidden onChange={pick} />
      {pending && (
        <div className="confirm">
          <p>
            <strong>Zastąpić obecny postęp?</strong>
          </p>
          <p>W pliku z {new Date(pending.exportedAt).toLocaleDateString('pl')}: {summary(pending.progress)}.</p>
          <p>Teraz na telefonie: {summary(progress)}. Zostanie nadpisane, razem z przerwaną lekcją.</p>
          <button className="btn wide" onClick={() => restore(pending)}>
            Zastąp
          </button>
          <button className="link" onClick={() => setPending(null)}>
            Anuluj
          </button>
        </div>
      )}
      <StatusMessage status={status} />
    </section>
  )
}

function AiSetup({ settings, onSave }: { settings: Settings; onSave: (s: Settings) => void }) {
  const [key, setKey] = useState(settings.aiKey)
  const [model, setModel] = useState(settings.aiModel || DEFAULT_MODEL)
  const [status, setStatus] = useState<Status | null>(null)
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
    <section className="settings-card">
      <h2>Połącz z Google AI Studio</h2>
      <p className="muted">Potrzebne do lekcji układanych przez model pod Twoje postępy.</p>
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
      <StatusMessage status={status} />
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
