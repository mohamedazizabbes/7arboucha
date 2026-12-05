import { patientName } from '../roles'
import { useRef, useState } from 'react'
import { Mic, Phone, Square } from 'lucide-react'
import { useStore } from '../state/store'
import { useLang } from '../i18n'
import { answer, referToDoctor } from '../rules/record'
import { PATIENTS } from '../data/mock'
import type { Answer } from '../rules/record'
import { startRecording, toWav16k, transcribe, useSpeech } from '../speech'
import { Card } from './ui'
import { logIncident, speechBreaker, unknownNumbers } from '../lib/supervisor'

type MicState = 'idle' | 'recording' | 'transcribing'

/**
 * The patient asks about her treatment by voice (Tunisian Arabic, LinTO model on the local
 * speech service) or by typing. She confirms what was heard, then the answer comes only from
 * the record her doctor checked, and is read aloud.
 */
export function AskTab() {
  const st = useStore()
  const { t, lang } = useLang()
  const [mic, setMic] = useState<MicState>('idle')
  const [heard, setHeard] = useState('')
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  const [reply, setReply] = useState<{ q: string; a: Answer } | null>(null)
  const rec = useRef<Awaited<ReturnType<typeof startRecording>> | null>(null)
  useSpeech(reply?.a.text ?? '', lang, true)

  const ask = (q: string) => {
    const question = q.trim()
    if (!question) return
    const zone = (z: Parameters<typeof t>[0]) => t(z).toLowerCase()
    const raw = answer(question, st.record, lang, {
      name: patientName(lang),
      injected: st.injectedZone ? { time: '21:02', zone: zone(`zone.${st.injectedZone}`) } : null,
      nextZone: zone(`zone.${st.suggestedZone}`),
      taken: Object.values(st.today).filter((v) => v === 'ok' || v === 'family').length,
      total: PATIENTS[0].meds.length,
      reading: { value: st.reading.value, time: st.reading.time, low: st.isLow },
      daysToVisit: 2, // demo clock is Wed 9 Dec; the record says Fri 11 Dec
    })
    // Supervisor guard: a number with a unit that is not in her checked record or today's log is never shown.
    const allowed = [...Object.values(st.record.fields).map((f) => f.read), st.reading.value, ...PATIENTS[0].meds.map((m) => m.dose)].join(' ')
    const bad = unknownNumbers(raw.text, allowed)
    if (bad.length) logIncident('answers', `Answer blocked: ${bad.join(', ')} not in her record.`)
    const a = bad.length ? referToDoctor(raw.intent, lang) : raw
    if (a.toDoctor)
      st.addQuestion(
        question,
        st.record.status !== 'confirmed'
          ? 'Asked before her record was checked.'
          : bad.length
            ? 'Answer blocked by the safety check: a number not in her record.'
            : a.intent === 'dose-change'
            ? 'Answered with the care plan, no dose given.'
            : a.intent === 'symptom'
            ? 'Symptom: she was told to call the doctor, SAMU 190 if severe.'
            : 'Not in her record.',
      )
    setReply({ q: question, a })
    setHeard('')
    setTyped('')
  }

  const toggleMic = async () => {
    setError('')
    if (mic === 'recording') {
      setMic('transcribing')
      try {
        const audio = await rec.current!.stop()
        const text = await transcribe(await toWav16k(audio))
        speechBreaker.ok()
        if (text) setHeard(text)
        else setError(t('asrEmpty'))
      } catch {
        speechBreaker.fail('Speech to text did not answer.')
        setError(t('asrOff'))
      }
      setMic('idle')
      return
    }
    try {
      rec.current = await startRecording()
      setReply(null)
      setMic('recording')
    } catch {
      setError(t('micDenied'))
    }
  }

  const chips = ['chipAllergy', 'chipVisit', 'chipInsulin', 'chipLow'] as const

  return (
    <>
      <Card>
        <div className="mb-3 text-lg font-bold">{t('askTitle')}</div>
        <button
          onClick={toggleMic}
          disabled={mic === 'transcribing' || (speechBreaker.open && mic === 'idle')}
          aria-pressed={mic === 'recording'}
          className={`flex min-h-24 w-full items-center justify-center gap-3 rounded-[28px] text-2xl font-bold text-white disabled:opacity-70 ${mic === 'recording' ? 'bg-alert' : 'bg-forest'}`}
        >
          {mic === 'recording' ? <Square size={28} aria-hidden /> : <Mic size={30} aria-hidden />}
          {mic === 'recording' ? t('stop') : mic === 'transcribing' ? t('transcribing') : t('speak')}
        </button>
        {error && <p className="mt-2 text-[15px] text-alert">{error}</p>}

        {heard && (
          <div className="mt-3 flex flex-col gap-3">
            <div className="rounded-2xl bg-page p-4 text-lg" dir="auto">
              <span className="block text-[15px] text-muted">{t('heard')}</span>
              {heard}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => ask(heard)} className="rounded-2xl bg-forest py-3 text-lg font-bold text-white">
                {t('askThis')}
              </button>
              <button onClick={() => setHeard('')} className="rounded-2xl border-2 border-forest py-3 text-lg font-bold text-forest">
                {t('tryAgain')}
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {chips.map((c) => (
            <button key={c} onClick={() => ask(t(c))} className="rounded-full bg-mint px-3.5 py-2 text-[15px] font-bold text-forest">
              {t(c)}
            </button>
          ))}
        </div>

        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault()
            ask(typed)
          }}
        >
          <label htmlFor="typed-q" className="text-[15px] font-bold">
            {t('typeQ')}
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="typed-q"
              dir="auto"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="min-w-0 flex-1 rounded-2xl border-2 border-line px-3 py-2.5 text-lg"
            />
            <button type="submit" className="rounded-2xl bg-forest px-5 text-lg font-bold text-white">
              {t('send')}
            </button>
          </div>
        </form>
      </Card>

      {reply && (
        <Card>
          <p className="text-[15px] text-muted" dir="auto">
            {reply.q}
          </p>
          <p aria-live="polite" className="mt-2 text-xl leading-relaxed font-bold">
            {reply.a.text}
          </p>
          {reply.a.intent === 'took' && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  st.takeMorning('ok')
                  setReply(null)
                }}
                className="rounded-2xl bg-forest py-3 text-lg font-bold text-white"
              >
                {t('yes')}
              </button>
              <button onClick={() => setReply(null)} className="rounded-2xl border-2 border-forest py-3 text-lg font-bold text-forest">
                {t('no')}
              </button>
            </div>
          )}
          {reply.a.from.length > 0 && <p className="mt-3 text-[15px] text-ok">{t('fromRecord')}</p>}
          {reply.a.toDoctor && (
            <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3 text-lg font-bold text-white">
              <Phone size={20} aria-hidden /> {t('callDoc')}
            </button>
          )}
        </Card>
      )}
    </>
  )
}
