import { useState } from 'react'
import type { FormEvent } from 'react'
import { errorText } from '../../api/client'
import type { ApiClient } from '../../api/client'
import type { TargetChange, TargetField, Targets } from '../../api/types'
import { useApi } from '../../api/useApi'
import { Card } from '../ui'
import { dateTime, day, TARGET_FIELDS, TARGET_LABELS } from './format'

const fieldLabel = (f: keyof Targets) => (f in TARGET_LABELS ? TARGET_LABELS[f as TargetField] : f)

export function TargetsCard({
  api,
  patientId,
  targets,
  canEdit,
  version,
  onSaved,
}: {
  api: ApiClient
  patientId: string
  targets: Targets
  canEdit: boolean
  version: number
  onSaved: () => void
}) {
  const history = useApi(`${api.clinicianId}/${patientId}/targets/history`, () => api.targetHistory(patientId), version)

  return (
    <Card>
      <h3 className="font-semibold">Glucose targets (mg/dL)</h3>
      <p className="text-sm text-muted">
        Set by {targets.set_by.name}, {day(targets.updated_at)}
      </p>
      <dl className="mt-3 grid grid-cols-2 items-end gap-3 text-sm sm:grid-cols-4">
        {TARGET_FIELDS.map((f) => (
          <div key={f}>
            <dt className="text-muted">{TARGET_LABELS[f]}</dt>
            <dd className="text-2xl font-semibold">{targets[f]}</dd>
          </div>
        ))}
      </dl>

      {canEdit ? (
        // Keyed so the form starts from the saved values again after each change.
        <TargetsForm
          key={targets.updated_at}
          api={api}
          patientId={patientId}
          targets={targets}
          onSaved={onSaved}
        />
      ) : (
        <p className="mt-4 text-sm text-muted">Only care team members who manage glucose targets can change them.</p>
      )}

      <h4 className="mt-5 text-sm font-semibold">Changes</h4>
      {history.error ? (
        <p role="alert" className="mt-1 text-sm text-alert">
          Could not load the changes: {history.error}
        </p>
      ) : !history.data ? (
        <p className="mt-1 text-sm text-muted">Loading</p>
      ) : history.data.length ? (
        <ul className="mt-2 flex flex-col gap-2 text-sm">
          {history.data.map((c: TargetChange, i) => (
            <li key={`${c.at}-${c.field}-${i}`}>
              <span className="font-semibold">{fieldLabel(c.field)}</span> from {c.old} to {c.new}.{' '}
              <span className="text-muted">
                {c.by.name}, {dateTime(c.at)}.
              </span>{' '}
              {c.reason}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-muted">No changes since the targets were first set.</p>
      )}
    </Card>
  )
}

function TargetsForm({
  api,
  patientId,
  targets,
  onSaved,
}: {
  api: ApiClient
  patientId: string
  targets: Targets
  onSaved: () => void
}) {
  const [values, setValues] = useState<Record<TargetField, string>>(
    () => Object.fromEntries(TARGET_FIELDS.map((f) => [f, String(targets[f])])) as Record<TargetField, string>,
  )
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const unchanged = TARGET_FIELDS.every((f) => Number(values[f]) === targets[f])

  async function submit(e: FormEvent) {
    e.preventDefault()
    const n = Object.fromEntries(TARGET_FIELDS.map((f) => [f, Number(values[f])])) as Record<TargetField, number>
    if (TARGET_FIELDS.some((f) => values[f].trim() === '' || !Number.isFinite(n[f]))) return setError('Fill in all four numbers.')
    if (!(n.hypo < n.fasting_low && n.fasting_low < n.fasting_high && n.fasting_high <= n.after_meal_high))
      return setError('Check the order: low-sugar alert, then fasting low, then fasting high, then after-meal limit.')
    if (!reason.trim()) return setError('Give a reason for the change.')
    setSaving(true)
    setError(null)
    try {
      await api.setTargets(patientId, { ...n, reason: reason.trim() })
      onSaved()
    } catch (err) {
      setError(errorText(err))
      setSaving(false)
    }
  }

  const input = 'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-base'
  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-3 border-t border-line pt-4" noValidate>
      <h4 className="text-sm font-semibold">Change targets</h4>
      <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4">
        {TARGET_FIELDS.map((f) => (
          <label key={f} className="text-sm">
            <span className="text-muted">{TARGET_LABELS[f]}</span>
            <input
              type="number"
              inputMode="numeric"
              min={40}
              max={400}
              required
              value={values[f]}
              onChange={(e) => setValues((v) => ({ ...v, [f]: e.target.value }))}
              className={input}
            />
          </label>
        ))}
      </div>
      <label className="text-sm">
        <span className="text-muted">Reason (required, shown to the care team)</span>
        <textarea
          required
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className={input}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={saving || unchanged}
        className="w-fit rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {saving ? 'Saving' : 'Save targets'}
      </button>
    </form>
  )
}
