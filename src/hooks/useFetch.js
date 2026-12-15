import { useEffect, useState } from 'react'

// Loads JSON from a URL. Call reload() to try again.
export function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: false })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState({ data: null, loading: true, error: false })
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(res.status)
        return res.json()
      })
      .then((data) => setState({ data, loading: false, error: false }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ data: null, loading: false, error: true })
      })
    return () => controller.abort()
  }, [url, attempt])

  return { ...state, reload: () => setAttempt((n) => n + 1) }
}
