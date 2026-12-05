/**
 * Client for the local OCR service (ocr/server.py). On the laptop it goes through the Vite proxy at /ocr;
 * a hosted copy uses the address saved in `ocrUrl` (for example a Cloudflare Tunnel to the laptop).
 */
import type { OcrField } from '../rules/record'

const KEY = 'ocrUrl'
export function ocrBase(): string {
  try {
    const u = localStorage.getItem(KEY)?.trim()
    return u ? u.replace(/\/+$/, '') : '/ocr'
  } catch {
    return '/ocr'
  }
}
export function setOcrBase(url: string) {
  const u = url.trim()
  if (u) localStorage.setItem(KEY, u)
  else localStorage.removeItem(KEY)
}

/** The OCR key (OCR_TOKEN on the laptop). Kept on this computer only, never put in a link. */
const TOKEN = 'ocrToken'
export function ocrToken(): string {
  try {
    return localStorage.getItem(TOKEN)?.trim() ?? ''
  } catch {
    return ''
  }
}
export function setOcrToken(token: string) {
  const t = token.trim()
  if (t) localStorage.setItem(TOKEN, t)
  else localStorage.removeItem(TOKEN)
}
function auth(extra: Record<string, string> = {}): Record<string, string> {
  const t = ocrToken()
  return t ? { ...extra, Authorization: `Bearer ${t}` } : extra
}

/** Each request gives up after this long, so a stuck network never freezes the screen. */
export const REQUEST_TIMEOUT_MS = 15_000
/** The whole scan (waiting in line + reading) gives up after this long. */
export const SCAN_TIMEOUT_MS = 5 * 60_000

export type Backend = 'ollama' | 'openrouter'

export interface OcrResult {
  backend: Backend
  model: string
  ms: number
  confidence: string
  fields: OcrField[]
}

export interface OcrHealth {
  ok: boolean
  backends: Record<Backend, { ok: boolean; model: string; note: string }>
}

export interface MobileScanState {
  status: 'waiting' | 'processing' | 'ready' | 'failed'
  result?: OcrResult & { image: string }
  error?: string
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), ...init })
  const body = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`)
  return body
}

export async function ocrHealth(): Promise<OcrHealth | null> {
  try {
    const res = await fetch(`${ocrBase()}/health`, { signal: AbortSignal.timeout(3000) })
    return res.ok ? ((await res.json()) as OcrHealth) : null
  } catch {
    return null
  }
}

export async function createMobileScan(): Promise<string> {
  const result = await requestJson<{ sessionId: string }>(`${ocrBase()}/mobile-session`, { method: 'POST', headers: auth() })
  return result.sessionId
}

export async function mobileScanState(sessionId: string): Promise<MobileScanState> {
  return requestJson<MobileScanState>(`${ocrBase()}/mobile-session/${encodeURIComponent(sessionId)}`)
}

export async function uploadMobileScan(sessionId: string, photo: Blob): Promise<void> {
  await requestJson(`${ocrBase()}/mobile-session/${encodeURIComponent(sessionId)}/photo`, {
    method: 'POST',
    body: photo,
    headers: { 'Content-Type': photo.type || 'image/jpeg' },
  })
}

export async function deleteMobileScan(sessionId: string): Promise<void> {
  await fetch(`${ocrBase()}/mobile-session/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
    headers: auth(),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  }).catch(() => {})
}

export interface JobState {
  jobId: string
  status: 'queued' | 'running' | 'done' | 'failed'
  position?: number
  etaSeconds?: number
  result?: OcrResult
  error?: string
}

const NOT_RUNNING = 'The OCR service is not running. Start it with: python ocr/server.py'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * Sends the photo as an asynchronous job, then polls until it is read. The server keeps a queue,
 * so several doctors can scan at once; onProgress reports the place in line.
 * Throws with the service's own message, or after SCAN_TIMEOUT_MS.
 */
export async function scanPhoto(
  photo: Blob,
  backend: Backend,
  onProgress?: (s: JobState) => void,
  signal?: AbortSignal,
): Promise<OcrResult> {
  const deadline = Date.now() + SCAN_TIMEOUT_MS
  let job: JobState
  try {
    const res = await fetch(`${ocrBase()}/jobs?backend=${backend}`, {
      method: 'POST',
      body: photo,
      headers: auth({ 'Content-Type': photo.type || 'image/jpeg' }),
      signal: AbortSignal.any([AbortSignal.timeout(REQUEST_TIMEOUT_MS * 2), ...(signal ? [signal] : [])]),
    })
    const body = (await res.json().catch(() => ({}))) as JobState & { error?: string }
    if (!res.ok) throw new Error(body.error ?? (res.status >= 500 ? NOT_RUNNING : `OCR failed (${res.status}).`))
    job = body
  } catch (e) {
    if (e instanceof Error && e.name !== 'TypeError' && e.name !== 'TimeoutError') throw e
    throw new Error(NOT_RUNNING)
  }
  while (true) {
    onProgress?.(job)
    if (job.status === 'done' && job.result) return job.result
    if (job.status === 'failed') throw new Error(job.error ?? 'The OCR failed.')
    if (Date.now() > deadline) {
      void fetch(`${ocrBase()}/jobs/${job.jobId}`, { method: 'DELETE', headers: auth() }).catch(() => {})
      throw new Error('No answer from the scanner after 5 minutes. Try again.')
    }
    if (signal?.aborted) {
      void fetch(`${ocrBase()}/jobs/${job.jobId}`, { method: 'DELETE', headers: auth() }).catch(() => {})
      throw new Error('Cancelled.')
    }
    await sleep(job.status === 'queued' ? 2000 : 1000)
    job = await requestJson<JobState>(`${ocrBase()}/jobs/${encodeURIComponent(job.jobId)}`, { headers: auth() })
  }
}
