import { Image, Link2, Timer } from 'lucide-react'
import ColorPicker from './ColorPicker'
import { LIMITS, isValidUrl } from '../../services/embedConfig'

function Counter({ value, max }) {
  return (
    <span className={`field-counter ${value.length > max ? 'is-over' : ''}`}>
      {value.length}/{max}
    </span>
  )
}

export default function GeneralEditor({ classic, update }) {
  return (
    <div className="editor-form" id="panel-general" role="tabpanel" aria-labelledby="tab-general">
      <div className="field">
        <div className="field__label">
          <label htmlFor="embed-title">Title</label>
          <Counter value={classic.title} max={LIMITS.title} />
        </div>
        <input
          id="embed-title"
          className="input mono"
          value={classic.title}
          maxLength={LIMITS.title + 20}
          placeholder="Welcome to Expel"
          onChange={(event) => update('title', event.target.value)}
        />
      </div>

      <div className="field">
        <div className="field__label">
          <label htmlFor="embed-title-url">Title link</label>
        </div>
        <div className="input-with-icon">
          <Link2 size={14} aria-hidden="true" />
          <input
            id="embed-title-url"
            className="input mono"
            value={classic.titleUrl}
            placeholder="https://example.com"
            spellCheck="false"
            onChange={(event) => update('titleUrl', event.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <div className="field__label">
          <label htmlFor="embed-description">Description</label>
          <Counter value={classic.description} max={LIMITS.description} />
        </div>
        <textarea
          id="embed-description"
          className="input textarea mono"
          rows={4}
          value={classic.description}
          maxLength={LIMITS.description + 40}
          placeholder="hey {user.mention}, glad you found us."
          onChange={(event) => update('description', event.target.value)}
        />
      </div>

      <div className="field">
        <div className="field__label">
          <span>Colour of the left edge</span>
        </div>
        <ColorPicker value={classic.color} onChange={(value) => update('color', value)} />
      </div>

      <div className="field-grid">
        <div className="field">
          <div className="field__label">
            <label htmlFor="embed-thumbnail">Thumbnail</label>
            {isValidUrl(classic.thumbnail) && (
              <span className="field-valid">
                <Image size={12} /> ready
              </span>
            )}
          </div>
          <input
            id="embed-thumbnail"
            className="input mono"
            value={classic.thumbnail}
            placeholder="Link to a small picture"
            spellCheck="false"
            onChange={(event) => update('thumbnail', event.target.value)}
          />
        </div>
        <div className="field">
          <div className="field__label">
            <label htmlFor="embed-image">Image</label>
            {isValidUrl(classic.image) && (
              <span className="field-valid">
                <Image size={12} /> ready
              </span>
            )}
          </div>
          <input
            id="embed-image"
            className="input mono"
            value={classic.image}
            placeholder="Link to a big picture"
            spellCheck="false"
            onChange={(event) => update('image', event.target.value)}
          />
        </div>
      </div>

      <label className="toggle-row">
        <span className="toggle-row__text">
          <Timer size={14} aria-hidden="true" />
          <span>
            Timestamp
            <small>Expel adds the current UTC time when the message is sent.</small>
          </span>
        </span>
        <input
          type="checkbox"
          className="switch"
          checked={classic.timestamp}
          onChange={(event) => update('timestamp', event.target.checked)}
        />
      </label>
    </div>
  )
}
