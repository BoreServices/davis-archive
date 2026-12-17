/**
 * Embed Builder configuration model.
 *
 * The script syntax is derived from the actual Expel parser in
 * `src/cogs/config.rs` + `src/cogs/automation.rs` (classic `{embed}` tags and
 * Components V2 `{container}` tags). See docs/embed-api.md for the contract.
 */

export const LIMITS = {
  content: 2000,
  title: 256,
  description: 4096,
  author: 256,
  footer: 2048,
  fieldName: 256,
  fieldValue: 1024,
  fields: 25,
  buttonLabel: 80,
  buttons: 25,
  v2Text: 4000,
  v2Components: 40,
  classicTotal: 6000,
}

export const DEFAULT_COLOR = '#5865f2'
export const COLOR_PRESETS = [
  '#4f545c',
  '#5865f2',
  '#3ba55d',
  '#faa61a',
  '#eb459e',
  '#ed4245',
  '#1abc9c',
  '#3498db',
  '#9b59b6',
  '#e67e22',
  '#f1c40f',
  '#e91e63',
  '#2ecc71',
  '#607d8b',
  '#95a5a6',
  '#ffffff',
]

let seq = 0
export function uid(prefix = 'id') {
  seq += 1
  return `${prefix}-${Date.now().toString(36)}-${seq.toString(36)}`
}

export const newField = () => ({ id: uid('field'), name: '', value: '', inline: false })
export const newButton = () => ({
  id: uid('button'),
  label: '',
  url: '',
  emoji: '',
  disabled: false,
})

export function newComponent(type) {
  const base = { id: uid(type) }
  switch (type) {
    case 'text':
      return { ...base, type, content: '' }
    case 'section':
      return { ...base, type, texts: [''], thumbnail: '' }
    case 'thumbnail':
      return { ...base, type, url: '' }
    case 'gallery':
      return { ...base, type, urls: [''], descriptions: [''] }
    case 'separator':
      return { ...base, type, large: false, divider: true }
    case 'actionRow':
      return { ...base, type, buttons: [newButton()] }
    case 'timestamp':
      return { ...base, type }
    default:
      return base
  }
}

export const COMPONENT_MENU = [
  { type: 'text', label: 'Text Display' },
  { type: 'section', label: 'Section' },
  { type: 'thumbnail', label: 'Thumbnail' },
  { type: 'gallery', label: 'Media Gallery' },
  { type: 'separator', label: 'Separator' },
  { type: 'actionRow', label: 'Action Row' },
]

export const COMPONENT_LABEL = {
  text: 'Text Display',
  section: 'Section',
  thumbnail: 'Thumbnail',
  gallery: 'Media Gallery',
  separator: 'Separator',
  actionRow: 'Action Row',
  timestamp: 'Timestamp',
}

export function createClassic() {
  return {
    title: '',
    titleUrl: '',
    description: '',
    color: DEFAULT_COLOR,
    thumbnail: '',
    image: '',
    authorName: '',
    authorUrl: '',
    authorIcon: '',
    fields: [],
    footerText: '',
    footerIcon: '',
    timestamp: false,
    buttons: [],
  }
}

export function createV2() {
  return {
    accentColor: DEFAULT_COLOR,
    spoiler: false,
    components: [],
  }
}

export function createInitialConfig() {
  return {
    version: 1,
    mode: 'classic',
    content: '',
    classic: createClassic(),
    v2: createV2(),
    v2FromClassic: false,
  }
}

export const URL_RE = /^https?:\/\/[^\s]+$/i

