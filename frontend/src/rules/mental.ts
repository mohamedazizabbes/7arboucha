/**
 * Mental health screen, rules not AI, no diagnosis. Only the doctor sees the results.
 *
 * 1. PHQ-2: the two first questions of the PHQ-9 (public domain), about the last two weeks.
 *    Each answer scores 0 to 3; a total of 3 or more is a positive screen: the doctor follows up
 *    (PHQ-9 or a talk at the visit). ADA Standards of Care ask for regular screening for
 *    depression and diabetes distress in people with diabetes.
 * 2. Voice note: what the patient says in her own words is written down by the local speech
 *    service (Vosk, Tunisian Arabic) and checked against fixed word lists.
 *    - urgent: words about wanting to die or to hurt oneself. The doctor is alerted at once and the
 *      patient is shown SAMU 190 and the choice to ask her family to call.
 *    - distress: tired of it all, alone, cannot sleep, afraid. The doctor sees it in the summary.
 *    A flag only asks a human to look; it never says she is or is not depressed. A missed word
 *    lowers nothing: the PHQ-2 and the mood check-in still apply.
 *
 * No language model reads these words: a model can miss or invent, and a voice note about
 * mental health must not leave the care team. If one is added later, it may only add a flag
 * for the doctor, never remove one (the same rule as the risk model).
 *
 * The word lists must be checked by a Tunisian clinician (REVIEWED stays false until then).
 */

export const REVIEWED = false

/** 0 not at all, 1 several days, 2 more than half the days, 3 nearly every day */
export type Phq = 0 | 1 | 2 | 3

export function phq2Positive(a: Phq, b: Phq): boolean {
  return a + b >= 3
}

export type Flag = 'urgent' | 'distress' | 'none'

/** Arabic written the same way whatever the spelling: no short vowels, one alef, ta marbuta as ha. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[ً-ٰٟـ]/g, '') // Arabic short vowels, tatweel
    .replace(/[̀-ͯ]/g, '') // Latin accents
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Darija in Arabic script and in Latin letters (arabizi), French, English.
const URGENT = [
  'نحب نموت',
  'نحب نتوفى',
  'نقتل روحي',
  'نقتل نفسي',
  'ننتحر',
  'انتحار',
  'ما عادش نحب نعيش',
  'ماعادش نحب نعيش',
  'خير لي نموت',
  'nheb nmout',
  'nhab nmout',
  'nheb nmot',
  'ma3adech nheb n3ich',
  'ma3adech nhab n3ich',
  'rabi yeddini',
  'ربي يخذني',
  'n9tel rou7i',
  'n9tel rouhi',
  'nentahar',
  'suicide',
  'me suicider',
  'me tuer',
  'envie de mourir',
  'veux mourir',
  'en finir',
  'plus envie de vivre',
  'kill myself',
  'want to die',
  'end my life',
  'end it all',
]

const DISTRESS = [
  'تعبت',
  'ما عادش فيها فايدة',
  'ماعادش فيها فايدة',
  'ma3adech fiha fayda',
  'فديت',
  'وحدي',
  'وحيدة',
  'ما نرقدش',
  'مانرقدش',
  'خايفة',
  'قلقان',
  'مقلقة',
  'ta3bt',
  'fadit',
  'wa7di',
  'ma nor9odch',
  'khayfa',
  "j'en ai marre",
  'fatiguée de tout',
  'toute seule',
  'je ne dors plus',
  'angoisse',
  'déprimée',
  'sans espoir',
  'tired of everything',
  'all alone',
  'cannot sleep',
  "can't sleep",
  'hopeless',
  'no point',
]

/** Which words of the voice note need a human to look, and how fast. */
export function voiceFlag(text: string): { flag: Flag; matched: string[] } {
  const t = ` ${normalize(text)} `
  const hit = (w: string) => t.includes(normalize(w))
  const urgent = URGENT.filter(hit)
  if (urgent.length) return { flag: 'urgent', matched: urgent }
  const distress = DISTRESS.filter(hit)
  return { flag: distress.length ? 'distress' : 'none', matched: distress }
}
