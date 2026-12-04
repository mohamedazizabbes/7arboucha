/** Client for the local OCR service (ocr/server.py), through the Vite proxy at /ocr. */
import type { OcrField } from '../rules/record'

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

export async function ocrHealth(): Promise<OcrHealth | null> {
  try {
    const res = await fetch('/ocr/health', { signal: AbortSignal.timeout(3000) })
    return res.ok ? ((await res.json()) as OcrHealth) : null
  } catch {
    return null
  }
}

/** Sends the photo; throws with the service's own message when it fails. */
export async function scanPhoto(photo: Blob, backend: Backend): Promise<OcrResult> {
  let res: Response
  try {
    res = await fetch(`/ocr/scan?backend=${backend}`, { method: 'POST', body: photo, headers: { 'Content-Type': photo.type || 'image/jpeg' } })
  } catch {
    throw new Error('The OCR service is not running. Start it with: python ocr/server.py')
  }
  const body = (await res.json().catch(() => ({}))) as Partial<OcrResult> & { error?: string }
  if (!res.ok)
    throw new Error(body.error ?? (res.status >= 500 ? 'The OCR service is not running. Start it with: python ocr/server.py' : `OCR failed (${res.status}).`))
  return body as OcrResult
}
