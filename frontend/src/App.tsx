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
  const [showWelcome, setShowWelcome] = useState(true)
  const [role, setRole] = useState<Role>('patient')

  const start = () => {
    setRole('patient')
    setShowWelcome(false)
  }

  return (
    <StoreProvider>
      {showWelcome ? (
        <WelcomePage onStart={start} />
      ) : (
        <div className="mx-auto max-w-[1400px] px-5 py-5">
          <nav aria-label="View as" className="mb-6 flex w-fit items-center gap-1 rounded-full bg-white p-1">
            <button
              type="button"
              onClick={() => setShowWelcome(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-muted hover:bg-mint hover:text-forest"
            >
              <Home className="h-4 w-4" aria-hidden />
              <span>Welcome</span>
            </button>
            <div className="mx-1 h-5 w-px bg-line" />
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                aria-pressed={role === r.id}
                className={`rounded-full px-5 py-2 text-sm font-semibold ${role === r.id ? 'bg-forest text-white' : 'text-forest'}`}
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
