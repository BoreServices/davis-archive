# Expel Commands API

The `/commands` dashboard is driven entirely by the bot's API (`expel-api`, a
small Axum service the bot pushes metadata to). There is no mock fallback: a
missing configuration or unreachable API shows an explicit error state.

## Configuration

```bash
VITE_EXPEL_API_URL=/expel-api           # same-origin proxy (recommended)
EXPEL_API_PROXY_TARGET=http://127.0.0.1:8000
```

or a direct origin:

```bash
VITE_EXPEL_API_URL=http://127.0.0.1:8000
```

The client requests `GET {VITE_EXPEL_API_URL}/commands`. Restart `npm run dev`
after changing values.

The dev and preview servers proxy `/expel-api/*` to `EXPEL_API_PROXY_TARGET`
(default `http://127.0.0.1:8000`). That avoids CORS because `expel-api` does not
send CORS headers. In production, either put the API behind the same origin
(reverse proxy at `/expel-api`) or enable CORS on the API as shown below.

## Endpoint used

`GET /commands` — expel-api regroups the bot's command definitions by category:

```json
{
  "commands": [
    {
      "category": "Server Setup",
      "commands": [
        {
          "name": "backup",
          "qualified_name": "backup",
          "category": "Server Setup",
          "description": "Save and restore a complete server backup.",
          "signature": "backup create",
          "aliases": [],
          "permissions": ["manage_guild"],
          "example": "backup create"
        }
      ]
    }
  ]
}
```

The dashboard maps:

| API field         | UI                                    |
| ----------------- | ------------------------------------- |
| `category`        | sidebar category (order preserved)    |
| `name` / `qualified_name` | command name                  |
| `description`     | card details                          |
| `signature`       | usage (prefixed with `/` for slash)   |
| `example`         | example block (hidden when redundant) |
| `aliases`         | alias chips / search                  |
| `permissions`     | requirement chips and permission filter |
| `subcommands`     | nested rows, when supplied            |

Permission strings are normalised (`Manage Server` → `manage_guild`,
`Timeout Members` → `moderate_members`) so filters match regardless of the
bot's spelling. If the payload has no type information, commands are treated as
slash commands and the Prefix view reports that no prefix categories are
published.

Flat arrays, `{ "commands": [...] }` with optional `categories`, and the legacy
`{ extension: { command: {...} } }` map are also accepted.

## Running expel-api

The service is a standalone Rust binary (its own project, not this repo):

```bash
PORT=8000 cargo run
```

It loads `../.env` for `DISCORD_TOKEN` and `BOT_API_KEY`, persists state to
`state.json`, and binds `127.0.0.1:8000`. The bot pushes:

- `POST /api/commands/commands` — `{ "commands": [...] }`
- `POST /api/guilds/guilds`, `POST /api/info/info`, `POST /internal/status`
- `POST /internal/tickets`

Only `GET /commands` (public command metadata) is used by this site.

## CORS (only for a direct cross-origin setup)

`expel-api` currently sends no CORS headers and binds to loopback. If the site is
served from a different origin and a reverse proxy is not an option, add:

```toml
# Cargo.toml
tower-http = { version = "0.5", features = ["cors"] }
```

```rust
use tower_http::cors::{Any, CorsLayer};

let web_origin = std::env::var("EXPEL_WEB_ORIGIN")
    .unwrap_or_else(|_| "http://localhost:5173".into());

let cors = CorsLayer::new()
    .allow_origin(web_origin.parse::<axum::http::HeaderValue>().unwrap())
    .allow_methods([axum::http::Method::GET])
    .allow_headers([axum::http::header::ACCEPT]);

let app = Router::new()
    // ...routes...
    .layer(cors)
    .with_state(state);
```

Keep the origin list explicit; do not use `Any` in production. Add
`EXPEL_API_HOST` / `EXPEL_API_PORT` (or existing `PORT`) to the bind call if the
site reaches the API over a network rather than loopback.

## Development fixture

`dev/fixture-commands-api.mjs` serves the same grouped payload so the UI can be
tested without the bot:

```bash
node dev/fixture-commands-api.mjs      # http://127.0.0.1:8787
VITE_EXPEL_API_URL=http://127.0.0.1:8787 npm run dev
```

It is a development tool only and is never used as an automatic fallback.
