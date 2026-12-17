import { Info } from 'lucide-react'
import { LIMITS, isValidUrl } from '../../services/embedConfig'

function Counter({ value, max }) {
  return (
    <span className={`field-counter ${value.length > max ? 'is-over' : ''}`}>
      {value.length}/{max}
    </span>
  )
}

export default function AuthorEditor({ classic, update }) {
  return (
    <div className="editor-form" id="panel-author" role="tabpanel" aria-labelledby="tab-author">
      <div className="field">
        <div className="field__label">
          <label htmlFor="embed-author-name">Author name</label>
          <Counter value={classic.authorName} max={LIMITS.author} />
        </div>
        <input
          id="embed-author-name"
          className="input mono"
          value={classic.authorName}
          placeholder="Expel"
          onChange={(event) => update('authorName', event.target.value)}
        />
      </div>

      <div className="field">
        <div className="field__label">
          <label htmlFor="embed-author-link">Author link</label>
        </div>
        <input
          id="embed-author-link"
          className="input mono"
          value={classic.authorUrl}
          placeholder="https://example.com"
          spellCheck="false"
          onChange={(event) => update('authorUrl', event.target.value)}
        />
        <p className="field-hint">
          <Info size={12} aria-hidden="true" />
          Expel validates this link but the current EmbedBuilder drops it from
          the rendered message.
        </p>
      </div>

      <div className="field">
        <div className="field__label">
          <label htmlFor="embed-author-icon">Author icon</label>
          {isValidUrl(classic.authorIcon) && (
            <span className="field-valid">preview ready</span>
          )}
        </div>
        <input
          id="embed-author-icon"
          className="input mono"
          value={classic.authorIcon}
          placeholder="https://cdn.example.com/icon.png"
          spellCheck="false"
          onChange={(event) => update('authorIcon', event.target.value)}
        />
        {isValidUrl(classic.authorIcon) && (
          <img
            className="avatar-preview"
            src={classic.authorIcon}
            alt="Author icon preview"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />
        )}
      </div>
    </div>
  )
}
