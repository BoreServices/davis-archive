import { Fragment } from 'react'

const VARIABLE_EXAMPLES = {
  '{user.mention}': '<@142007040000000000>',
  '{user_mention}': '<@142007040000000000>',
  '{user}': '<@142007040000000000>',
  '{user.name}': 'evict.',
  '{username}': 'evict.',
  '{user_name}': 'evict.',
  '{user.display_name}': 'evict.',
  '{user.id}': '142007040000000000',
  '{user_id}': '142007040000000000',
  '{guild.name}': 'Bore',
  '{server.name}': 'Bore',
  '{server}': 'Bore',
  '{guild}': 'Bore',
  '{guild.id}': '1106421108617830481',
  '{channel.name}': 'general',
  '{channel.mention}': '<#1106421108617830482>',
  '{date.now}': '12/17/2026',
  '{time.now}': '02:16 PM',
  '{date.utc_timestamp}': '1797528291',
}

export function replaceVariables(text) {
  let out = String(text ?? '')
  for (const [token, example] of Object.entries(VARIABLE_EXAMPLES)) {
    out = out.split(token).join(example)
  }
  return out
}

const INLINE =
  /(\*\*[^*]+\*\*|\*[^*\n]+\*|__[^_]+__|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|<@!?\d+>|<@&\d+>|<#\d+>)/g

function inline(text, keyPrefix) {
  const pieces = String(text).split(INLINE).filter((piece) => piece !== '')
  return pieces.map((piece, index) => {
    const key = `${keyPrefix}-${index}`
    if (piece.startsWith('**') && piece.endsWith('**') && piece.length > 4) {
      return <strong key={key}>{piece.slice(2, -2)}</strong>
    }
    if (piece.startsWith('__') && piece.endsWith('__') && piece.length > 4) {
      return <u key={key}>{piece.slice(2, -2)}</u>
    }
    if (piece.startsWith('~~') && piece.endsWith('~~') && piece.length > 4) {
      return <s key={key}>{piece.slice(2, -2)}</s>
    }
    if (piece.startsWith('*') && piece.endsWith('*') && piece.length > 2) {
      return <em key={key}>{piece.slice(1, -1)}</em>
    }
    if (piece.startsWith('`') && piece.endsWith('`') && piece.length > 2) {
      return (
        <code className="md-code" key={key}>
          {piece.slice(1, -1)}
        </code>
      )
    }
    const link = piece.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) {
      return (
        <a key={key} href={link[2]} target="_blank" rel="noreferrer noopener">
          {link[1]}
        </a>
      )
    }
    if (/^<@!?\d+>$/.test(piece)) {
      return (
        <span className="md-mention" key={key}>
          @evict.
        </span>
      )
    }
    if (/^<@&\d+>$/.test(piece)) {
      return (
        <span className="md-mention" key={key}>
          @Role
        </span>
      )
    }
    if (/^<#\d+>$/.test(piece)) {
      return (
        <span className="md-mention" key={key}>
          #general
        </span>
      )
    }
    return <Fragment key={key}>{piece}</Fragment>
  })
}

export default function Markdown({ text, className = '' }) {
  const value = replaceVariables(text)
  if (!value.trim()) return null
  const lines = value.split('\n')

  return (
    <div className={`md ${className}`.trim()}>
      {lines.map((line, index) => {
        const key = `line-${index}`
        if (line.startsWith('## ')) {
          return (
            <div className="md-h2" key={key}>
              {inline(line.slice(3), key)}
            </div>
          )
        }
        if (line.startsWith('# ')) {
          return (
            <div className="md-h1" key={key}>
              {inline(line.slice(2), key)}
            </div>
          )
        }
        if (line.startsWith('-# ')) {
          return (
            <div className="md-small" key={key}>
              {inline(line.slice(3), key)}
            </div>
          )
        }
        return (
          <div className={line ? 'md-line' : 'md-line md-line--blank'} key={key}>
            {line ? inline(line, key) : '\u00a0'}
          </div>
        )
      })}
    </div>
  )
}
