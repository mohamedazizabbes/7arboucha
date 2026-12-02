import { useEffect, useState } from 'react'
import { errorText } from './client'

type State<T> = { key: string; data?: T; error?: string; loading: boolean }

/**
 * Loads data for a key (for example "trabelsi/fatma/glucose").
 * Data from another key is never shown, so one patient's values cannot appear under another's name.
 * Bumping `version` reloads the same key and keeps the old data on screen until the new data arrives.
 * A late answer for an old key or version is dropped.
 */
export function useApi<T>(key: string | null, load: () => Promise<T>, version = 0) {
  const [state, setState] = useState<State<T>>({ key: '', loading: true })

  useEffect(() => {
    if (key === null) return
    let live = true
    setState((s) => (s.key === key ? { ...s, loading: true, error: undefined } : { key, loading: true }))
    load().then(
      (data) => live && setState({ key, data, loading: false }),
      (e: unknown) => live && setState((s) => ({ ...s, key, error: errorText(e), loading: false })),
    )
    return () => {
      live = false
    }
    // `load` is a new function every render; the key and version say when to reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version])

  const current = state.key === key
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : undefined,
    loading: !current || state.loading,
  }
}
