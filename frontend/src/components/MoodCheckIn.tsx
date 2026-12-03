import { lazy, Suspense, useEffect, useState } from 'react'
import { useStore } from '../state/store'
import { useLang } from '../i18n'
import type { Key, Lang } from '../i18n'
import { isLowMood } from '../rules/mood'
import type { Mood, Worry } from '../rules/mood'
import { Mascot } from './Mascot'

const TalkingPill = lazy(() => import('./TalkingPill'))

const MOODS: Mood[] = ['good', 'okay', 'tired', 'down']
const WORRIES: Worry[] = ['sugar', 'injections', 'alone', 'other']
const VOICE_LANG: Record<Lang, string> = { en: 'en', fr: 'fr', ar: 'ar' }

/**
 * Reads the line aloud with the browser's own voice when one exists for the language;
 * otherwise the pill still moves its mouth for about as long as the line takes to read.
 */
function useSpeech(text: string, lang: Lang, on: boolean) {
  const [speaking, setSpeaking] = useState(false)
  useEffect(() => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
    synth?.cancel()
    const voices = synth?.getVoices() ?? []
    const voice = voices.find((v) => v.lang.toLowerCase().startsWith(VOICE_LANG[lang]))
    const timers: number[] = []
    if (on && synth && (voice || voices.length === 0)) {
      const u = new SpeechSynthesisUtterance(text)
      u.lang = voice?.lang ?? { en: 'en-GB', fr: 'fr-FR', ar: 'ar-SA' }[lang]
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

type Step = 'mood' | 'worry' | 'call' | 'thanksGood' | 'thanksLow' | 'thanksCall'
const LINE: Record<Step, Key> = {
  mood: 'mood.greet',
  worry: 'mood.worryQ',
  call: 'mood.callQ',
  thanksGood: 'mood.thanksGood',
  thanksLow: 'mood.thanksLow',
  thanksCall: 'mood.thanksCall',
}

/** Shown when the patient opens the app, once a day: the mascot asks how she feels. */
export function MoodCheckIn() {
  const st = useStore()
  const { t, lang } = useLang()
  const [step, setStep] = useState<Step>('mood')
  const [mood, setMood] = useState<Mood | null>(null)
  const [voiceOn, setVoiceOn] = useState(true)
  const line = t(LINE[step])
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
                if (mood) st.setMood(mood, w)
                setStep(w === 'alone' ? 'call' : 'thanksLow')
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
                setStep('thanksCall')
              }}
            >
              {t('yes')}
            </button>
            <button className={answer} onClick={() => setStep('thanksLow')}>
              {t('no')}
            </button>
          </>
        )}
        {step.startsWith('thanks') && (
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
        {!step.startsWith('thanks') && (
          <button onClick={st.finishCheckIn} className="rounded-xl border border-line px-4 py-2 text-[15px] text-muted">
            {t('notNow')}
          </button>
        )}
      </div>
    </div>
  )
}
