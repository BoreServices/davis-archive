/**
 * Expel embed script generator + validator.
 *
 * Syntax is taken from the bot's real parser:
 *   - classic: `{embed}` + tags joined with `$v` (src/cogs/config.rs)
 *   - Components V2: `{container}` + flat tags (src/cogs/automation.rs)
 *
 * Multi-part tags split on `&&`; newlines are written as `\n`.
 */

import {
  LIMITS,
  countV2Items,
  hasBalancedBraces,
  hasPartSeparator,
  isScriptSafePart,
  isValidEmoji,
  isValidHex,
  isValidUrl,
  v2Buttons,
} from './embedConfig'

const SEP = '\n$v\n'

function escapeText(value) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\n/g, '\\n')
}

function tag(name, value) {
  return value === undefined || value === null || value === ''
    ? `{${name}}`
    : `{${name}: ${value}}`
}

export function buttonTag(button) {
  const parts = ['link', escapeText(button.label.trim()), button.url.trim()]
  if (button.emoji?.trim()) parts.push(button.emoji.trim())
  if (button.disabled) parts.push('disabled')
  return `{button: ${parts.join(' && ')}}`
}

export function generateClassicScript(config) {
  const classic = config.classic
  const parts = []
  if (config.content.trim()) parts.push(tag('content', escapeText(config.content)))
  parts.push('{embed}')
  if (classic.title.trim()) parts.push(tag('title', escapeText(classic.title)))
  if (classic.description.trim()) {
    parts.push(tag('description', escapeText(classic.description)))
  }
  if (classic.titleUrl.trim()) parts.push(tag('url', classic.titleUrl.trim()))
  if (classic.color.trim()) parts.push(tag('color', classic.color.trim()))
  if (classic.image.trim()) parts.push(tag('image', classic.image.trim()))
  if (classic.thumbnail.trim()) parts.push(tag('thumbnail', classic.thumbnail.trim()))

  if (classic.authorName.trim() || classic.authorIcon.trim() || classic.authorUrl.trim()) {
    const author = [escapeText(classic.authorName.trim())]
    if (classic.authorIcon.trim() || classic.authorUrl.trim()) {
      author.push(classic.authorIcon.trim())
    }
    if (classic.authorUrl.trim()) author.push(classic.authorUrl.trim())
    parts.push(tag('author', author.join(' && ')))
  }

  for (const field of classic.fields) {
    if (!field.name.trim() && !field.value.trim()) continue
    const value = [escapeText(field.name.trim()), escapeText(field.value.trim())]
    if (field.inline) value.push('inline')
    parts.push(tag('field', value.join(' && ')))
  }

  if (classic.footerText.trim() || classic.footerIcon.trim()) {
    const footer = [escapeText(classic.footerText.trim())]
    if (classic.footerIcon.trim()) footer.push(classic.footerIcon.trim())
    parts.push(tag('footer', footer.join(' && ')))
  }
  if (classic.timestamp) parts.push('{timestamp}')
  for (const button of classic.buttons) {
    if (button.label.trim() && button.url.trim()) parts.push(buttonTag(button))
  }
  return parts.join(SEP)
}

export function generateV2Script(config) {
  const v2 = config.v2
  const parts = []
  if (config.content.trim()) parts.push(tag('content', escapeText(config.content)))

  const container = []
  if (v2.accentColor?.trim()) container.push(v2.accentColor.trim())
  if (v2.spoiler) container.push('spoiler')
  parts.push(tag('container', container.join(' && ')))

  for (const component of v2.components) {
    switch (component.type) {
      case 'text':
        parts.push(tag('text', escapeText(component.content)))
        break
      case 'section': {
        const texts = (component.texts ?? []).filter((text) => text.trim())
        if (!texts.length) break
        const thumb = component.thumbnail?.trim()
        if (thumb) {
          parts.push(tag('section', `${escapeText(texts[0])} && ${thumb}`))
          for (const text of texts.slice(1)) parts.push(tag('text', escapeText(text)))
        } else {
          for (const text of texts) parts.push(tag('text', escapeText(text)))
        }
        break
      }
      case 'thumbnail':
        parts.push(tag('thumbnail', component.url.trim()))
        break
      case 'gallery':
        for (const url of component.urls ?? []) {
          if (url.trim()) parts.push(tag('image', url.trim()))
        }
        break
      case 'separator': {
        const options = []
        if (component.large) options.push('large')
        if (!component.divider) options.push('no-divider')
        parts.push(tag('separator', options.join(' && ')))
        break
      }
      case 'timestamp':
        parts.push('{timestamp}')
        break
      case 'actionRow':
        for (const button of component.buttons ?? []) {
          if (button.label.trim() && button.url.trim()) parts.push(buttonTag(button))
        }
        break
      default:
        break
    }
  }
  return parts.join(SEP)
}

