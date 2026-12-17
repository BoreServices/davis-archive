# Expel Status API

The `/status` dashboard reads the public snapshot the bot pushes to
`expel-api`. It never invents metrics: unknown values are `null` and render as
`N/A`.

## Configuration

```bash
VITE_EXPEL_API_URL=/expel-api
EXPEL_API_PROXY_TARGET=http://127.0.0.1:8000
```

The client requests `{VITE_EXPEL_API_URL}/api/status` and
`{VITE_EXPEL_API_URL}/api/status/shards`, refreshing every 20 seconds.

## Endpoints

### `GET /api/status`

```json
{
  "status": "operational",
  "total_shards": 32,
  "online_shards": 32,
  "guilds": 17196,
  "members": 58300000,
  "average_latency": 19,
  "fastest_latency": 16,
  "slowest_latency": 31,
  "last_restart": 1766000000,
  "updated_at": 1766000000,
  "alive": true,
  "stale": false
}
```

`status` is one of `operational`, `degraded`, `outage` or `initializing`.
A snapshot older than 90 seconds is treated as stale.

### `GET /api/status/shards`

```json
{
  "shard_count": 32,
  "online_shards": 32,
  "updated_at": 1766000000,
  "alive": true,
  "shards": [
    {
      "shard_id": 0,
      "online": true,
      "status": "operational",
      "latency": 16,
      "guilds": 506,
      "members": 1700000
    }
  ]
}
```

Per-shard `status` is `operational`, `degraded`, `offline` or `unknown`.

### `GET /api/status/shard/:guild_id`

Returns the shard Discord assigns to a guild, using the bot's configured shard
count:

```json
{
  "guild_id": "1106421108617830481",
  "shard_id": 28,
  "shard_count": 32,
  "status": "operational",
  "online": true,
  "latency": 20,
  "guilds": 546,
  "members": 2469988,
  "updated_at": 1766000000
}
```

Errors: `400 invalid_guild_id`, `404 not_found` and `503 initializing`.
No guild names, member identities or tokens are exposed.

## Backend

The endpoints are implemented in `backend/expel-api/src/status.rs` and wired in
`backend/expel-api/src/main.rs`. They read the `/internal/status` snapshot
(`guilds`, `users`, `uptime`, `shards`) and compute aggregates from real shard
rows. Copy that module into the bot host's `expel-api` project if it is not
already deployed there.

## Development fixture

```bash
node dev/fixture-status-api.mjs      # http://127.0.0.1:8788
VITE_EXPEL_API_URL=http://127.0.0.1:8788 npm run dev
```

`FIXTURE_MODE=degraded|outage|initializing` exercises the alternate states.
The fixture also serves `GET /guilds`, used by the home community marquee.
