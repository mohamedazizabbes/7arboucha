import { ocrBase } from './lib/ocr'
import { useEffect, useState } from 'react'
import type { Lang } from './i18n'

/* ---------- speech to text: Tunisian Arabic, LinTO model on the local ASR service ---------- */

/** Records the microphone until stop() is called. */
export async function startRecording(): Promise<{ stop: () => Promise<Blob> }> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } })
  const rec = new MediaRecorder(stream)
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  rec.start()
  return {
    stop: () =>
      new Promise((resolve) => {
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop())
          resolve(new Blob(chunks, { type: rec.mimeType }))
        }
        rec.stop()
      }),
  }
}

/** Any browser audio to WAV, mono, 16 kHz, 16-bit PCM: the format the model expects. */
export async function toWav16k(audio: Blob): Promise<Blob> {
  const decoded = await new AudioContext().decodeAudioData(await audio.arrayBuffer())
  const rate = 16000
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * rate), rate)
  const src = off.createBufferSource()
  src.buffer = decoded
  src.connect(off.destination)
  src.start()
  const pcm = (await off.startRendering()).getChannelData(0)
  const out = new DataView(new ArrayBuffer(44 + pcm.length * 2))
  const str = (o: number, s: string) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  out.setUint32(4, 36 + pcm.length * 2, true)
  str(8, 'WAVEfmt ')
  out.setUint32(16, 16, true)
  out.setUint16(20, 1, true)
  out.setUint16(22, 1, true)
  out.setUint32(24, rate, true)
  out.setUint32(28, rate * 2, true)
  out.setUint16(32, 2, true)
  out.setUint16(34, 16, true)
  str(36, 'data')
  out.setUint32(40, pcm.length * 2, true)
  pcm.forEach((v, i) => out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 0x7fff, true))
  return new Blob([out.buffer], { type: 'audio/wav' })
}

/** Local dev: the Vite proxy. Hosted app: the OCR tunnel, which forwards /asr to the speech service. */
export function asrBase(): string {
  const o = ocrBase()
  return o === '/ocr' ? '/asr' : `${o}/asr`
}

/** Sends WAV to asr/server.py. Throws when the service is not running. */
export async function transcribe(wav: Blob): Promise<string> {
  const res = await fetch(`${asrBase()}/transcribe`, { method: 'POST', body: wav, headers: { 'Content-Type': 'audio/wav' } })
  if (!res.ok) throw new Error(`ASR ${res.status}`)
  return ((await res.json()) as { text: string }).text
}

/* ---------- text to speech: the browser's own voice ---------- */

const VOICE: Record<Lang, string> = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-TN' }

/**
 * Reads the line aloud when the browser has a voice for the language; otherwise
 * `speaking` is still true for about as long as the line takes to read, so the pill's mouth moves.
 */
export function useSpeech(text: string, lang: Lang, on: boolean) {
  const [speaking, setSpeaking] = useState(false)
  useEffect(() => {
    if (!text) return
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
    synth?.cancel()
    const voices = synth?.getVoices() ?? []
    // Tunisian voice first when the device has one (Edge on Windows can offer ar-TN), then any voice for the language.
    const voice =
      (lang === 'ar' ? voices.find((v) => v.lang.toLowerCase() === 'ar-tn') : undefined) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(lang))
    const timers: number[] = []
    if (on && synth && (voice || voices.length === 0)) {
      const u = new SpeechSynthesisUtterance(text)
      u.lang = voice?.lang ?? VOICE[lang]
      if (voice) u.voice = voice
      u.rate = 0.9
      u.onstart = () => setSpeaking(true)
      u.onend = () => setSpeaking(false)
      u.onerror = () => setSpeaking(false)
      synth.speak(u)
    } else {
      timers.push(window.setTimeout(() => setSpeaking(true), 0))
      timers.push(window.setTimeout(() => setSpeaking(false), Math.min(6000, 600 + text.length * 55)))
    }
    return () => {
      synth?.cancel()
      timers.forEach((id) => window.clearTimeout(id))
      setSpeaking(false)
    }
  }, [text, lang, on])
  return speaking
}
