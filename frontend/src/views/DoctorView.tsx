import { useState } from 'react'
import { createClient } from '../api/client'
import { useApi } from '../api/useApi'
import { DoctorDashboard } from './DoctorDashboard'
import { DEFAULT_CLINICIAN, DoctorPortal } from './DoctorPortal'

const healthClient = createClient(DEFAULT_CLINICIAN)

/**
 * Doctor view. With the backend running, the multi-doctor portal on live API data.
 * Without it, the single-doctor dashboard on the demo data in data/mock.ts.
 */
export function DoctorView() {
  const [attempt, setAttempt] = useState(0)
  const health = useApi('health', () => healthClient.health(), attempt)

  if (health.data?.status === 'ok') return <DoctorPortal today={health.data.today} />
  // Only the first check shows this; a retry keeps the demo dashboard on screen.
  if (attempt === 0 && health.loading) return <p className="text-muted">Connecting to the backend</p>

  return (
    <div className="flex flex-col gap-4">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <span>
          Backend not running. Showing demo data. Start it with:{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-ink">cd backend; uv run uvicorn app.main:app --reload</code>
        </span>
        <button
          onClick={() => setAttempt((n) => n + 1)}
          disabled={health.loading}
          className="rounded-full bg-white px-3 py-1 font-semibold text-forest disabled:opacity-50"
        >
          {health.loading ? 'Checking' : 'Try again'}
        </button>
      </p>
      <DoctorDashboard />
    </div>
  )
}
