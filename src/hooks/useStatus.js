import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ApiError,
  ConfigError,
  CONFIG_ERROR_MESSAGE,
  UNAVAILABLE_MESSAGE,
  fetchShards,
  fetchStatus,
} from '../services/statusApi'

export const REFRESH_MS = 20_000

/**
 * Polls the live status snapshot every 20s.
 *
 * phase: 'loading' | 'success' | 'partial' | 'error' | 'unconfigured'
 * Requests never overlap; polling pauses while the tab is hidden and an
 * in-flight request is aborted when the page unmounts.
 */
export function useStatus() {
  const [state, setState] = useState({
    phase: 'loading',
    status: null,
    shards: null,
    error: null,
    refreshing: false,
    lastUpdated: null,
  })
  const inFlight = useRef(false)
  const controller = useRef(null)
  const mounted = useRef(true)

  const load = useCallback(async ({ silent = false } = {}) => {
    if (inFlight.current) return
    inFlight.current = true
    controller.current?.abort()
    const next = new AbortController()
    controller.current = next

    if (mounted.current && !silent) {
      setState((current) => ({ ...current, refreshing: true }))
    } else if (mounted.current && silent) {
      setState((current) => ({ ...current, refreshing: true }))
    }

    const [statusResult, shardsResult] = await Promise.allSettled([
      fetchStatus({ signal: next.signal }),
      fetchShards({ signal: next.signal }),
    ])

    inFlight.current = false
    if (!mounted.current || next.signal.aborted) return

    if (statusResult.status === 'rejected') {
      const error = statusResult.reason
      if (error?.name === 'AbortError') return
      if (error instanceof ConfigError) {
        setState({
          phase: 'unconfigured',
          status: null,
          shards: null,
          error: CONFIG_ERROR_MESSAGE,
          refreshing: false,
          lastUpdated: null,
        })
        return
      }
      setState((current) => ({
        ...current,
        phase: 'error',
        error: error instanceof ApiError && error.message ? error.message : UNAVAILABLE_MESSAGE,
        refreshing: false,
      }))
      return
    }

    const shards =
      shardsResult.status === 'fulfilled' ? shardsResult.value : null

    setState({
      phase: shards ? 'success' : 'partial',
      status: statusResult.value,
      shards,
      error: null,
      refreshing: false,
      lastUpdated: statusResult.value.updatedAt,
    })
  }, [])

  useEffect(() => {
    mounted.current = true
    load()

    const tick = () => {
      if (document.visibilityState === 'visible') load({ silent: true })
    }
    const timer = window.setInterval(tick, REFRESH_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') load({ silent: true })
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      mounted.current = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      controller.current?.abort()
    }
  }, [load])

  const refresh = useCallback(() => load(), [load])
  const retry = useCallback(() => {
    setState((current) => ({ ...current, phase: 'loading', error: null }))
    load()
  }, [load])

  return { ...state, refresh, retry }
}
