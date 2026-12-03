/** The three views of the app, chosen on the welcome page and in the view switcher. */
export type Role = 'patient' | 'family' | 'doctor'

export const ROLES: { id: Role; label: string }[] = [
  { id: 'patient', label: 'Patient' },
  { id: 'family', label: 'Family' },
  { id: 'doctor', label: 'Doctor' },
]
