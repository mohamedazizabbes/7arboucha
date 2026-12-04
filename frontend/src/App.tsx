import { useState } from 'react'
import { StoreProvider } from './state/store'
import { ROLES, loadProfile, saveProfile, type Profile } from './roles'
import { WelcomePage } from './views/WelcomePage'
import { Mascot } from './components/Mascot'
import { PatientApp } from './views/PatientApp'
import { FamilyApp } from './views/FamilyApp'
import { DoctorDashboard } from './views/DoctorDashboard'
import { DOCTORS } from './data/mock'
import { LangProvider, LangSwitch, useLang, type Key } from './i18n'
import { MobileFicheScan } from './components/MobileFicheScan'
import { setOcrBase } from './lib/ocr'

// A phone opened from the doctor's QR code learns where the OCR service is.
if (typeof window !== 'undefined') {
  const ocr = new URLSearchParams(window.location.search).get('ocr')
  if (ocr && /^https:\/\/[a-z0-9.-]+$/i.test(ocr)) setOcrBase(ocr)
}

export default function App() {
  const sessionId = typeof window === 'undefined' ? undefined : window.location.pathname.match(/^\/scan\/([A-Za-z0-9_-]+)\/?$/)?.[1]
  return (
    <LangProvider>
      {sessionId ? <MobileFicheScan sessionId={sessionId} /> : <Shell />}
    </LangProvider>
  )
}

function Shell() {
  const { t, dir } = useLang()
  const [profile, setProfile] = useState<Profile | null>(loadProfile)
  const role = profile?.role

  const done = (p: Profile) => {
    saveProfile(p)
    setProfile(p)
  }
  const signOut = () => {
    saveProfile(null)
    setProfile(null)
  }

  return (
    <StoreProvider>
      {!profile ? (
        <WelcomePage roles={ROLES} onDone={done} />
      ) : (
        <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-5 sm:py-5">
          <div dir={dir} className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-fit flex-wrap items-center gap-2 rounded-full bg-white py-1 ps-2 pe-1">
              <Mascot size={28} animated={false} />
              <span className="text-sm font-semibold text-ink">
                {t('hello')} {profile.name}
              </span>
              <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-forest">
                {t(`role.${profile.role}`)}
                {profile.detail ? ` · ${t(profile.detail as Key)}` : ''}
                {profile.age ? ` · ${t('years', { n: profile.age })}` : ''}
                {profile.role === 'patient' && (profile.doctorId || profile.doctorName)
                  ? ` · ${t('yourDoctor')}: ${profile.doctorName ? `Dr. ${profile.doctorName.replace(/^dr\.?\s*/i, '')}` : (DOCTORS.find((d) => d.id === profile.doctorId)?.name ?? '')}`
                  : ''}
              </span>
              <button
                type="button"
                onClick={signOut}
                className="rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:bg-mint hover:text-forest"
              >
                {t('changeRole')}
              </button>
            </div>
            <LangSwitch />
          </div>
          {role === 'patient' && <PatientApp />}
          {role === 'family' && (
            <div dir={dir}>
              <FamilyApp />
            </div>
          )}
          {role === 'doctor' && (
            <div dir={dir}>
              <DoctorDashboard doctorId={profile.doctorId} doctorName={profile.name} />
            </div>
          )}
        </div>
      )}
    </StoreProvider>
  )
}
