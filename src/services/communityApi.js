import { ApiError, ConfigError, getApiBaseUrl } from './commandsApi'

export { ApiError, ConfigError }

const hueFor = (name) => {
  let hash = 0
  for (const char of String(name)) hash = (hash * 31 + char.charCodeAt(0)) % 360
  return hash
}

const initialsFor = (name) => {
  const words = String(name).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return '?'
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase()
  return words
    .slice(0, 3)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function normalizeGuild(raw, index) {
  if (!raw || typeof raw !== 'object') return null
  const name = String(raw.name ?? '').trim()
  if (!name) return null
  const members = Number(raw.members ?? raw.member_count ?? 0)
  return {
    id: `${index}-${name}`,
    name,
    members: Number.isFinite(members) ? members : 0,
    icon: typeof raw.icon === 'string' && raw.icon.startsWith('http') ? raw.icon : '',
    verified: raw.verified !== false,
    hue: hueFor(name),
    initials: initialsFor(name),
  }
}

async function request(path, { signal } = {}) {
  let base
  try {
    base = getApiBaseUrl()
  } catch {
    throw new ConfigError('Community API is not configured. Please set VITE_EXPEL_API_URL.')
  }
  let response
  try {
    response = await fetch(`${base}${path}`, {
      signal,
      headers: { accept: 'application/json' },
    })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new ApiError('Unable to reach the Expel API.', { cause: error })
  }
  if (!response.ok) {
    throw new ApiError(`Expel API responded ${response.status}.`, { status: response.status })
  }
  return response.json()
}

/** GET /guilds — real guilds pushed by the bot, largest first. */
export async function fetchGuilds({ signal } = {}) {
  const data = await request('/guilds', { signal })
  const list = Array.isArray(data) ? data : data?.guilds
  if (!Array.isArray(list)) return []
  return list
    .map(normalizeGuild)
    .filter(Boolean)
    .sort((a, b) => b.members - a.members)
}

/** Totals for the social-proof line, from the same snapshot as /status. */
export async function fetchTotals({ signal } = {}) {
  const data = await request('/api/status', { signal })
  const members = Number(data?.members)
  const guilds = Number(data?.guilds)
  return {
    members: Number.isFinite(members) ? members : null,
    guilds: Number.isFinite(guilds) ? guilds : null,
  }
}
