/**
 * Expel command API client.
 *
 * The API base URL comes from `VITE_EXPEL_API_URL` (see .env.example). There is
 * deliberately no mock fallback: if the variable is missing the UI shows a
 * configuration error instead of invented commands.
 *
 * Contract (documented in docs/commands-api.md). expel-api returns commands
 * grouped by category:
 *   GET {base}/commands
 *   {
 *     "commands": [
 *       {
 *         "category": "Server Setup",
 *         "commands": [
 *           {
 *             "name": "backup",
 *             "qualified_name": "backup",
 *             "description": "Back up the server",
 *             "signature": "backup",
 *             "aliases": [],
 *             "permissions": ["manage_guild"],
 *             "example": "backup create"
 *           }
 *         ]
 *       }
 *     ]
 *   }
 *
 * A flat list, a `{ commands: [...] }` payload with optional categories and the
 * legacy `{ extension: { command: {...} } }` map are also accepted.
 */

export const API_URL_ENV = 'VITE_EXPEL_API_URL'
export const CONFIG_ERROR_MESSAGE =
  'Command API is not configured. Please set VITE_EXPEL_API_URL.'
export const UNAVAILABLE_MESSAGE =
  "Unable to connect to Expel's command API."

export class ConfigError extends Error {
  constructor(message = CONFIG_ERROR_MESSAGE) {
    super(message)
    this.name = 'ConfigError'
  }
}

export class ApiError extends Error {
  constructor(message, { status, cause } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.cause = cause
  }
}

/** Discord's standard permissions, used only when the API publishes none. */
export const DISCORD_PERMISSIONS = [
  ['administrator', 'Administrator'],
  ['attach_files', 'Attach Files'],
  ['ban_members', 'Ban Members'],
  ['kick_members', 'Kick Members'],
  ['manage_channels', 'Manage Channels'],
  ['manage_emojis_and_stickers', 'Manage Expressions'],
  ['manage_messages', 'Manage Messages'],
  ['manage_nicknames', 'Manage Nicknames'],
  ['manage_roles', 'Manage Roles'],
  ['manage_guild', 'Manage Server'],
  ['manage_threads', 'Manage Threads'],
  ['manage_webhooks', 'Manage Webhooks'],
  ['moderate_members', 'Moderate Members'],
  ['move_members', 'Move Members'],
]

const PERMISSION_LABELS = Object.fromEntries(DISCORD_PERMISSIONS)

