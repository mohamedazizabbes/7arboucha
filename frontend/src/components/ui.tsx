import type { ReactNode } from 'react'
import { useLang } from '../i18n'

export function Card({
  children,
  className = '',
  pad = 'p-5',
}: {
  children: ReactNode
  className?: string
  pad?: string
}) {
  return <div className={`rounded-3xl bg-white ${pad} ${className}`}>{children}</div>
}

type Tone = 'ok' | 'warn' | 'alert' | 'neutral'
const tones: Record<Tone, string> = {
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  alert: 'bg-alert-soft text-alert',
  neutral: 'bg-page text-muted',
}

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function Avatar({ initials, size = 36 }: { initials: string; size?: number }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-mint text-sm font-semibold text-forest"
    >
      {initials}
    </span>
  )
}

/** Marks a feature that runs on simulated data in the demo (spec: simulated parts must be clearly identified). */
export function Sim() {
  const { t } = useLang()
  return <Pill tone="neutral">{t('simulated')}</Pill>
}
