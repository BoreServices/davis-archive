/**
 * Development fixture for the Expel command API.
 *
 * Mirrors the payload of expel-api (GET /commands), which returns commands
 * grouped by category. The website never falls back to it automatically — point
 * VITE_EXPEL_API_URL at it yourself:
 *
 *   node dev/fixture-commands-api.mjs
 *   VITE_EXPEL_API_URL=http://127.0.0.1:8787 npm run dev
 */
import { createServer } from 'node:http'

const PORT = Number(process.env.FIXTURE_PORT ?? 8787)
const HOST = process.env.FIXTURE_HOST ?? '127.0.0.1'

const c = (
  name,
  category,
  description,
  { signature = name, aliases = [], permissions = [], example = '', subcommands = [], options = [] } = {},
) => ({
  name,
  qualified_name: name,
  category,
  description,
  signature,
  aliases,
  permissions,
  example,
  subcommands,
  options,
})

const groups = {
  'Server Setup': [
    c('backup', 'Server Setup', 'Save and restore a complete server backup.', {
      signature: 'backup create',
      permissions: ['manage_guild'],
      example: 'backup create',
      subcommands: [
        { name: 'create', description: 'Snapshot channels, roles and settings.' },
        { name: 'load', description: 'Restore a stored backup to this server.' },
        { name: 'list', description: 'Show every backup saved for this server.' },
      ],
    }),
    c('logs', 'Server Setup', 'Send moderation and server events to a log channel.', {
      permissions: ['Manage Server', 'View Audit Log'],
      example: 'logs #mod-logs',
    }),
    c('reaction', 'Server Setup', 'Set up reaction roles for a message.', {
      signature: 'reaction add <message> <emoji> <role>',
      permissions: ['manage_roles'],
    }),
    c('access', 'Server Setup', 'Grant or revoke a member’s channel access.', {
      permissions: ['manage_channels'],
    }),
    c('settings', 'Server Setup', 'Review the current configuration for this server.', {
      permissions: ['manage_guild'],
    }),
    c('autoresponder', 'Server Setup', 'Reply automatically to trigger phrases.', {
      aliases: ['ar'],
      permissions: ['manage_messages'],
      example: 'autoresponder add "hello" "hi there"',
    }),
    c('config', 'Server Setup', 'Configure any module from one place.', {
      permissions: ['Manage Server'],
      signature: 'config view',
    }),
  ],
  Roles: [
    c('role', 'Roles', 'Add or remove a role from a member.', {
      signature: 'role <member> <role>',
      permissions: ['manage_roles'],
    }),
    c('massrole', 'Roles', 'Give one role to every member or bot.', {
      permissions: ['Manage Roles', 'Administrator'],
    }),
    c('reactionrole', 'Roles', 'Manage the self-assignable role panel.', {
      aliases: ['rr'],
      permissions: ['manage_roles'],
    }),
  ],
  Moderation: [
    c('ban', 'Moderation', 'Ban a member and record a case.', {
      signature: 'ban <member> [reason]',
      aliases: ['b'],
      permissions: ['Ban Members'],
      example: 'ban @kae raiding',
    }),
    c('kick', 'Moderation', 'Kick a member from the server.', {
      aliases: ['k'],
      permissions: ['Kick Members'],
    }),
    c('timeout', 'Moderation', 'Temporarily mute a member.', {
      signature: 'timeout <member> <duration>',
      permissions: ['Moderate Members'],
    }),
    c('purge', 'Moderation', 'Bulk delete messages matching a filter.', {
      aliases: ['prune', 'rm'],
      permissions: ['Manage Messages'],
    }),
    c('warn', 'Moderation', 'Issue a warning that appears in the member’s history.', {
      aliases: ['w'],
      permissions: ['Kick Members'],
    }),
  ],
  Security: [
    c('antinuke', 'Security', 'Configure destructive-action protection.', {
      permissions: ['Administrator'],
      subcommands: [
        { name: 'enable', description: 'Turn anti-nuke protection on.' },
        { name: 'whitelist', description: 'Trust a member with nuke-level actions.' },
      ],
    }),
    c('raidmode', 'Security', 'Lock the server down during a raid.', {
      permissions: ['Administrator'],
    }),
    c('quarantine', 'Security', 'Isolate a member from every channel.', {
      aliases: ['quar'],
      permissions: ['Administrator'],
    }),
    c('fakepermissions', 'Security', 'Strip dangerous permissions from roles.', {
      permissions: ['Administrator'],
    }),
  ],
  Music: [
    c('play', 'Music', 'Play a track or playlist in your voice channel.', {
      signature: 'play <query>',
      aliases: ['p'],
      example: 'play lo-fi beats',
    }),
    c('queue', 'Music', 'Show what is playing next.', { aliases: ['q'] }),
    c('skip', 'Music', 'Skip the current track.'),
    c('nowplaying', 'Music', 'Show the track that is currently playing.', {
      aliases: ['np'],
    }),
  ],
  'Last.fm': [
    c('lastfm', 'Last.fm', 'Link your Last.fm account to your profile.', {
      aliases: ['fm'],
      subcommands: [
        { name: 'set', description: 'Save your Last.fm username.' },
        { name: 'now', description: 'Show what you are scrobbling.' },
      ],
    }),
    c('whoknows', 'Last.fm', 'See who else listens to an artist.', { aliases: ['wk'] }),
  ],
  Integrations: [
    c('social', 'Integrations', 'Subscribe a channel to a social account.', {
      signature: 'social <platform> <account>',
      aliases: ['feeds'],
      permissions: ['manage_webhooks'],
    }),
    c('google', 'Integrations', 'Search the web and show the top results.', {
      aliases: ['g'],
    }),
    c('github', 'Integrations', 'Look up a repository or user on GitHub.'),
  ],
  Tickets: [
    c('ticket', 'Tickets', 'Open a private ticket with the staff team.', {
      subcommands: [
        { name: 'open', description: 'Create a new ticket channel.' },
        { name: 'close', description: 'Close the current ticket.' },
      ],
    }),
    c('ticketpanel', 'Tickets', 'Post the button panel members use to open tickets.', {
      permissions: ['manage_channels'],
    }),
  ],
  Utility: [
    c('userinfo', 'Utility', 'Show account details for a member.', { aliases: ['ui'] }),
    c('serverinfo', 'Utility', 'Show details about this server.', { aliases: ['si'] }),
    c('avatar', 'Utility', 'Show a member’s avatar in full size.', { aliases: ['av'] }),
    c('remind', 'Utility', 'Set a reminder for later.', {
      signature: 'remind <when> <text>',
      aliases: ['remindme'],
    }),
    c('ping', 'Utility', 'Check gateway and API latency.'),
  ],
}

const payload = {
  commands: Object.entries(groups).map(([category, commands]) => ({
    category,
    commands,
  })),
}

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Accept, Content-Type',
}

createServer((request, response) => {
  if (request.method === 'OPTIONS') {
    response.writeHead(204, cors)
    response.end()
    return
  }

  if (request.url?.startsWith('/commands')) {
    response.writeHead(200, { ...cors, 'Content-Type': 'application/json' })
    response.end(JSON.stringify(payload))
    return
  }

  response.writeHead(404, { ...cors, 'Content-Type': 'application/json' })
  response.end(JSON.stringify({ error: 'not found' }))
}).listen(PORT, HOST, () => {
  console.log(`fixture commands API listening on http://${HOST}:${PORT}/commands`)
  console.log(`Point the site at it: VITE_EXPEL_API_URL=http://${HOST}:${PORT} npm run dev`)
})
