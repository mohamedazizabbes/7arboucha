import { patientName } from '../roles'
import { lazy, Suspense, useRef, useState } from 'react'
import { useStore } from '../state/store'
import { useLang } from '../i18n'
import type { Key } from '../i18n'
import { startRecording, toWav16k, transcribe, useSpeech } from '../speech'
import type { Phq } from '../rules/mental'
import { isLowMood } from '../rules/mood'
import type { Mood, Worry } from '../rules/mood'
import { Mascot } from './Mascot'

const TalkingPill = lazy(() => import('./TalkingPill'))

const MOODS: Mood[] = ['good', 'okay', 'tired', 'down']
const WORRIES: Worry[] = ['sugar', 'injections', 'alone', 'other']
type Step = 'mood' | 'worry' | 'call' | 'phq1' | 'phq2' | 'voice' | 'crisis' | 'thanksGood' | 'thanksLow' | 'thanksCall' | 'thanksVoice'
const PHQ: Phq[] = [0, 1, 2, 3]
const LINE: Record<Step, Key> = {
  mood: 'mood.greet',
  worry: 'mood.worryQ',
  call: 'mood.callQ',
  thanksGood: 'mood.thanksGood',
  thanksLow: 'mood.thanksLow',
  thanksCall: 'mood.thanksCall',
  phq1: 'phq.1',
  phq2: 'phq.2',
  voice: 'voice.q',
  crisis: 'voice.crisis',
  thanksVoice: 'voice.thanks',
}

