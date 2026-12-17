import { useEffect, useState } from 'react'
import {
  ConfigError,
  fetchGuilds,
  fetchTotals,
} from '../services/communityApi'

/** Loads the live community marquee from the bot's expel-api. */
export function useCommunities() {
  const [state, setState] = useState({
    phase: 'loading',
    guilds: [],
    totals: null,
    error: null,
  })

  useEffect(() => {
    const controller = new AbortController()
    let mounted = true

    const load = async () => {
      const [guildsResult, totalsResult] = await Promise.allSettled([
        fetchGuilds({ signal: controller.signal }),
        fetchTotals({ signal: controller.signal }),
      ])
      if (!mounted || controller.signal.aborted) return

      if (guildsResult.status === 'rejected') {
        const error = guildsResult.reason
        if (error?.name === 'AbortError') return
        setState({
          phase: 'error',
          guilds: [],
          totals: null,
          error:
            error instanceof ConfigError
              ? 'Community data is not configured.'
              : 'Live community data is unavailable right now.',
        })
        return
      }

      setState({
        phase: 'success',
        guilds: guildsResult.value.slice(0, 24),
        totals: totalsResult.status === 'fulfilled' ? totalsResult.value : null,
        error: null,
      })
    }

    load()
    return () => {
      mounted = false
      controller.abort()
    }
  }, [])

  return state
}
