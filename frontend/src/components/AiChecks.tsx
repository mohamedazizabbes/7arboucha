import { useEffect, useState } from 'react'
import { useStore } from '../state/store'
import { checkAll, useIncidents } from '../lib/supervisor'
import type { Health, Part, Status } from '../lib/supervisor'
import { Card, Pill } from './ui'
import { useTr } from '../dash-i18n'

const NAME: Record<Part, string> = {
  speech: 'Speech to text',
  voice: 'Voice',
  ocr: 'Record OCR',
  record: 'Paper record',
  answers: 'Answers',
  prediction: 'Risk model',
}
const TONE = { ok: 'ok', degraded: 'warn', down: 'alert' } as const
const WORD: Record<Health, string> = { ok: 'OK', degraded: 'Fallback', down: 'Off' }

/** Doctor side: the safety supervisor's checks on every AI part, and what each falls back to. */
export function AiChecks() {
  const st = useStore()
  const tr = useTr()
  const incidents = useIncidents()
  const [status, setStatus] = useState<Status[]>([])
  const run = () => void checkAll(st.record.status).then(setStatus)
  useEffect(run, [st.record.status]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-semibold">{tr('AI checks')}</h3>
        <button onClick={run} className="rounded-lg border border-forest px-2.5 py-1 text-sm font-semibold text-forest">
          {tr('Check again')}
        </button>
      </div>
      <ul className="flex flex-col">
        {status.map((s) => (
          <li key={s.part} className="border-b border-line py-2 last:border-0">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{tr(NAME[s.part])}</span>
              <Pill tone={TONE[s.health]}>{tr(WORD[s.health])}</Pill>
            </div>
            <p className="mt-0.5 text-sm text-muted">{tr(s.note)}</p>
          </li>
        ))}
      </ul>
      {incidents.length > 0 && (
        <>
          <h4 className="mt-4 mb-1 text-sm font-semibold">{tr('Incidents')}</h4>
          <ul className="flex flex-col gap-1 text-sm text-muted">
            {incidents.map((i, k) => (
              <li key={k}>
                {i.at} {tr(NAME[i.part])}: {tr(i.text)}
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}