export function isValidUrl(value) {
  const text = String(value ?? '').trim()
  if (!text || !URL_RE.test(text)) return false
  try {
    const parsed = new URL(text)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function isValidHex(value) {
  return /^#?[0-9a-f]{6}$/i.test(String(value ?? '').trim())
}

export function normalizeHex(value, fallback = DEFAULT_COLOR) {
  const text = String(value ?? '').trim()
  if (!isValidHex(text)) return fallback
  const raw = text.startsWith('#') ? text : `#${text}`
  return raw.toLowerCase()
}

/** Discord snowflake-free emoji token: unicode or <:name:id>/<a:name:id>. */
export function isValidEmoji(value) {
  const text = String(value ?? '').trim()
  if (!text) return true
  if (text.startsWith('<')) {
    return /^<a?:[A-Za-z0-9_~]+:\d{5,25}>$/.test(text)
  }
  return text.length <= 32
}

/** `&&` is the field separator in multi-part script tags. */
export function hasPartSeparator(value) {
  return String(value ?? '').includes('&&')
}

/** Braces must nest so the script tokenizer keeps the tag intact. */
export function hasBalancedBraces(value) {
  const text = String(value ?? '')
  let depth = 0
  for (const char of text) {
    if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth < 0) return false
    }
  }
  return depth === 0
}

export function isScriptSafePart(value) {
  return !hasPartSeparator(value) && hasBalancedBraces(value)
}

export function classicHasContent(classic) {
  if (!classic) return false
  return Boolean(
    classic.title?.trim() ||
      classic.titleUrl?.trim() ||
      classic.description?.trim() ||
      classic.thumbnail?.trim() ||
      classic.image?.trim() ||
      classic.authorName?.trim() ||
      classic.footerText?.trim() ||
      classic.timestamp ||
      classic.fields?.some((field) => field.name.trim() || field.value.trim()) ||
      classic.buttons?.length,
  )
}

export function v2HasContent(v2) {
  return Boolean(v2?.components?.length)
}

/** Strip editor-only IDs before sharing/storing size-sensitive data. */
export function stripIds(config) {
  return {
    v: 1,
    mode: config.mode,
    content: config.content,
    classic: {
      ...config.classic,
      fields: (config.classic.fields ?? []).map(({ name, value, inline }) => ({
        name,
        value,
        inline,
      })),
      buttons: (config.classic.buttons ?? []).map(
        ({ label, url, emoji, disabled }) => ({ label, url, emoji, disabled }),
      ),
    },
    v2: {
      accentColor: config.v2.accentColor,
      spoiler: config.v2.spoiler,
      components: config.v2.components.map((component) => {
        const copy = { ...component }
        delete copy.id
        if (copy.buttons) {
          copy.buttons = copy.buttons.map(({ label, url, emoji, disabled }) => ({
            label,
            url,
            emoji,
            disabled,
          }))
        }
        return copy
      }),
    },
  }
}

/** Rehydrate a stored/shared config with fresh IDs and safe defaults. */
export function hydrateConfig(raw) {
  const base = createInitialConfig()
  if (!raw || typeof raw !== 'object') return base
  const classic = raw.classic && typeof raw.classic === 'object' ? raw.classic : {}
  const v2 = raw.v2 && typeof raw.v2 === 'object' ? raw.v2 : {}
  const components = Array.isArray(v2.components) ? v2.components : []

  return {
    ...base,
    mode: raw.mode === 'v2' ? 'v2' : 'classic',
    content: typeof raw.content === 'string' ? raw.content : '',
    classic: {
      ...base.classic,
      ...classic,
      fields: Array.isArray(classic.fields)
        ? classic.fields.map((field) => ({ ...newField(), ...field, id: uid('field') }))
        : [],
      buttons: Array.isArray(classic.buttons)
        ? classic.buttons.map((button) => ({ ...newButton(), ...button, id: uid('button') }))
        : [],
      timestamp: Boolean(classic.timestamp),
    },
    v2: {
      accentColor:
        typeof v2.accentColor === 'string' ? v2.accentColor : DEFAULT_COLOR,
      spoiler: Boolean(v2.spoiler),
      components: components.map((component) => {
        const hydrated = { ...newComponent(component.type), ...component }
        hydrated.id = uid(component.type ?? 'component')
        if (Array.isArray(component.buttons)) {
          hydrated.buttons = component.buttons.map((button) => ({
            ...newButton(),
            ...button,
            id: uid('button'),
          }))
        }
        if (component.type === 'section' && !Array.isArray(component.texts)) {
          hydrated.texts = [component.text ?? '']
        }
        if (component.type === 'gallery' && !Array.isArray(component.urls)) {
          hydrated.urls = [component.url ?? '']
        }
        return hydrated
      }),
    },
  }
}

