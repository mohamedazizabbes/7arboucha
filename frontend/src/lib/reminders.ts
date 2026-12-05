/**
 * Reminders on the phone: medicines, sugar checks, and one evening check-in (sleep, effort,
 * meals, how she feels). Few on purpose: too many reminders and people stop reading them.
 *
 * Prototype limit: a web app can only fire these while it is open or in the background on the
 * phone. Reminders that arrive with the app closed need Web Push from a server (planned with the
 * database). Free: the browser's own notifications, no SMS.
 */

export interface Reminder {
  id: string
  /** HH:MM today */
  time: string
  title: string
  body: string
}

/** Milliseconds from now to HH:MM today, or null when that time has passed. */
export function msUntil(time: string, now: Date): number | null {
  const [h, m] = time.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  const at = new Date(now)
  at.setHours(h, m, 0, 0)
  const ms = at.getTime() - now.getTime()
  return ms > 0 ? ms : null
}

/** One reminder per time, earliest first: two medicines at 08:00 make one notification. */
export function mergeByTime(list: Reminder[]): Reminder[] {
  const byTime = new Map<string, Reminder>()
  for (const r of list) {
    const same = byTime.get(r.time)
    byTime.set(r.time, same ? { ...same, id: `${same.id}+${r.id}`, body: `${same.body}\n${r.body}` } : r)
  }
  return [...byTime.values()].sort((a, b) => a.time.localeCompare(b.time))
}

async function show(r: Reminder) {
  const opts = { body: r.body, tag: r.id, icon: '/icons/icon-192.png' }
  const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined
  if (reg) await reg.showNotification(r.title, opts)
  else new Notification(r.title, opts)
}

/** Asks once; the answer is the browser's, the patient taps Allow or Block. */
export async function allowNotifications(): Promise<boolean> {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  return (await Notification.requestPermission()) === 'granted'
}

/** Schedules today's reminders that are still ahead. Returns a function that cancels them. */
export function schedule(list: Reminder[], now = new Date()): () => void {
  const timers = mergeByTime(list)
    .map((r) => [r, msUntil(r.time, now)] as const)
    .filter(([, ms]) => ms !== null)
    .map(([r, ms]) => window.setTimeout(() => void show(r), ms!))
  return () => timers.forEach((t) => window.clearTimeout(t))
}

/** Sends one now, so the patient sees what a reminder looks like. */
export const testReminder = (r: Reminder) => show(r)
