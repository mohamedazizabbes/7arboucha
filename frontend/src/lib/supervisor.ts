import { asrBase } from '../speech'
/**
 * Safety supervisor for the AI parts. Plain code, not an AI agent: every check is a fixed
 * rule that gives the same answer every time, so it cannot fail the way the parts it watches can.
 *
 * - health: each part is OK, degraded (a fallback is in use) or down;
 * - breaker: after 3 failures in a row a part is switched off until its health check passes;
 * - guards: outputs are checked before anyone sees them;
 * - incidents: an append-only log the doctor can read.
 */
import { useSyncExternalStore } from 'react'
import MODEL from '../rules/risk-model.json'
import { ocrHealth } from './ocr'

export type Health = 'ok' | 'degraded' | 'down'
export type Part = 'speech' | 'voice' | 'ocr' | 'record' | 'answers' | 'prediction'

export interface Status {
  part: Part
  health: Health
  /** what the app does now */
  note: string
}

export interface Incident {
  at: string
  part: Part
  text: string
}

/* ---------- incident log ---------- */

let incidents: Incident[] = []
const listeners = new Set<() => void>()

export function logIncident(part: Part, text: string) {
  const at = new Date().toTimeString().slice(0, 5)
  incidents = [{ at, part, text }, ...incidents].slice(0, 50)
  listeners.forEach((l) => l())
}

export function useIncidents(): Incident[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => incidents,
  )
}

/* ---------- circuit breaker ---------- */

export class Breaker {
  private failures = 0
  readonly part: Part
  readonly limit: number
  constructor(part: Part, limit = 3) {
    this.part = part
    this.limit = limit
  }
  get open() {
    return this.failures >= this.limit
  }
  ok() {
    this.failures = 0
  }
  fail(why: string) {
    this.failures += 1
    logIncident(this.part, this.open ? `${why} Switched off after ${this.limit} failures in a row.` : why)
  }
}

export const speechBreaker = new Breaker('speech')

/* ---------- guards ---------- */

/** A meter reading the app accepts, in mg/dL. */
export function validReading(n: number) {
  return Number.isFinite(n) && n >= 20 && n <= 600
}

const DOSE = /(\d+(?:[.,]\d+)?)\s*(mg\/dl|mg|ui|units?|unités?|وحدات|وحدة|ml)/gi

/**
 * Every number with a unit in an answer must come from the checked record or today's log.
 * Returns the numbers that do not, so the caller can block the answer.
 */
export function unknownNumbers(answer: string, allowed: string): string[] {
  const known = new Set(allowed.match(/\d+(?:[.,]\d+)?/g) ?? [])
  return [...answer.matchAll(DOSE)].map((m) => m[1]).filter((n) => !known.has(n))
}

/** The risk model's weights are usable: finite numbers, sd above 0, amber below red. */
export function modelProblems(m: typeof MODEL = MODEL): string[] {
  const out: string[] = []
  const { amber, red } = m.thresholds
  if (!(amber > 0 && amber < red && red < 1)) out.push('Thresholds out of order.')
  for (const [name, spec] of Object.entries(m.models)) {
    if (!Number.isFinite(spec.bias)) out.push(`${name}: bias is not a number.`)
    for (const f of spec.features)
      if (![f.mean, f.sd, f.w].every(Number.isFinite) || f.sd <= 0) out.push(`${name}: bad weight for ${f.name}.`)
  }
  return out
}

/* ---------- health checks ---------- */

async function speechHealth(): Promise<Status> {
  try {
    const res = await fetch(`${asrBase()}/health`, { signal: AbortSignal.timeout(4000) })
    // The hosted app answers any path with its own page, so check for the service's JSON.
    if (!res.ok || !(await res.json().catch(() => null))?.ok) throw new Error(String(res.status))
    speechBreaker.ok()
    return { part: 'speech', health: 'ok', note: 'Tunisian speech to text runs on this computer.' }
  } catch {
    return { part: 'speech', health: 'down', note: 'Speech service not running. She can type her question.' }
  }
}

async function ocrStatus(): Promise<Status> {
  const h = await ocrHealth()
  if (!h) return { part: 'ocr', health: 'down', note: 'OCR service not running. The sample scan still works.' }
  if (h.backends.ollama.ok) return { part: 'ocr', health: 'ok', note: `${h.backends.ollama.model} reads photos on this computer.` }
  if (h.backends.openrouter.ok)
    return { part: 'ocr', health: 'degraded', note: `Only the cloud model is ready (${h.backends.openrouter.model}): test fiches only.` }
  return { part: 'ocr', health: 'down', note: `${h.backends.ollama.note}. The sample scan still works.` }
}

function voiceHealth(): Status {
  const voices = typeof window !== 'undefined' ? (window.speechSynthesis?.getVoices() ?? []) : []
  const tn = voices.some((v) => v.lang.toLowerCase() === 'ar-tn')
  const ar = voices.some((v) => v.lang.toLowerCase().startsWith('ar'))
  if (tn) return { part: 'voice', health: 'ok', note: 'Tunisian voice found.' }
  if (ar) return { part: 'voice', health: 'degraded', note: 'No Tunisian voice; Arabic voice used. Text stays on screen.' }
  return { part: 'voice', health: 'degraded', note: 'No Arabic voice on this device. Answers are shown as text.' }
}

function recordHealth(status: 'none' | 'review' | 'confirmed'): Status[] {
  if (status === 'confirmed')
    return [
      { part: 'record', health: 'ok', note: 'Record checked by the doctor.' },
      { part: 'answers', health: 'ok', note: 'Answers come only from the checked record.' },
    ]
  return [
    { part: 'record', health: 'degraded', note: status === 'review' ? 'Scan waiting for the doctor to check.' : 'Not scanned yet.' },
    { part: 'answers', health: 'degraded', note: 'Questions go to the doctor until the record is checked.' },
  ]
}

function predictionHealth(): Status {
  const problems = modelProblems()
  if (problems.length) return { part: 'prediction', health: 'down', note: `Model hidden: ${problems[0]} The glucose rules still alert.` }
  if (!MODEL.trained) return { part: 'prediction', health: 'degraded', note: 'Weights set by hand until training. The glucose rules still alert.' }
  return { part: 'prediction', health: 'ok', note: 'Trained on ShanghaiT2DM. The glucose rules still alert.' }
}

export async function checkAll(recordStatus: 'none' | 'review' | 'confirmed'): Promise<Status[]> {
  const [speech, ocr] = await Promise.all([speechHealth(), ocrStatus()])
  return [speech, voiceHealth(), ocr, ...recordHealth(recordStatus), predictionHealth()]
}
