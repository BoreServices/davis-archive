import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ConfigError,
  fetchCommandIndex,
  CONFIG_ERROR_MESSAGE,
} from '../services/commandsApi'

/**
 * Loads the live command index from the Expel API.
 *
 * status: 'loading' | 'success' | 'error' | 'unconfigured'
 */
export function useCommands() {
  const [state, setState] = useState({
    status: 'loading',
    data: null,
    error: null,
  })
  const [requestKey, setRequestKey] = useState(0)
  const controllerRef = useRef(null)

  useEffect(() => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setState((current) => ({ ...current, status: 'loading', error: null }))

    fetchCommandIndex({ signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return
        setState({ status: 'success', data, error: null })
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === 'AbortError') return
        if (error instanceof ConfigError) {
          setState({
            status: 'unconfigured',
            data: null,
            error: CONFIG_ERROR_MESSAGE,
          })
          return
        }
        setState({
          status: 'error',
          data: null,
          error: error.message,
        })
      })

    return () => controller.abort()
  }, [requestKey])

  const retry = useCallback(() => setRequestKey((key) => key + 1), [])

  return { ...state, retry }
}
