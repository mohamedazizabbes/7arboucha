import { useState } from 'react'
import { StoreProvider } from './state/store'
import { ROLES, type Role } from './roles'
import { WelcomePage } from './views/WelcomePage'
import { Mascot } from './components/Mascot'
import { PatientApp } from './views/PatientApp'
import { FamilyApp } from './views/FamilyApp'
import { DoctorDashboard } from './views/DoctorDashboard'
import { EnglishOnly, LangProvider, LangSwitch, useLang } from './i18n'
import { MobileFicheScan } from './components/MobileFicheScan'

export default function App() {
  const sessionId = typeof window === 'undefined' ? undefined : window.location.pathname.match(/^\/scan\/([A-Za-z0-9_-]+)\/?$/)?.[1]
  return (
    <LangProvider>
      {sessionId ? <MobileFicheScan sessionId={sessionId} /> : <Shell />}
    </LangProvider>
  )
}

function Shell() {
  const { t } = useLang()
  const [showWelcome, setShowWelcome] = useState(true)
  const [role, setRole] = useState<Role>('patient')

  const choose = (r: Role) => {
    setRole(r)
    setShowWelcome(false)
  }

  return (
    <StoreProvider>
      {showWelcome ? (
        <WelcomePage roles={ROLES} onChoose={choose} />
      ) : (
        <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-5 sm:py-5">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label={t('viewAs')} className="flex w-fit items-center gap-1 rounded-full bg-white p-1">
            <button
              type="button"
              onClick={() => setShowWelcome(true)}
              className="inline-flex items-center gap-1.5 rounded-full py-1 pr-2 pl-2 text-sm font-semibold text-muted hover:bg-mint hover:text-forest sm:pr-5"
            >
              <Mascot size={28} animated={false} />
              <span className="sr-only sm:not-sr-only">{t('brand')}</span>
            </button>
            <div className="mx-1 h-5 w-px bg-line" />
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                aria-pressed={role === r.id}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold sm:px-5 ${role === r.id ? 'bg-forest text-white' : 'text-forest'}`}
              >
                {t(`role.${r.id}`)}
              </button>
            ))}
          </nav>
          {role === 'patient' && <LangSwitch />}
          </div>
          {role === 'patient' && <PatientApp />}
          {role === 'family' && (
            <EnglishOnly>
              <FamilyApp />
            </EnglishOnly>
          )}
          {role === 'doctor' && (
            <EnglishOnly>
              <DoctorDashboard />
            </EnglishOnly>
          )}
        </div>
      )}
    </StoreProvider>
  )
}
