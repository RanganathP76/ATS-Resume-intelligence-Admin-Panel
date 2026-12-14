import { useCallback, useEffect, useState } from 'react'

// Loads a paged list again whenever the filters change. A newer request always wins over an older one.
export default function useList(fetcher, filters) {
  const [state, setState] = useState({ loading: true, error: null, data: null })
  const key = JSON.stringify(filters)

  const load = useCallback(() => {
    let cancelled = false
    setState((current) => ({ ...current, loading: true, error: null }))
    fetcher(JSON.parse(key))
      .then((data) => !cancelled && setState({ loading: false, error: null, data }))
      .catch((error) => !cancelled && setState({ loading: false, error: error.message, data: null }))
    return () => {
      cancelled = true
    }
  }, [fetcher, key])

  useEffect(() => load(), [load])
  return { ...state, reload: load }
}