/** Shown when the patient opens the app, once a day: the mascot asks how she feels. */
export function MoodCheckIn() {
  const st = useStore()
  const { t, lang } = useLang()
  const [step, setStep] = useState<Step>('mood')
  const [mood, setMood] = useState<Mood | null>(null)
  const [voiceOn, setVoiceOn] = useState(false)
  const [worry, setWorry] = useState<Worry | null>(null)
  const [called, setCalled] = useState(false)
  const [phq1, setPhq1] = useState<Phq>(0)
  const [mic, setMic] = useState<'idle' | 'recording' | 'transcribing'>('idle')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const rec = useRef<{ stop: () => Promise<Blob> } | null>(null)
  const sendNote = (text: string) => {
    if (!text.trim()) return
    setStep(st.addVoiceNote(text.trim()) === 'urgent' ? 'crisis' : 'thanksVoice')
  }
  // The voice note is written down on our own speech service; nothing goes to a cloud model.
  const toggleMic = async () => {
    setError('')
    if (mic === 'recording') {
      setMic('transcribing')
      try {
        const text = await transcribe(await toWav16k(await rec.current!.stop()))
        if (text) setNote(text)
        else setError(t('asrEmpty'))
      } catch {
        setError(t('asrOff'))
      }
      setMic('idle')
      return
    }
    try {
      rec.current = await startRecording()
      setMic('recording')
    } catch {
      setError(t('micDenied'))
    }
  }
  // Personal: yesterday's check-in shapes today's greeting and the thanks.
  const yesterday = st.moods.filter((m) => m.day !== 'Wed').at(-1)
  const wasLow = yesterday ? isLowMood(yesterday.mood) : false
  const line =
    step === 'mood' && wasLow && yesterday?.worry && yesterday.worry !== 'other'
      ? t('mood.greetAfterLow', { name: patientName(lang), worry: t(`worryOf.${yesterday.worry}`) })
      : step === 'thanksGood' && wasLow
        ? `${t('mood.better')} ${t(LINE[step])}`
        : step === 'thanksLow' && (worry === 'sugar' || worry === 'injections')
          ? `${t(LINE[step])} ${t(`tip.${worry}`)}`
          : t(LINE[step], { name: patientName(lang) })
  const speaking = useSpeech(line, lang, voiceOn)
  const answer = 'rounded-2xl border-2 border-forest bg-white py-4 text-xl font-bold text-forest active:bg-mint'
  const primary = 'rounded-2xl bg-forest py-4 text-xl font-bold text-white'

  return (
    <div className="flex min-h-full flex-col items-center gap-4">
      <Suspense fallback={<Mascot size={150} />}>
        <TalkingPill speaking={speaking} size={170} />
      </Suspense>

      <p aria-live="polite" className="w-full rounded-3xl bg-white p-5 text-center text-2xl leading-snug font-bold">
        {line}
      </p>

      <div className="grid w-full grid-cols-2 gap-3">
        {step === 'mood' &&
          MOODS.map((m) => (
            <button
              key={m}
              className={answer}
              onClick={() => {
                setMood(m)
                st.setMood(m)
                setStep(isLowMood(m) ? 'worry' : 'thanksGood')
              }}
            >
              {t(`mood.${m}`)}
            </button>
          ))}
        {step === 'worry' &&
          WORRIES.map((w) => (
            <button
              key={w}
              className={answer}
              onClick={() => {
                setWorry(w)
                if (mood) st.setMood(mood, w)
                setStep(w === 'alone' ? 'call' : 'phq1')
              }}
            >
              {t(`worry.${w}`)}
            </button>
          ))}
        {step === 'call' && (
          <>
            <button
              className={primary}
              onClick={() => {
                st.askCall()
                setCalled(true)
                setStep('phq1')
              }}
            >
              {t('yes')}
            </button>
            <button className={answer} onClick={() => setStep('phq1')}>
              {t('no')}
            </button>
          </>
        )}
        {(step === 'phq1' || step === 'phq2') &&
          PHQ.map((a) => (
            <button
              key={a}
              className={`${answer} text-lg`}
              onClick={() => {
                if (step === 'phq1') {
                  setPhq1(a)
                  setStep('phq2')
                } else {
                  st.setPhq(phq1, a)
                  setStep(called ? 'thanksCall' : 'thanksLow')
                }
              }}
            >
              {t(a === 0 ? 'phq.0' : `phq.a${a}`)}
            </button>
          ))}
        {step === 'voice' && (
          <div className="col-span-2 flex flex-col gap-3">
            <button
              onClick={toggleMic}
              disabled={mic === 'transcribing'}
              aria-pressed={mic === 'recording'}
              className={mic === 'recording' ? `${primary} bg-alert` : primary}
            >
              {mic === 'recording' ? t('stop') : mic === 'transcribing' ? t('transcribing') : t('speak')}
            </button>
            <label htmlFor="voice-note" className="text-[15px] text-muted">
              {t('voice.write')}
            </label>
            <textarea
              id="voice-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="rounded-2xl border-2 border-line bg-white p-3 text-lg"
            />
            {error && <p className="text-[15px] text-alert">{error}</p>}
            <button className={answer} disabled={!note.trim()} onClick={() => sendNote(note)}>
              {t('voice.send')}
            </button>
          </div>
        )}
        {step === 'crisis' && (
          <>
            <a href="tel:190" className={`${primary} col-span-2 bg-alert text-center`}>
              {t('voice.call190')}
            </a>
            <button
              className={`${answer} col-span-2`}
              onClick={() => {
                st.askCall()
                setStep('thanksCall')
              }}
            >
              {t('voice.callFamily')}
            </button>
          </>
        )}
        {step.startsWith('thanks') && step !== 'thanksVoice' && (
          <button className={`${answer} col-span-2`} onClick={() => setStep('voice')}>
            {t('voice.ask')}
          </button>
        )}
        {(step.startsWith('thanks') || step === 'crisis') && (
          <button className={`${primary} col-span-2`} onClick={st.finishCheckIn}>
            {t('seeDay')}
          </button>
        )}
      </div>

      <p className="px-2 text-center text-[15px] text-muted">{t('mood.privacy')}</p>

      <div className="mt-auto flex w-full justify-between gap-3">
        <button
          aria-pressed={voiceOn}
          onClick={() => setVoiceOn((v) => !v)}
          className={`rounded-xl border px-4 py-2 text-[15px] ${voiceOn ? 'border-forest bg-mint text-forest' : 'border-line text-muted'}`}
        >
          {t('readAloud')}
        </button>
        {!step.startsWith('thanks') && step !== 'crisis' && (
          <button onClick={st.finishCheckIn} className="rounded-xl border border-line px-4 py-2 text-[15px] text-muted">
            {t('notNow')}
          </button>
        )}
      </div>
    </div>
  )
}
