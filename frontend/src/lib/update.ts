/**
 * New version on Vercel: every open copy of the app switches to it.
 * Each build names its main script with a hash (/assets/index-<hash>.js). When the page comes back
 * to the front, or every 5 minutes, we fetch the live page and compare that name with ours.
 * Different means a new deploy: reload once. Data in localStorage (language, consent) is kept.
 */

const ENTRY = /\/assets\/index-[\w-]+\.js/

/** The entry script name in an HTML page, or null. */
export function entryOf(html: string): string | null {
  return html.match(ENTRY)?.[0] ?? null
}

async function check() {
  const mine = entryOf(document.documentElement.outerHTML)
  if (!mine) return
  try {
    const res = await fetch('/', { cache: 'no-store' })
    if (!res.ok) return
    const live = entryOf(await res.text())
    if (live && live !== mine) location.reload()
  } catch {
    // Offline: keep the version we have.
  }
}

export function watchForUpdates() {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void check()
  })
  window.setInterval(() => void check(), 5 * 60 * 1000)
}
