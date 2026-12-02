import type {
  Alert,
  Clinician,
  DoseGrid,
  Event,
  EventCreate,
  EventKind,
  Glucose,
  Health,
  Note,
  NoteCreate,
  PatientDetail,
  PatientListItem,
  SiteCounts,
  SummaryItem,
  TargetChange,
  Targets,
  TargetsUpdate,
} from './types'

/** Vite proxies /api to the FastAPI backend on port 8000 (see vite.config.ts). */
const BASE = '/api'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

// FastAPI sends a string detail for our own errors and a list of issues for 422 validation errors.
function detailText(detail: unknown, status: number): string {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail))
    return detail
      .map((d) => (d && typeof d === 'object' && 'msg' in d ? String((d as { msg: unknown }).msg) : String(d)))
      .join('. ')
  return `Request failed (${status})`
}

async function request<T>(
  clinicianId: string,
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const headers: Record<string, string> = { 'X-Clinician-Id': clinicianId }
  if (init.body !== undefined) headers['Content-Type'] = 'application/json'
  const res = await fetch(BASE + path, {
    method: init.method ?? 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  })
  const type = res.headers.get('content-type') ?? ''
  const payload: unknown = type.includes('application/json') ? await res.json().catch(() => null) : null
  if (!res.ok) {
    const detail =
      payload && typeof payload === 'object' && 'detail' in payload ? (payload as { detail: unknown }).detail : null
    throw new ApiError(res.status, detailText(detail, res.status))
  }
  if (payload === null) throw new ApiError(res.status, 'The backend did not answer with JSON')
  return payload as T
}

const p = (id: string) => `/patients/${encodeURIComponent(id)}`

/** Typed calls for one acting clinician. Every call sends X-Clinician-Id. */
export function createClient(clinicianId: string) {
  const get = <T>(path: string) => request<T>(clinicianId, path)
  return {
    clinicianId,
    health: () => get<Health>('/health'),
    clinicians: () => get<Clinician[]>('/clinicians'),
    patients: () => get<PatientListItem[]>('/patients'),
    patient: (id: string) => get<PatientDetail>(p(id)),
    glucose: (id: string) => get<Glucose>(`${p(id)}/glucose`),
    doses: (id: string) => get<DoseGrid>(`${p(id)}/doses`),
    sites: (id: string) => get<SiteCounts>(`${p(id)}/sites`),
    events: (id: string, opts: { kind?: EventKind; days?: number } = {}) => {
      const q = new URLSearchParams()
      if (opts.kind) q.set('kind', opts.kind)
      q.set('days', String(opts.days ?? 14))
      return get<Event[]>(`${p(id)}/events?${q}`)
    },
    addEvent: (id: string, body: EventCreate) =>
      request<{ event: Event; alerts: Alert[] }>(clinicianId, `${p(id)}/events`, { method: 'POST', body }),
    alerts: (id: string) => get<Alert[]>(`${p(id)}/alerts`),
    ackAlert: (alertId: number) => request<Alert>(clinicianId, `/alerts/${alertId}/ack`, { method: 'POST' }),
    summary: (id: string) => get<SummaryItem[]>(`${p(id)}/summary`),
    notes: (id: string) => get<Note[]>(`${p(id)}/notes`),
    addNote: (id: string, body: NoteCreate) =>
      request<Note>(clinicianId, `${p(id)}/notes`, { method: 'POST', body }),
    setTargets: (id: string, body: TargetsUpdate) =>
      request<Targets>(clinicianId, `${p(id)}/targets`, { method: 'PUT', body }),
    targetHistory: (id: string) => get<TargetChange[]>(`${p(id)}/targets/history`),
  }
}

export type ApiClient = ReturnType<typeof createClient>

export const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))
