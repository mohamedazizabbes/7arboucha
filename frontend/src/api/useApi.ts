import { useEffect, useState } from 'react'
import { errorText } from './client'

type State<T> = { key: string; version: number; data?: T; error?: string }

/**
 * Loads data for a key (for example "trabelsi/fatma/glucose").
 * Data from another key is never shown, so one patient's values cannot appear under another's name.
 * Bumping `version` reloads the same key and keeps the old data on screen until the new data arrives.
 * A late answer for an old key or version is dropped.
 */
export function useApi<T>(key: string, load: () => Promise<T>, version = 0) {
  const [state, setState] = useState<State<T> | null>(null)

  useEffect(() => {
    let live = true
    load().then(
      (data) => live && setState({ key, version, data }),
      (e: unknown) => live && setState((s) => ({ key, version, data: s?.key === key ? s.data : undefined, error: errorText(e) })),
    )
    return () => {
      live = false
    }
    // `load` is a new function every render; the key and version say when to reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version])

  const sameKey = state?.key === key
  const fresh = sameKey && state.version === version
  return {
    data: sameKey ? state.data : undefined,
    error: fresh ? state.error : undefined,
    loading: !fresh,
  }
}
