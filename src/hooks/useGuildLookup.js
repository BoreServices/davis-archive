import { useCallback, useEffect, useRef, useState } from 'react'
import {
  isValidSnowflake,
  lookupGuildShard,
  normaliseShard,
} from '../services/statusApi'

const DEBOUNCE_MS = 500

/** Debounced Discord server ID -> shard lookup. Enter submits immediately. */
export function useGuildLookup() {
  const [value, setValue] = useState('')
  const [state, setState] = useState({ status: 'idle', result: null, error: null })
  const controller = useRef(null)
  const timer = useRef(null)
  const lastResolved = useRef('')

  const reset = useCallback(() => {
    window.clearTimeout(timer.current)
    controller.current?.abort()
    lastResolved.current = ''
    setState({ status: 'idle', result: null, error: null })
  }, [])

  const run = useCallback(async (id) => {
    controller.current?.abort()
    const next = new AbortController()
    controller.current = next
    setState({ status: 'loading', result: null, error: null })
    try {
      const data = await lookupGuildShard(id, { signal: next.signal })
      if (next.signal.aborted) return
      lastResolved.current = id
      const shard = normaliseShard(
        {
          ...data,
          shard_id: data.shard_id ?? data.shardId,
          status: data.status,
          online: data.online,
        },
        data.shard_id ?? 0,
      )
      setState({
        status: 'success',
        result: {
          guildId: String(data.guild_id ?? id),
          shardId: Number(data.shard_id ?? shard.id),
          shardCount: data.shard_count ?? data.shardCount ?? null,
          status: shard.status,
          online: shard.online,
          latency: shard.latency,
        },
        error: null,
      })
    } catch (error) {
      if (next.signal.aborted || error?.name === 'AbortError') return
      const message =
        error?.status === 404
          ? 'Expel is not in that server, or the ID is wrong.'
          : error?.message || 'Shard lookup failed. Try again.'
      setState({ status: 'error', result: null, error: message })
    }
  }, [])

  const submit = useCallback(() => {
    const id = value.trim()
    if (!isValidSnowflake(id)) {
      setState({
        status: 'error',
        result: null,
        error: 'Enter a valid Discord server ID (17–20 digits).',
      })
      return
    }
    if (state.status === 'success' && lastResolved.current === id) return
    window.clearTimeout(timer.current)
    run(id)
  }, [run, state.status, value])

  const onChange = useCallback(
    (next) => {
      setValue(next.replace(/[^\d]/g, '').slice(0, 22))
      if (!next.trim()) reset()
      else setState((current) => (current.status === 'success' ? current : { status: 'idle', result: null, error: null }))
    },
    [reset],
  )

  useEffect(() => {
    const id = value.trim()
    if (!id) return undefined
    if (!isValidSnowflake(id)) {
      lastResolved.current = ''
      return undefined
    }
    if (lastResolved.current === id) return undefined

    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => run(id), DEBOUNCE_MS)
    return () => window.clearTimeout(timer.current)
  }, [value, run])

  useEffect(() => () => controller.current?.abort(), [])

  return { value, onChange, submit, reset, ...state }
}
