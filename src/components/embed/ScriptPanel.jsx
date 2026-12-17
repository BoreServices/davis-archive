import { Check, Copy, Download, Link as LinkIcon } from 'lucide-react'

const TAG_START = /^\{([a-zA-Z_]+)(?::([\s\S]*))?\}$/

function tokenizeScript(script) {
  const tokens = []
  let depth = 0
  let start = -1
  for (let index = 0; index < script.length; index += 1) {
    const char = script[index]
    if (char === '{') {
      if (depth === 0) start = index
      depth += 1
    } else if (char === '}' && depth > 0) {
      depth -= 1
      if (depth === 0 && start >= 0) {
        if (start > 0) tokens.push({ type: 'text', value: script.slice(0, start) })
        tokens.push({ type: 'tag', value: script.slice(start, index + 1) })
        script = script.slice(index + 1)
        index = -1
        start = -1
      }
    }
  }
  if (script) tokens.push({ type: 'text', value: script })
  return tokens
}

function valueNodes(value, keyPrefix) {
  const parts = value.split(/(\{[^{}]*\}|#[0-9a-fA-F]{6}|\\n)/g)
  return parts.filter(Boolean).map((part, index) => {
    const key = `${keyPrefix}-${index}`
    if (/^\{[^{}]*\}$/.test(part)) {
      return (
        <span className="tok-var" key={key}>
          {part}
        </span>
      )
    }
    if (/^#[0-9a-fA-F]{6}$/.test(part)) {
      return (
        <span className="tok-color" key={key}>
          {part}
        </span>
      )
    }
    if (part === '\\n') {
      return (
        <span className="tok-newline" key={key}>
          ⏎
        </span>
      )
    }
    return <span key={key}>{part}</span>
  })
}

function highlight(script) {
  return tokenizeScript(script).map((token, index) => {
    if (token.type === 'text') {
      return (
        <span className="tok-separator" key={index}>
          {token.value}
        </span>
      )
    }
    const match = token.value.match(TAG_START)
    if (!match) return <span key={index}>{token.value}</span>
    const [, name, value] = match
    return (
      <span className="tok-tag" key={index}>
        <span className="tok-brace">{'{'}</span>
        <span className="tok-key">{name}</span>
        {value !== undefined && (
          <>
            <span className="tok-punct">:</span>
            {valueNodes(value, `v-${index}`)}
          </>
        )}
        <span className="tok-brace">{'}'}</span>
      </span>
    )
  })
}

export default function ScriptPanel({
  script,
  validation,
  onCopy,
  onCopyLink,
  onDownload,
  copied,
}) {
  const issues = validation.errors
  const warnings = validation.warnings

  return (
    <section className="panel script-panel" aria-labelledby="script-title">
      <div className="panel__head">
        <div>
          <h2 id="script-title">Script</h2>
          <p>Paste it into Expel exactly as it is.</p>
        </div>
        <span className="script-count">{script.length} characters</span>
      </div>

      {issues.length > 0 && (
        <div className="script-issues" role="alert">
          <strong>The script is not ready:</strong>
          <ul>
            {issues.slice(0, 5).map((issue, index) => (
              <li key={index}>{issue.message}</li>
            ))}
            {issues.length > 5 && <li>and {issues.length - 5} more…</li>}
          </ul>
        </div>
      )}

      <pre className={`script-code ${issues.length ? 'is-invalid' : ''}`} tabIndex={0}>
        <code>{highlight(script)}</code>
      </pre>

      <div className="script-actions">
        <button
          type="button"
          className="btn btn--copy"
          onClick={onCopy}
          disabled={!validation.valid}
          title={validation.valid ? 'Copy script' : 'Fix the errors first'}
        >
          {copied === 'script' ? <Check size={14} /> : <Copy size={14} />}
          {copied === 'script' ? 'Copied' : 'Copy script'}
        </button>
        <button type="button" className="btn btn--soft" onClick={onCopyLink}>
          <LinkIcon size={14} />
          Copy link
        </button>
        <button
          type="button"
          className="btn btn--soft"
          onClick={onDownload}
          disabled={!validation.valid}
          title={validation.valid ? 'Download script' : 'Fix the errors first'}
        >
          <Download size={14} />
          Download
        </button>
      </div>

      {warnings.length > 0 && (
        <ul className="script-warnings">
          {warnings.map((warning, index) => (
            <li key={index}>{warning}</li>
          ))}
        </ul>
      )}

      <p className="script-note">
        Type <code>,embed create</code> and paste the script after it, or run{' '}
        <code>/embed create</code>. It also works in welcome messages, auto
        responders and every other feature that accepts an embed script.
      </p>
    </section>
  )
}
