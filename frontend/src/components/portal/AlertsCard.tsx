import { useState } from 'react'
import { errorText } from '../../api/client'
import type { ApiClient } from '../../api/client'
import type { Alert } from '../../api/types'
import { useApi } from '../../api/useApi'
import { Card, Pill } from '../ui'
import { dateTime } from './format'

const levelTone = { high: 'alert', mid: 'warn', info: 'neutral' } as const
const levelName = { high: 'High', mid: 'Medium', info: 'Info' } as const

/** Who an alert went to, from the caller's point of view. */
const sentTo = (a: Alert) =>
  a.sent_to.length === 0
    ? 'Sent to the whole care team'
    : `Sent to ${a.sent_to.join(' and ')}${a.addressed_to_me ? '' : ', shown to you for information'}`

export function AlertsCard({
  api,
  patientId,
  version,
  onChange,
}: {
  api: ApiClient
  patientId: string
  version: number
  onChange: () => void
}) {
  const me = api.clinicianId
  const alerts = useApi(`${me}/${patientId}/alerts`, () => api.alerts(patientId), version)
  const [busy, setBusy] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function ack(id: number) {
    setBusy(id)
    setError(null)
    try {
      await api.ackAlert(id)
      onChange()
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(null)
    }
  }

  // The whole team sees the same list; the backend marks which alerts are addressed to me.
  const list = alerts.data

  return (
    <Card>
      <h3 className="mb-3 font-semibold">Alerts</h3>
      {alerts.error ? (
        <p role="alert" className="text-sm text-alert">
          Could not load alerts: {alerts.error}
        </p>
      ) : !list ? (
        <p className="text-sm text-muted">Loading</p>
      ) : !list.length ? (
        <p className="text-sm text-muted">No alerts for you or the care team.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line text-sm">
          {list.map((a) => (
            <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={levelTone[a.level]}>{levelName[a.level]}</Pill>
                  <span className="font-semibold">{a.title}</span>
                </div>
                <p className="mt-1">{a.text}</p>
                <p className="mt-1 text-xs text-muted">
                  {dateTime(a.at)}. {sentTo(a)}. Rule:{' '}
                  {a.rule.replace(/_/g, ' ')}
                </p>
              </div>
              {a.acknowledged_by ? (
                <span className="text-sm text-muted">Acknowledged by {a.acknowledged_by.name}</span>
              ) : (
                <button
                  onClick={() => ack(a.id)}
                  disabled={busy !== null}
                  aria-label={`Acknowledge alert: ${a.title}`}
                  className="rounded-full bg-forest px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {busy === a.id ? 'Saving' : 'Acknowledge'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-alert">
          {error}
        </p>
      )}
    </Card>
  )
}
