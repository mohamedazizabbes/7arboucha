import type { ReactNode } from 'react'
import { Bell } from 'lucide-react'
import { Avatar } from './ui'

interface Props {
  title: string
  initials: string
  alerts?: number
  children: ReactNode
}

/** Phone-shaped shell: green header, white sheet with a rounded top edge. */
export function PhoneFrame({ title, initials, alerts = 0, children }: Props) {
  return (
    <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[44px] border-[10px] border-ink bg-forest font-legible shadow-xl">
      <div className="flex items-center justify-between px-6 pb-6 pt-5 text-white">
        <span className="text-xl font-bold">{title}</span>
        <div className="flex items-center gap-3">
          <button
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15"
            aria-label={alerts ? `${alerts} alerts` : 'Alerts'}
          >
            <Bell size={20} aria-hidden />
            {alerts > 0 && (
              <span className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-alert px-1 text-xs font-bold">
                {alerts}
              </span>
            )}
          </button>
          <Avatar initials={initials} size={44} />
        </div>
      </div>
      <div className="min-h-[640px] rounded-t-[32px] bg-page px-4 pb-8 pt-5">{children}</div>
    </div>
  )
}
