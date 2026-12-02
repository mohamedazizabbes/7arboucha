import type { Alert, EventCreate } from './types'

/**
 * The patient's and the family's phones talk to the backend with the patient's app link.
 * Demo only: one fixed link for Fatma; a real app pairs each device.
 */
const APP = '/api/app/demo-fatma-app'

export async function backendUp(): Promise<boolean> {
  try {
    const r = await fetch('/api/health')
    return r.ok
  } catch {
    return false
  }
}

export async function postEvent(body: EventCreate): Promise<boolean> {
  try {
    const r = await fetch(`${APP}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    return r.ok
  } catch {
    return false
  }
}

export async function familyAlerts(): Promise<Alert[] | null> {
  try {
    const r = await fetch(`${APP}/alerts?audience=family`)
    return r.ok ? ((await r.json()) as Alert[]) : null
  } catch {
    return null
  }
}

/** Patient-approved emergency card, read with the link she shared (demo link for Fatma). */
export type EmergencyCard = {
  name: string
  age: number
  conditions: string
  blood_group: string
  allergies: string
  warnings: string[]
  meds: string[]
  doctor: { name: string; phone: string }
  contact_name: string
  contact_phone: string
  emergency_number: string
  approved_on: string
}

export async function emergencyCard(): Promise<EmergencyCard | null> {
  try {
    const r = await fetch('/api/emergency-card/demo-fatma-7f3k9q')
    return r.ok ? ((await r.json()) as EmergencyCard) : null
  } catch {
    return null
  }
}
