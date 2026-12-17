/**
 * Expel status API client.
 *
 * Base URL comes from `VITE_EXPEL_API_URL` (same variable the commands
 * dashboard uses). There is no mock fallback: a missing variable raises a
 * configuration error and a failed request raises an ApiError.
 *
 * Contract documented in docs/status-api.md:
 *   GET {base}/api/status
 *   GET {base}/api/status/shards
 *   GET {base}/api/status/shard/:guild_id
 */

import { ApiError, ConfigError, getApiBaseUrl } from './commandsApi'

export { ApiError, ConfigError }
export const CONFIG_ERROR_MESSAGE =
  'Status API is not configured. Please set VITE_EXPEL_API_URL.'
export const UNAVAILABLE_MESSAGE = "Unable to retrieve Expel's live status."

const num = (value) => {
  if (value === null || value === undefined || value === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const str = (value) => (typeof value === 'string' ? value : null)

export const OVERALL_STATES = {
  operational: {
    label: 'Fully Operational',
    sentence: 'Expel is fully operational',
    tone: 'ok',
  },
  degraded: {
    label: 'Partially Degraded',
    sentence: 'Expel is partially degraded',
    tone: 'warn',
  },
  outage: {
    label: 'Major Outage',
    sentence: 'Expel is experiencing a major outage',
    tone: 'down',
  },
  initializing: {
    label: 'Initializing',
    sentence: 'Expel is initializing',
    tone: 'init',
  },
}

export function overallState(status) {
  const raw = String(status?.status ?? '').toLowerCase()
  return OVERALL_STATES[raw] ? raw : 'initializing'
}

/** Normalise a shard row into { id, status, online, latency, guilds, members }. */
export function normaliseShard(raw, index = 0) {
  if (!raw || typeof raw !== 'object') return null
  const status = String(raw.status ?? raw.state ?? '').toLowerCase()
  let level = 'unknown'
  if (['operational', 'online', 'ready', 'connected'].includes(status)) level = 'operational'
  else if (['degraded', 'reconnecting', 'resuming', 'idle'].includes(status)) level = 'degraded'
  else if (['offline', 'disconnected', 'dead'].includes(status)) level = 'offline'
  else if (raw.online === true) level = 'operational'
  else if (raw.online === false) level = 'offline'

  return {
    id: num(raw.shard_id ?? raw.id ?? raw.shard ?? index) ?? index,
    status: level,
    online: typeof raw.online === 'boolean' ? raw.online : level !== 'unknown' ? level !== 'offline' : null,
    latency: num(raw.latency ?? raw.ping ?? raw.ws_latency),
    guilds: num(raw.guilds ?? raw.guild_count ?? raw.servers ?? raw.server_count),
    members: num(raw.members ?? raw.member_count ?? raw.users ?? raw.user_count),
  }
}

export function normaliseStatus(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  return {
    status: overallState(source),
    totalShards: num(source.total_shards ?? source.shard_count ?? source.totalShards),
    onlineShards: num(source.online_shards ?? source.onlineShards),
    guilds: num(source.guilds ?? source.guild_count ?? source.servers),
    members: num(source.members ?? source.member_count ?? source.users),
    averageLatency: num(source.average_latency ?? source.averageLatency ?? source.latency),
    fastestLatency: num(source.fastest_latency ?? source.fastestLatency),
    slowestLatency: num(source.slowest_latency ?? source.slowestLatency),
    lastRestart: num(source.last_restart ?? source.lastRestart ?? source.started_at),
    updatedAt: num(source.updated_at ?? source.updatedAt),
    alive: source.alive !== false,
    stale: source.stale === true,
  }
}

export function normaliseShards(raw) {
  const list = Array.isArray(raw) ? raw : raw?.shards
  if (!Array.isArray(list)) return null
  return list
    .map((shard, index) => normaliseShard(shard, index))
    .filter(Boolean)
    .sort((a, b) => a.id - b.id)
}

async function request(path, { signal } = {}) {
  let base
  try {
    base = getApiBaseUrl()
  } catch {
    throw new ConfigError(CONFIG_ERROR_MESSAGE)
  }

  let response
  try {
    response = await fetch(`${base}${path}`, {
      signal,
      headers: { accept: 'application/json' },
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new ApiError('Unable to reach the Expel status API.', { cause: error })
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    throw new ApiError(
      str(body?.message) || str(body?.error) || `Status API responded ${response.status}.`,
      { status: response.status },
    )
  }
  return body
}

export async function fetchStatus({ signal } = {}) {
  return normaliseStatus(await request('/api/status', { signal }))
}

export async function fetchShards({ signal } = {}) {
  const data = await request('/api/status/shards', { signal })
  return normaliseShards(data)
}

export async function lookupGuildShard(guildId, { signal } = {}) {
  const safe = encodeURIComponent(String(guildId).trim())
  return request(`/api/status/shard/${safe}`, { signal })
}

/** Discord snowflake: 17–20 digits with a plausible creation date. */
export function isValidSnowflake(value) {
  const text = String(value ?? '').trim()
  if (!/^\d{17,20}$/.test(text)) return false
  let id
  try {
    id = BigInt(text)
  } catch {
    return false
  }
  if (id <= 0n) return false
  const timestamp = (id >> 22n) + 1420070400000n
  const now = BigInt(Date.now())
  return timestamp > 1420070400000n && timestamp < now + 86_400_000n
}

const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})
const grouped = new Intl.NumberFormat('en-US')

export function formatCount(value) {
  const n = num(value)
  if (n === null || n < 0) return 'N/A'
  return n >= 1_000_000 ? compact.format(n) : grouped.format(Math.round(n))
}

export function formatLatency(value) {
  const n = num(value)
  if (n === null) return 'N/A'
  return `${Math.round(n)}ms`
}

/** Compact relative time: 21s ago, 4m ago, 22h ago, 3d ago. */
export function formatAgo(timestampSeconds, nowMs = Date.now()) {
  const seconds = num(timestampSeconds)
  if (seconds === null) return null
  const diff = Math.max(0, Math.floor(nowMs / 1000 - seconds))
  if (diff < 5) return 'just now'
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86_400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86_400)}d ago`
}

export function formatAgoLong(timestampSeconds, nowMs = Date.now()) {
  const seconds = num(timestampSeconds)
  if (seconds === null) return null
  const diff = Math.max(0, Math.floor(nowMs / 1000 - seconds))
  if (diff < 60) return `${diff} seconds`
  if (diff < 3600) {
    const minutes = Math.floor(diff / 60)
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
  }
  if (diff < 86_400) {
    const hours = Math.floor(diff / 3600)
    return `${hours} ${hours === 1 ? 'hour' : 'hours'}`
  }
  const days = Math.floor(diff / 86_400)
  return `${days} ${days === 1 ? 'day' : 'days'}`
}
