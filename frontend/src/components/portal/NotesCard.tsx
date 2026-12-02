import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { errorText } from '../../api/client'
import type { ApiClient } from '../../api/client'
import type { CareTeamMember, NoteKind } from '../../api/types'
import { useApi } from '../../api/useApi'
import { Card, Pill } from '../ui'
import { dateTime } from './format'

export function NotesCard({
  api,
  patientId,
  team,
  version,
}: {
  api: ApiClient
  patientId: string
  team: CareTeamMember[]
  version: number
}) {
  const me = api.clinicianId
  const [posted, setPosted] = useState(0)
  const notes = useApi(`${me}/${patientId}/notes`, () => api.notes(patientId), version + posted)

  return (
    <Card>
      <h3 className="font-semibold">Care team notes</h3>
      <p className="text-sm text-muted">Shared with everyone on the care team.</p>
      <Composer
        api={api}
        patientId={patientId}
        others={team.filter((m) => m.clinician.id !== me)}
        onPosted={() => setPosted((n) => n + 1)}
      />
      {notes.error ? (
        <p role="alert" className="mt-4 text-sm text-alert">
          Could not load notes: {notes.error}
        </p>
      ) : !notes.data ? (
        <p className="mt-4 text-sm text-muted">Loading</p>
      ) : notes.data.length ? (
        <ul className="mt-4 flex flex-col divide-y divide-line text-sm">
          {notes.data.map((n) => (
            <li key={n.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{n.author.name}</span>
                {n.kind === 'handoff' && <Pill tone="warn">Handoff</Pill>}
                {n.to && <span className="text-muted">to {n.to.name}</span>}
                <span className="text-xs text-muted">{dateTime(n.at)}</span>
              </div>
              <p className="mt-1 whitespace-pre-line">{n.text}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted">No notes yet.</p>
      )}
    </Card>
  )
}

function Composer({
  api,
  patientId,
  others,
  onPosted,
}: {
  api: ApiClient
  patientId: string
  others: CareTeamMember[]
  onPosted: () => void
}) {
  const id = useId()
  const [text, setText] = useState('')
  const [kind, setKind] = useState<NoteKind>('note')
  const [to, setTo] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return setError('Write the note first.')
    setSending(true)
    setError(null)
    try {
      await api.addNote(patientId, { kind, text: text.trim(), ...(to ? { to } : {}) })
      setText('')
      setKind('note')
      setTo('')
      onPosted()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSending(false)
    }
  }

  const field = 'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-base'
  return (
    <form onSubmit={submit} className="mt-3 flex flex-col gap-3" noValidate>
      <label htmlFor={`${id}-text`} className="text-sm">
        <span className="text-muted">New note</span>
        <textarea id={`${id}-text`} rows={3} value={text} onChange={(e) => setText(e.target.value)} className={field} />
      </label>
      <div className="flex flex-wrap items-end gap-4">
        <fieldset className="text-sm">
          <legend className="text-muted">Type</legend>
          <div className="mt-1 flex gap-1 rounded-full bg-page p-1">
            {(['note', 'handoff'] as const).map((k) => (
              <label
                key={k}
                className={`cursor-pointer rounded-full px-4 py-1.5 font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-teal ${kind === k ? 'bg-forest text-white' : 'text-forest'}`}
              >
                <input
                  type="radio"
                  name={`${id}-kind`}
                  value={k}
                  checked={kind === k}
                  onChange={() => setKind(k)}
                  className="sr-only"
                />
                {k === 'note' ? 'Note' : 'Handoff'}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="text-sm">
          <span className="text-muted">To</span>
          <select value={to} onChange={(e) => setTo(e.target.value)} className={`${field} w-auto`}>
            <option value="">Whole care team</option>
            {others.map((m) => (
              <option key={m.clinician.id} value={m.clinician.id}>
                {m.clinician.name}, {m.clinician.specialty}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={sending}
          className="rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {sending ? 'Posting' : 'Post note'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-alert">
          {error}
        </p>
      )}
    </form>
  )
}
