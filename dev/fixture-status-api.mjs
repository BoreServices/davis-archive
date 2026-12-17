/**
 * Development fixture for the Expel status API.
 *
 * Mirrors the public status routes implemented in the bot's expel-api
 * (backend/expel-api/src/status.rs). It is a development tool only: the website
 * never falls back to it.
 *
 *   node dev/fixture-status-api.mjs            # http://127.0.0.1:8788
 *   VITE_EXPEL_API_URL=http://127.0.0.1:8788 npm run dev
 *
 * FIXTURE_MODE=degraded|outage|initializing changes the health mix.
 * An unknown guild (not in the sample list) returns 404 on purpose.
 */
import { createServer } from 'node:http'

const PORT = Number(process.env.FIXTURE_PORT ?? 8788)
const HOST = process.env.FIXTURE_HOST ?? '127.0.0.1'
const MODE = process.env.FIXTURE_MODE ?? 'operational'

const SHARD_COUNT = 32
const RESTART_AGO = 22 * 60 * 60 + 14 * 60

const shards = Array.from({ length: SHARD_COUNT }, (_, id) => {
  let status = 'operational'
  if (MODE === 'degraded' && id === 5) status = 'degraded'
  if (MODE === 'degraded' && id === 19) status = 'offline'
  if (MODE === 'outage') status = 'offline'
  return {
    shard_id: id,
    online: status !== 'offline',
    status,
    latency: status === 'offline' ? null : 16 + ((id * 7) % 16),
    guilds: status === 'offline' ? 0 : 500 + ((id * 37) % 90),
    members:
      status === 'offline' ? 0 : 1_100_000 + ((id * 131_071) % 2_300_000),
  }
})

const totalGuilds = shards.reduce((sum, shard) => sum + shard.guilds, 0)
const totalMembers = shards.reduce((sum, shard) => sum + shard.members, 0)
const nowSeconds = () => Math.floor(Date.now() / 1000)

const statusPayload = () => {
  const updatedAt = nowSeconds()
  if (MODE === 'initializing') {
    return {
      status: 'initializing',
      total_shards: 0,
      online_shards: 0,
      guilds: null,
      members: null,
      average_latency: null,
      fastest_latency: null,
      slowest_latency: null,
      last_restart: null,
      updated_at: null,
      alive: false,
      stale: false,
    }
  }
  const online = shards.filter((shard) => shard.status !== 'offline').length
  const degraded = shards.some((shard) => shard.status !== 'operational')
  const state =
    MODE === 'initializing'
      ? 'initializing'
      : online === 0
        ? 'outage'
        : degraded
          ? 'degraded'
          : 'operational'
  const latencies = shards.map((shard) => shard.latency).filter(Boolean)
  return {
    status: state,
    total_shards: shards.length,
    online_shards: online,
    guilds: totalGuilds,
    members: totalMembers,
    average_latency: latencies.length
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : null,
    fastest_latency: latencies.length ? Math.min(...latencies) : null,
    slowest_latency: latencies.length ? Math.max(...latencies) : null,
    last_restart: updatedAt - RESTART_AGO,
    updated_at: updatedAt,
    alive: MODE !== 'initializing',
    stale: false,
  }
}

const send = (res, code, body) => {
  res.writeHead(code, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(body))
}

// Same guilds payload the bot pushes to GET /guilds.
const guildsPayload = [
  { name: 'LUCKI', members: 3182, icon: '', verified: true },
  { name: "IShowSpeed's Discord", members: 798458, icon: '', verified: true },
  { name: 'League of Legends', members: 394523, icon: '', verified: true },
  { name: 'Kai Mafia', members: 283005, icon: '', verified: true },
  { name: "Adin's Faction", members: 251843, icon: '', verified: true },
  { name: 'The Commons', members: 18420, icon: '', verified: true },
]

// Any 17–20 digit ID resolves; this one intentionally reports "not in server".
const UNKNOWN_GUILD = '111111111111111111'

createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  const path = url.pathname.replace(/\/+$/, '')

  if (path === '/api/status') return send(res, 200, statusPayload())

  if (path === '/guilds') return send(res, 200, { guilds: guildsPayload })

  if (path === '/api/status/shards') {
    if (MODE === 'initializing') {
      return send(res, 200, {
        shard_count: 0,
        online_shards: 0,
        updated_at: null,
        alive: false,
        shards: [],
      })
    }
    return send(res, 200, {
      shard_count: shards.length,
      online_shards: shards.filter((s) => s.status !== 'offline').length,
      updated_at: nowSeconds(),
      alive: MODE !== 'initializing',
      shards,
    })
  }

  const lookup = path.match(/^\/api\/status\/shard\/(\d+)$/)
  if (lookup) {
    const guildId = lookup[1]
    if (!/^\d{17,20}$/.test(guildId)) {
      return send(res, 400, {
        error: 'invalid_guild_id',
        message: 'Enter a valid Discord server ID.',
      })
    }
    if (guildId === UNKNOWN_GUILD) {
      return send(res, 404, {
        error: 'not_found',
        message: 'Expel is not in that server.',
      })
    }
    if (MODE === 'initializing') {
      return send(res, 503, {
        error: 'initializing',
        message: 'Expel is starting up.',
      })
    }
    const shardId = Number((BigInt(guildId) >> 22n) % BigInt(SHARD_COUNT))
    const shard = shards[shardId]
    return send(res, 200, {
      guild_id: guildId,
      shard_id: shardId,
      shard_count: shards.length,
      status: shard.status,
      online: shard.online,
      latency: shard.latency,
      guilds: shard.guilds,
      members: shard.members,
      updated_at: nowSeconds(),
    })
  }

  send(res, 404, { error: 'not_found' })
}).listen(PORT, HOST, () => {
  console.log(`status fixture (${MODE}) on http://${HOST}:${PORT}`)
})
