# Expel — website

Premium landing page and live command dashboard for **Expel**, an all-in-one
Discord bot. Built with React + Vite.

## Routes

| Route       | Page                                                          |
| ----------- | ------------------------------------------------------------- |
| `/`         | Landing page: hero, communities, security, integrations, CTA   |
| `/commands` | Live command dashboard driven by the bot's HTTP API            |
| `/status`   | Live shard health, metrics and server ID shard lookup          |
| `/embed`    | Classic embed and Components V2 builder with live Discord preview |
| `/terms`    | Terms of Service                                              |
| `/privacy`  | Privacy Policy                                                |

`/commands` is a client-side route. A production host must serve `index.html`
for unknown paths (SPA fallback), otherwise a direct visit returns 404.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production bundle in dist/
npm run preview
```

## Command API

The dashboard reads live metadata from the bot's `expel-api`. Copy
`.env.example` to `.env.local` and point it at the service:

```bash
VITE_EXPEL_API_URL=/expel-api
EXPEL_API_PROXY_TARGET=http://127.0.0.1:8000
```

The client calls `GET {VITE_EXPEL_API_URL}/commands`. The dev server proxies
`/expel-api` to the Rust API, which avoids CORS; a direct origin also works if
the API allows this site's origin. If the variable is missing the page shows a
configuration error; if the request fails it shows an unavailable state with
retry. There is no mock-data fallback.

The response contract, accepted alternate shapes, CORS guidance and the backend
requirements are documented in [docs/commands-api.md](docs/commands-api.md).

The status dashboard uses the same API origin; its public endpoints and the
`expel-api` implementation are documented in
[docs/status-api.md](docs/status-api.md). The embed script syntax and parser
limits are documented in [docs/embed-api.md](docs/embed-api.md).

### Development fixture

The Rust bot source is not part of this repository, so a contract-compatible
fixture is included for UI work:

```bash
node dev/fixture-commands-api.mjs      # http://127.0.0.1:8787
VITE_EXPEL_API_URL=http://127.0.0.1:8787 npm run dev
```

It mirrors expel-api's grouped `/commands` payload. `dev/fixture-status-api.mjs`
serves `/api/status`, `/api/status/shards`, `/api/status/shard/:id` and `/guilds`
for the status page and the home community marquee.

It is a development tool only. Production must point at the bot.

## Structure

```
public/                 Expel icon + favicon sizes
src/
  components/           Navbar, Hero, FeatureShowcase, CommunityStats,
                        SecuritySection, Integrations, BottomCTA, Footer
  components/commands/  CommandsPage building blocks
  components/status/    Status dashboard cards, lookup and grids
  components/embed/     Editor panels, previews and script UI
  pages/                HomePage, CommandsPage, StatusPage, EmbedPage, LegalPage
  data/                 Page content, integrations, communities and legal copy
  hooks/                API fetching (commands, status, communities, embed state)
  services/             API clients, embed config and script generator
  styles/               global.css, components.css, commands.css, status.css,
                        embed-builder.css, legal.css
docs/                   API contracts and parser notes
backend/expel-api/      Status endpoints added to the bot API service
dev/                    Development-only API fixtures
```

## Notes

- Commands, search, type toggle and permission filters are all driven by API
  data; permission labels fall back to Discord's standard names only when the
  API omits its permission metadata.
- expel-api does not publish command types; without them the Prefix view reports
  that no prefix categories are available.
- The landing page community counts are labelled placeholder data.
- `prefers-reduced-motion` disables the pinned hero animation, the marquee
  animation and transition-heavy motion.