export function permissionLabel(id) {
  if (PERMISSION_LABELS[id]) return PERMISSION_LABELS[id]
  return String(id)
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/** Permission spellings the bot may use, mapped to canonical Discord keys. */
const PERMISSION_ALIASES = {
  manage_server: 'manage_guild',
  manage_emojis: 'manage_emojis_and_stickers',
  manage_emoji_and_stickers: 'manage_emojis_and_stickers',
  timeout_members: 'moderate_members',
  manage_expressions: 'manage_emojis_and_stickers',
  create_invite: 'create_instant_invite',
  use_slash_commands: 'use_application_commands',
  use_activities: 'use_embedded_activities',
}

/** "Manage Server" / "manage-server" -> "manage_guild". */
export function canonicalPermission(value) {
  const key = String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[\s-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
  return PERMISSION_ALIASES[key] ?? key
}

export function getApiBaseUrl() {
  const raw = import.meta.env?.[API_URL_ENV]
  const base = typeof raw === 'string' ? raw.trim() : ''
  if (!base) throw new ConfigError()
  return base.replace(/\/+$/, '')
}

function commandsEndpoint(base) {
  return `${base}/commands`
}

const TYPES = new Set(['slash', 'prefix'])

function normalizeType(value) {
  const type = String(value ?? '').toLowerCase()
  return TYPES.has(type) ? type : 'slash'
}

function asArray(value) {
  if (Array.isArray(value)) return value
  if (value === null || value === undefined) return []
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
  }
  return [value]
}

function normalizeOption(raw, index) {
  if (typeof raw === 'string') {
    return { id: `option-${index}`, name: raw, description: '', required: false }
  }
  return {
    id: raw.id ?? `option-${raw.name ?? index}`,
    name: raw.name ?? raw.option ?? `option ${index + 1}`,
    description: raw.description ?? '',
    required: Boolean(raw.required),
    type: raw.type ?? null,
    choices: asArray(raw.choices)
      .map((choice) =>
        typeof choice === 'string' ? choice : choice?.name ?? choice?.value,
      )
      .filter(Boolean),
  }
}

function normalizeSubcommand(raw, fallbackIndex, parentId = 'sub') {
  const name = raw.name ?? raw.command ?? raw.subcommand ?? `subcommand ${fallbackIndex + 1}`
  return {
    id: `${parentId}-${name}-${fallbackIndex}`,
    name,
    description: raw.description ?? '',
    usage: raw.usage ?? null,
    options: asArray(raw.options ?? raw.parameters ?? raw.arguments).map(
      normalizeOption,
    ),
    subcommands: asArray(raw.subcommands ?? raw.children).map((child, index) =>
      normalizeSubcommand(child, index, `${parentId}-${name}`),
    ),
  }
}

function normalizeCommand(raw, index, fallbackCategory) {
  const name =
    raw.name ??
    raw.qualified_name ??
    raw.command ??
    raw.id ??
    `command-${index + 1}`
  const category = raw.category ?? raw.category_id ?? raw.extension ?? fallbackCategory
  return {
    id: raw.id ?? `${category ?? 'commands'}-${name}-${index}`,
    name: String(name),
    type: normalizeType(raw.type ?? raw.command_type ?? raw.kind),
    categoryId:
      category === null || category === undefined ? null : categoryIdFor(category),
    categoryLabel: raw.category_name ?? fallbackCategory ?? null,
    description: raw.description ?? raw.summary ?? raw.help ?? '',
    usage: raw.usage ?? raw.syntax ?? raw.signature ?? null,
    example: raw.example ?? raw.example_usage ?? null,
    aliases: asArray(raw.aliases).map(String),
    permissions: asArray(
      raw.permissions ?? raw.required_permissions ?? raw.requiredPermissions,
    ).map((permission) =>
      canonicalPermission(
        typeof permission === 'string' ? permission : permission?.id ?? permission?.name,
      ),
    ).filter(Boolean),
    botPermissions: asArray(
      raw.bot_permissions ?? raw.botPermissions ?? raw.bot_required_permissions,
    ).map((permission) =>
      canonicalPermission(
        typeof permission === 'string' ? permission : permission?.id ?? permission?.name,
      ),
    ).filter(Boolean),
    roles: asArray(raw.roles ?? raw.required_roles).map((role) =>
      canonicalPermission(
        typeof role === 'string' ? role : role?.id ?? role?.name,
      ),
    ).filter(Boolean),
    options: asArray(raw.options ?? raw.parameters ?? raw.arguments).map(
      normalizeOption,
    ),
    subcommands: asArray(raw.subcommands ?? raw.children ?? raw.sub_commands).map(
      (child, childIndex) => normalizeSubcommand(child, childIndex, name),
    ),
  }
}

function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function categoryIdFor(value) {
  return slugify(value) || 'uncategorised'
}

function isCategoryGroup(item) {
  return (
    item &&
    typeof item === 'object' &&
    Array.isArray(item.commands) &&
    item.name === undefined &&
    item.qualified_name === undefined
  )
}

/** Pull a command array out of any of the supported response shapes. */
function extractRawCommands(payload) {
  if (Array.isArray(payload)) return { commands: payload, categories: [] }

  if (!payload || typeof payload !== 'object') return null

  // expel-api: { commands: [ { category: "Server Setup", commands: [...] } ] }
  if (Array.isArray(payload.commands) && payload.commands.some(isCategoryGroup)) {
    const categories = []
    const commands = []
    for (const group of payload.commands) {
      if (isCategoryGroup(group)) {
        const label = group.category ?? group.name ?? 'Uncategorised'
        categories.push({ id: categoryIdFor(label), name: label })
        for (const command of group.commands) {
          if (!command || typeof command !== 'object') continue
          commands.push({ ...command, category: command.category ?? label })
        }
      } else if (group && typeof group === 'object') {
        commands.push(group)
      }
    }
    return { commands, categories }
  }

  if (Array.isArray(payload.commands)) {
    return { commands: payload.commands, categories: payload.categories }
  }
  if (Array.isArray(payload.data)) {
    return { commands: payload.data, categories: payload.categories }
  }
  if (payload.data && Array.isArray(payload.data.commands)) {
    return { commands: payload.data.commands, categories: payload.data.categories }
  }

  // Legacy sync shape: { extension: { command: { aliases, permissions } } }
  const entries = Object.entries(payload).filter(
    ([, value]) => value && typeof value === 'object' && !Array.isArray(value),
  )
  const looksLikeExtensions = entries.some(([, value]) =>
    Object.values(value).some(
      (command) =>
        command === null ||
        typeof command !== 'object' ||
        'aliases' in command ||
        'permissions' in command ||
        'description' in command,
    ),
  )

  if (looksLikeExtensions) {
    const commands = []
    for (const [extension, group] of entries) {
      if (extension === 'categories' || extension === 'permissions') continue
      for (const [name, data] of Object.entries(group)) {
        if (!data || typeof data !== 'object') continue
        commands.push({ ...data, name, category: data.category ?? extension })
      }
    }
    return { commands, categories: [] }
  }

  return null
}

function normalizeCategory(raw, index, typeCounts) {
  const label = String(
    raw.name ?? raw.category ?? raw.label ?? raw.id ?? `category-${index}`,
  )
  const id = categoryIdFor(raw.id ?? label)
  return {
    id,
    name: label,
    description: raw.description ?? '',
    group: raw.group ?? raw.section ?? null,
    icon: raw.icon ?? null,
    counts: {
      slash: raw.counts?.slash ?? typeCounts?.slash ?? 0,
      prefix: raw.counts?.prefix ?? typeCounts?.prefix ?? 0,
    },
  }
}

function normalizePermissionEntry(raw, index) {
  if (typeof raw === 'string') {
    const id = canonicalPermission(raw)
    return { id, name: permissionLabel(id) }
  }
  const id = canonicalPermission(
    raw.id ?? raw.key ?? raw.name ?? `permission-${index}`,
  )
  return { id, name: raw.name ?? raw.label ?? permissionLabel(id) }
}

/**
 * Turn any accepted payload into the single shape the UI consumes.
 */
export function normalizeCommandIndex(payload) {
  const extracted = extractRawCommands(payload)
  if (!extracted) {
    throw new ApiError('The command API returned an unrecognised response.')
  }

  const commands = extracted.commands
    .map((raw, index) => normalizeCommand(raw ?? {}, index, null))
    .filter((command) => command.name)

  const typeCounts = commands.reduce(
    (acc, command) => {
      acc[command.type] += 1
      return acc
    },
    { slash: 0, prefix: 0 },
  )

  const seen = new Map()
  for (const command of commands) {
    if (!command.categoryId) {
      command.categoryId = 'uncategorised'
      command.categoryLabel = command.categoryLabel ?? 'Uncategorised'
    }
    const key = command.categoryId
    if (!seen.has(key)) {
      seen.set(key, { slash: 0, prefix: 0 })
    }
    seen.get(key)[command.type] += 1
  }

  const declaredCategories = asArray(extracted.categories)
  const categoriesById = new Map()

  declaredCategories.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object') return
    const category = normalizeCategory(
      raw,
      index,
      seen.get(categoryIdFor(raw.id ?? raw.name ?? raw.category)),
    )
    categoriesById.set(category.id, category)
  })

  for (const [id, counts] of seen) {
    if (!categoriesById.has(id)) {
      const sample = commands.find((command) => command.categoryId === id)
      categoriesById.set(id, {
        id,
        name: sample?.categoryLabel ?? id,
        description: '',
        group: null,
        icon: null,
        counts,
      })
    } else {
      const category = categoriesById.get(id)
      if (category.counts.slash === 0 && category.counts.prefix === 0) {
        category.counts = counts
      }
    }
  }

  const categories = [...categoriesById.values()].filter(
    (category) => category.counts.slash + category.counts.prefix > 0,
  )

  for (const category of categories) {
    category.commands = commands.filter(
      (command) => command.categoryId === category.id,
    )
  }

  const declaredPermissions = asArray(payload?.permissions)
  const permissions = declaredPermissions.length
    ? declaredPermissions.map(normalizePermissionEntry)
    : DISCORD_PERMISSIONS.map(([id, name]) => ({ id, name }))

  const declaredRoles = asArray(payload?.roles ?? payload?.data?.roles)
  const commandRoles = [...new Set(commands.flatMap((command) => command.roles))]
  const roles = declaredRoles.length
    ? declaredRoles.map(normalizePermissionEntry)
    : commandRoles.map((id) => ({ id, name: permissionLabel(id) }))

  const declaredCounts = payload?.counts ?? payload?.data?.counts ?? {}

  return {
    commands,
    categories,
    permissions,
    roles,
    counts: {
      slash: Number(declaredCounts.slash ?? typeCounts.slash) || typeCounts.slash,
      prefix: Number(declaredCounts.prefix ?? typeCounts.prefix) || typeCounts.prefix,
      total: commands.length,
    },
    generatedAt: payload?.generated_at ?? payload?.generatedAt ?? null,
  }
}

export async function fetchCommandIndex({ signal } = {}) {
  const base = getApiBaseUrl()
  const endpoint = commandsEndpoint(base)

  const timeout = new AbortController()
  const timer = setTimeout(() => timeout.abort(), 12000)
  const onAbort = () => timeout.abort()
  signal?.addEventListener('abort', onAbort)

  let response
  try {
    response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      signal: timeout.signal,
      credentials: 'omit',
    })
  } catch (error) {
    if (error.name === 'AbortError' && signal?.aborted) throw error
    throw new ApiError(UNAVAILABLE_MESSAGE, { cause: error })
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }

  if (!response.ok) {
    throw new ApiError(UNAVAILABLE_MESSAGE, { status: response.status })
  }

  let payload
  try {
    payload = await response.json()
  } catch (error) {
    throw new ApiError('The command API returned invalid JSON.', { cause: error })
  }

  return normalizeCommandIndex(payload)
}
