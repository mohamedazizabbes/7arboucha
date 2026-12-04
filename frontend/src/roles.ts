/** The three views of the app, chosen on the welcome page and in the view switcher. */
export type Role = 'patient' | 'family' | 'doctor'

export const ROLES: { id: Role; label: string }[] = [
  { id: 'patient', label: 'Patient' },
  { id: 'family', label: 'Family' },
  { id: 'doctor', label: 'Doctor' },
]

/** Who is using this device: chosen once on the welcome page, kept in this browser only. */
export interface Profile {
  role: Role
  name: string
  /** Family: relation key. Doctor: specialty key. */
  detail?: string
  /** Patient only. */
  age?: number
  /** Patient: their doctor. Doctor: who they are. An id from DOCTORS, when the typed name matches one. */
  doctorId?: string
  /** Patient: the doctor's name as typed. */
  doctorName?: string
}

const KEY = 'profile'

export function loadProfile(): Profile | null {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Profile | null
    return p && ROLES.some((r) => r.id === p.role) && typeof p.name === 'string' ? p : null
  } catch {
    return null
  }
}

export function saveProfile(p: Profile | null) {
  if (p) localStorage.setItem(KEY, JSON.stringify(p))
  else localStorage.removeItem(KEY)
}

/** The signed-in patient's own name, or the demo patient's. */
export function patientName(lang: string): string {
  const p = loadProfile()
  if (p?.role === 'patient' && p.name) return p.name
  return lang === 'ar' ? 'فاطمة' : 'Fatma'
}