export function configHasContent(config) {
  return Boolean(
    config?.content?.trim() ||
      classicHasContent(config?.classic) ||
      v2HasContent(config?.v2),
  )
}

/* -------------------------------------------------------------------------- */
/* Classic -> Components V2 conversion (mirrors EmbedBuilder::into_components) */
/* -------------------------------------------------------------------------- */

export function chunkText(value, max = 4000) {
  const text = String(value ?? '')
  if (text.length <= max) return [text]
  const out = []
  let rest = text
  while (rest.length > max) {
    let cut = max
    const newline = rest.lastIndexOf('\n', max)
    if (newline > max * 0.6) cut = newline + 1
    out.push(rest.slice(0, cut))
    rest = rest.slice(cut)
  }
  if (rest) out.push(rest)
  return out
}

export function classicTextItems(classic) {
  const items = []
  if (classic.authorName?.trim()) items.push(`**${classic.authorName.trim()}**`)
  if (classic.title?.trim()) {
    items.push(
      classic.titleUrl?.trim() && isValidUrl(classic.titleUrl)
        ? `## [${classic.title.trim()}](${classic.titleUrl.trim()})`
        : `## ${classic.title.trim()}`,
    )
  }
  if (classic.description?.trim()) items.push(...chunkText(classic.description, 4000))
  for (const field of classic.fields ?? []) {
    if (!field.name?.trim() && !field.value?.trim()) continue
    const oneLiner = `**${field.name.trim()}:** ${field.value.trim()}`
    if (field.inline && !field.value.includes('\n') && oneLiner.length <= 4000) {
      items.push(oneLiner)
    } else {
      items.push(`**${field.name.trim()}**\n${field.value.trim()}`)
    }
  }
  if (classic.footerText?.trim()) items.push(`-# ${classic.footerText.trim()}`)
  if (classic.timestamp) items.push('timestamp')
  if (!items.length) items.push('\u200b')
  return items
}

export function classicToV2(classic) {
  const texts = classicTextItems(classic)
  const components = []
  if (classic.thumbnail?.trim()) {
    components.push({
      ...newComponent('section'),
      texts: texts.slice(0, 3),
      thumbnail: classic.thumbnail.trim(),
    })
    for (const text of texts.slice(3)) {
      components.push(
        text === 'timestamp'
          ? newComponent('timestamp')
          : { ...newComponent('text'), content: text },
      )
    }
  } else {
    for (const text of texts) {
      if (text === 'timestamp') components.push(newComponent('timestamp'))
      else components.push({ ...newComponent('text'), content: text })
    }
  }
  if (classic.image?.trim()) {
    components.push({ ...newComponent('gallery'), urls: [classic.image.trim()] })
  }
  const buttons = (classic.buttons ?? []).filter((button) => button.label?.trim())
  if (buttons.length) {
    for (let index = 0; index < buttons.length; index += 5) {
      components.push({
        ...newComponent('actionRow'),
        buttons: buttons.slice(index, index + 5).map((button) => ({
          ...newButton(),
          ...button,
          id: uid('button'),
        })),
      })
    }
  }
  return {
    accentColor: classic.color === '#000000' ? null : classic.color,
    spoiler: false,
    components,
  }
}

/** Collect all action-row buttons in component order (parser chunks every 5). */
export function v2Buttons(components) {
  return (components ?? []).flatMap((component) =>
    component.type === 'actionRow' ? component.buttons ?? [] : [],
  )
}

export function countV2Items(config) {
  const components = config.v2.components ?? []
  return components.reduce(
    (total, component) =>
      total + (component.type === 'actionRow' ? (component.buttons?.length ?? 0) : 1),
    0,
  )
}
