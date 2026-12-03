import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Bell } from 'lucide-react'
import { Avatar } from './ui'
import { useLang } from '../i18n'

export interface Tab {
  id: string
  label: string
  icon: LucideIcon
}

interface Props {
  title: string
  initials: string
  alerts?: number
  tabs?: Tab[]
  tab?: string
  onTab?: (id: string) => void
  children: ReactNode
}

/**
 * Phone-shaped shell sized like a real phone (390 x 844 points), scaled down on short screens.
 * The sheet scrolls inside the frame; an optional bottom tab bar splits long screens.
 */
export function PhoneFrame({ title, initials, alerts = 0, tabs, tab, onTab, children }: Props) {
  const { t, dir } = useLang()
  return (
    <div dir={dir} className="mx-auto flex h-[min(844px,calc(100vh-110px))] min-h-[600px] w-full max-w-[390px] flex-col overflow-hidden rounded-[44px] border-[10px] border-ink bg-forest font-legible shadow-xl">
      <div className="flex shrink-0 items-center justify-between px-6 pb-5 pt-4 text-white">
        <span className="text-xl font-bold">{title}</span>
        <div className="flex items-center gap-3">
          <button
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15"
            aria-label={alerts ? t('alertsN', { n: alerts }) : t('alerts')}
          >
            <Bell size={20} aria-hidden />
            {alerts > 0 && (
              <span className="absolute -end-0.5 -top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-alert px-1 text-xs font-bold">
                {alerts}
              </span>
            )}
          </button>
          <Avatar initials={initials} size={44} />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto rounded-t-[32px] bg-page px-4 pb-6 pt-5">{children}</div>
      {tabs && (
        <nav className="grid shrink-0 border-t border-line bg-white" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
          {tabs.map((t) => {
            const on = t.id === tab
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => onTab?.(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[15px] font-bold ${on ? 'text-forest' : 'text-muted'}`}
              >
                <Icon size={24} strokeWidth={on ? 2.5 : 2} aria-hidden />
                {t.label}
              </button>
            )
          })}
        </nav>
      )}
    </div>
  )
}
