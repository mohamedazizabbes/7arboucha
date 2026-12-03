/**
 * Daily mood check-in, rules not AI, no diagnosis. The answers go to the doctor,
 * not the family; the family only sees a call request the patient chose to send.
 */
export type Mood = 'good' | 'okay' | 'tired' | 'down'
export type Worry = 'sugar' | 'injections' | 'alone' | 'other'

export interface MoodEntry {
  day: string
  mood: Mood
  worry?: Worry
}

const WORRY_EN: Record<Worry, string> = {
  sugar: 'her sugar',
  injections: 'the injections',
  alone: 'feeling alone',
  other: 'something else',
}

/** Fatma's last six check-ins, Thursday to Tuesday (demo data). */
export const MOOD_HISTORY: MoodEntry[] = [
  { day: 'Thu', mood: 'okay' },
  { day: 'Fri', mood: 'tired', worry: 'injections' },
  { day: 'Sat', mood: 'okay' },
  { day: 'Sun', mood: 'down', worry: 'injections' },
  { day: 'Mon', mood: 'tired', worry: 'sugar' },
  { day: 'Tue', mood: 'down', worry: 'injections' },
]

export const isLowMood = (m: Mood) => m === 'tired' || m === 'down'

/** One line for the doctor summary: how many of the last 7 check-ins were tired or down, and about what. */
export function moodInsight(entries: MoodEntry[]): string | null {
  const last = entries.slice(-7)
  if (!last.length) return null
  const low = last.filter((e) => isLowMood(e.mood))
  const counts = new Map<Worry, number>()
  for (const e of low) if (e.worry) counts.set(e.worry, (counts.get(e.worry) ?? 0) + 1)
  const top = [...counts].sort((a, b) => b[1] - a[1])[0]
  if (low.length >= 4)
    return `Tired or down on ${low.length} of the last ${last.length} check-ins${top ? `, most often about ${WORRY_EN[top[0]]} (${top[1]})` : ''}. Worth asking about at the visit.`
  return `Mood check-ins: ${last.length - low.length} of ${last.length} good or okay.`
}