export function generateScript(config) {
  return config.mode === 'v2' ? generateV2Script(config) : generateClassicScript(config)
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                  */
/* -------------------------------------------------------------------------- */

const push = (errors, message, tab) => errors.push({ message, tab })

function checkCommon(value, label, limit, errors, { required = false } = {}) {
  const text = String(value ?? '')
  if (required && !text.trim()) push(errors, `${label} needs a value.`)
  if (text.length > limit) {
    push(errors, `${label} is ${text.length}/${limit} characters.`)
  }
  if (!hasBalancedBraces(text)) {
    push(errors, `${label} has an unmatched brace ({ or }).`)
  }
}

function checkUrl(value, label, errors, { required = false } = {}) {
  if (!value?.trim()) {
    if (required) push(errors, `${label} is required.`)
    return
  }
  if (!isValidUrl(value)) push(errors, `${label} must start with http:// or https://.`)
}

function checkButton(button, index, errors, tab) {
  const label = `Button ${index + 1}`
  if (!button.label?.trim()) push(errors, `${label} needs a label.`, tab)
  else checkCommon(button.label, `${label} label`, LIMITS.buttonLabel, errors)
  checkUrl(button.url, `${label} URL`, errors, { required: true })
  if (!isValidEmoji(button.emoji)) {
    push(errors, `${label} emoji must be unicode or <:name:id>.`, tab)
  }
  if (hasPartSeparator(button.label) || hasPartSeparator(button.emoji)) {
    push(errors, `${label} can't contain && (the bot splits button parts on it).`, tab)
  }
}

export function validateConfig(config) {
  const errors = []
  const warnings = []
  const classic = config.classic
  const v2 = config.v2

  checkCommon(config.content, 'Message content', LIMITS.content, errors)

  if (config.mode === 'classic') {
    checkCommon(classic.title, 'Title', LIMITS.title, errors)
    checkCommon(classic.description, 'Description', LIMITS.description, errors)
    if (classic.titleUrl.trim()) checkUrl(classic.titleUrl, 'Title link', errors)
    if (classic.thumbnail.trim()) checkUrl(classic.thumbnail, 'Thumbnail', errors)
    if (classic.image.trim()) checkUrl(classic.image, 'Image', errors)
    if (classic.authorIcon.trim()) checkUrl(classic.authorIcon, 'Author icon', errors)
    if (classic.authorUrl.trim()) {
      checkUrl(classic.authorUrl, 'Author link', errors)
      warnings.push('Expel validates author links but the current EmbedBuilder does not render them.')
    }
    checkCommon(classic.authorName, 'Author name', LIMITS.author, errors)
    if (classic.authorName && !isScriptSafePart(classic.authorName)) {
      push(errors, 'Author name can’t contain && (the bot splits author parts on it).', 'author')
    }
    checkCommon(classic.footerText, 'Footer', LIMITS.footer, errors)
    if (classic.footerText && !isScriptSafePart(classic.footerText)) {
      push(errors, 'Footer can’t contain && (the bot splits footer parts on it).', 'footer')
    }
    if (classic.footerIcon.trim()) {
      checkUrl(classic.footerIcon, 'Footer icon', errors)
      warnings.push('Expel validates footer icons but the current EmbedBuilder does not render them.')
    }
    if (classic.color.trim() && !isValidHex(classic.color)) {
      push(errors, 'Colour must be a 6-digit hex code like #5865f2.')
    }

    if (classic.fields.length > LIMITS.fields) {
      push(errors, `An embed can have at most ${LIMITS.fields} fields.`, 'fields')
    }
    classic.fields.forEach((field, index) => {
      const label = `Field ${index + 1}`
      if (!field.name.trim()) push(errors, `${label} needs a name.`, 'fields')
      if (!field.value.trim()) push(errors, `${label} needs a value.`, 'fields')
      checkCommon(field.name, `${label} name`, LIMITS.fieldName, errors)
      checkCommon(field.value, `${label} value`, LIMITS.fieldValue, errors)
      if (!isScriptSafePart(field.name) || !isScriptSafePart(field.value)) {
        push(errors, `${label} can’t contain && (fields split on it).`, 'fields')
      }
    })

    if (classic.buttons.length > LIMITS.buttons) {
      push(errors, `A message can have at most ${LIMITS.buttons} buttons.`, 'buttons')
    }
    classic.buttons.forEach((button, index) => checkButton(button, index, errors, 'buttons'))

    const total =
      classic.title.length +
      classic.description.length +
      classic.authorName.length +
      classic.footerText.length +
      classic.fields.reduce((sum, field) => sum + field.name.length + field.value.length, 0)
    if (total > LIMITS.classicTotal) {
      push(errors, `Embed text is ${total}/${LIMITS.classicTotal} total characters.`)
    }

    if (v2.components.length) {
      warnings.push('Your Components V2 layout is kept but not sent while Classic is selected.')
    }
  } else {
    if (v2.accentColor?.trim() && !isValidHex(v2.accentColor)) {
      push(errors, 'Container accent must be a 6-digit hex code.')
    }
    if (!v2.components.length && !config.content.trim()) {
      push(errors, 'Components V2 needs at least one component or message text.')
    }
    const emittedTags = v2.components.reduce((total, component) => {
      if (component.type === 'actionRow') return total + (component.buttons?.length ?? 0)
      if (component.type === 'gallery') {
        return total + (component.urls ?? []).filter((url) => url.trim()).length
      }
      if (component.type === 'section') {
        const count = (component.texts ?? []).filter((text) => text.trim()).length
        return total + (component.thumbnail?.trim() ? 1 + Math.max(0, count - 1) : count)
      }
      return total + 1
    }, 0)
    if (emittedTags > LIMITS.v2Components) {
      push(
        errors,
        `Components V2 accepts at most ${LIMITS.v2Components} items; this exports ${emittedTags}.`,
      )
    }

    for (const component of v2.components) {
      const label = component.type
      if (component.type === 'text') {
        if (!component.content?.trim()) push(errors, 'A Text Display needs content.')
        checkCommon(component.content ?? '', 'Text Display', LIMITS.v2Text, errors)
      }
      if (component.type === 'section') {
        const texts = component.texts ?? []
        if (!texts.some((text) => text.trim())) push(errors, 'A Section needs text.')
        texts.forEach((text) => {
          checkCommon(text, 'Section text', LIMITS.v2Text, errors)
          if (!isScriptSafePart(text)) {
            push(errors, 'Section text can’t contain && (the bot splits sections on it).')
          }
        })
        if (component.thumbnail?.trim()) {
          checkUrl(component.thumbnail, 'Section thumbnail', errors)
          if (hasPartSeparator(component.thumbnail)) {
            push(errors, 'Section thumbnail can’t contain &&.')
          }
        }
        if (texts.filter((text) => text.trim()).length > 1) {
          warnings.push(
            'The script parser supports one text block per Section; extra blocks export as Text Displays.',
          )
        }
      }
      if (component.type === 'thumbnail') {
        checkUrl(component.url, 'Thumbnail URL', errors, { required: true })
      }
      if (component.type === 'gallery') {
        const urls = (component.urls ?? []).filter((url) => url.trim())
        if (!urls.length) push(errors, 'A Media Gallery needs at least one image URL.')
        urls.forEach((url) => checkUrl(url, 'Gallery image', errors))
        if (urls.length > 1) {
          warnings.push('The script parser sends one gallery per image; they stack in Discord.')
        }
      }
      if (component.type === 'actionRow') {
        const buttons = component.buttons ?? []
        if (!buttons.length) push(errors, 'An Action Row needs at least one button.')
        if (buttons.length > 5) push(errors, 'Discord allows at most 5 buttons per Action Row.')
        buttons.forEach((button, index) =>
          checkButton(button, index, errors, 'components'),
        )
      }
      if (component.type === 'separator') {
        if (!['small', 'large'].includes(component.large ? 'large' : 'small')) {
          push(errors, `Unknown separator option on ${label}.`)
        }
      }
    }

    if (v2Buttons(v2.components).length > LIMITS.buttons) {
      push(errors, `A message can have at most ${LIMITS.buttons} buttons.`)
    }
    if (classicHasContentForWarning(classic)) {
      warnings.push('Your Classic embed is kept but not sent while Components V2 is selected.')
    }
  }

  return {
    errors,
    warnings: [...new Set(warnings)],
    valid: errors.length === 0,
  }
}

function classicHasContentForWarning(classic) {
  return Boolean(
    classic.title?.trim() ||
      classic.description?.trim() ||
      classic.authorName?.trim() ||
      classic.footerText?.trim() ||
      classic.fields?.some((field) => field.name.trim() || field.value.trim()),
  )
}

/* -------------------------------------------------------------------------- */
/* Share links                                                                 */
/* -------------------------------------------------------------------------- */

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(value) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function encodeShareConfig(config, payload) {
  return toBase64Url(JSON.stringify(payload))
}

export function decodeShareConfig(value) {
  if (!value) return null
  try {
    return JSON.parse(fromBase64Url(value))
  } catch {
    return null
  }
}
