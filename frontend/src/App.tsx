import { useState } from 'react'
import { StoreProvider } from './state/store'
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
  const [role, setRole] = useState<Role>('doctor')

  return (
    <StoreProvider>
      <div className="mx-auto max-w-[1400px] px-5 py-5">
        <nav aria-label="View as" className="mb-6 flex w-fit rounded-full bg-white p-1">
          {ROLES.map((r) => (
            <button
              key={r.id}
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
    </StoreProvider>
  )
}
