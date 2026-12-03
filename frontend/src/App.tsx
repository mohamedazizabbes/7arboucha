import { useState } from 'react'
import { Home } from 'lucide-react'
import { StoreProvider } from './state/store'
import { WelcomePage } from './views/WelcomePage'
import { PatientApp } from './views/PatientApp'
import { FamilyApp } from './views/FamilyApp'
import { DoctorDashboard } from './views/DoctorDashboard'

type Role = 'patient' | 'family' | 'doctor'

const ROLES: { id: Role; label: string }[] = [
  { id: 'patient', label: 'Patient' },
  { id: 'family', label: 'Family' },
  { id: 'doctor', label: 'Doctor' },
]

export default function App() {
  // Adjustable parameter: true shows the Care AI Welcome Page on first load
  const [showWelcome, setShowWelcome] = useState<boolean>(true)
  // Default role set to 'patient' so "let's start" opens PatientApp
  const [role, setRole] = useState<Role>('patient')

  const handleStartPatientFlow = () => {
    setRole('patient')
    setShowWelcome(false)
  }

  return (
    <StoreProvider>
      {showWelcome ? (
        <WelcomePage onStart={handleStartPatientFlow} />
      ) : (
        <div className="mx-auto max-w-[1400px] px-5 py-5">
          {/* Frosted White Pill Navigation Bar (First Care AI Style) */}
          <nav
            aria-label="View as"
            className="mb-6 flex w-fit items-center gap-1 rounded-full border border-white bg-white/90 p-1.5 shadow-[0_6px_18px_rgba(105,125,165,0.08)] backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setShowWelcome(true)}
              title="Back to Welcome Page"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-muted transition hover:bg-mint hover:text-forest"
            >
              <Home className="h-4 w-4" />
              <span>Welcome</span>
            </button>

            <div className="mx-1 h-5 w-px bg-line" />

            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                aria-pressed={role === r.id}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  role === r.id
                    ? 'bg-forest text-white shadow-sm'
                    : 'text-forest hover:bg-mint/70'
                }`}
              >
                {r.label}
              </button>
            ))}
          </nav>

          {role === 'patient' && <PatientApp />}
          {role === 'family' && <FamilyApp />}
          {role === 'doctor' && <DoctorDashboard />}
        </div>
      )}
    </StoreProvider>
  )
}

