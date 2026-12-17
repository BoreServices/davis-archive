import { Plus, Trash2 } from 'lucide-react'
import { LIMITS, isValidUrl } from '../../services/embedConfig'

function Counter({ value, max }) {
  return (
    <span className={`field-counter ${value.length > max ? 'is-over' : ''}`}>
      {value.length}/{max}
    </span>
  )
}

export default function ComponentEditor({
  component,
  update,
  updateButton,
  addButton,
  removeButton,
}) {
  if (component.type === 'text') {
    return (
      <div className="field">
        <div className="field__label">
          <label htmlFor={`text-${component.id}`}>Markdown text</label>
          <Counter value={component.content} max={LIMITS.v2Text} />
        </div>
        <textarea
          id={`text-${component.id}`}
          className="input textarea mono"
          rows={3}
          value={component.content}
          placeholder="**Hello** from {server.name}"
          onChange={(event) => update({ content: event.target.value })}
        />
      </div>
    )
  }

  if (component.type === 'section') {
    return (
      <div className="component-body">
        {(component.texts ?? []).map((text, index) => (
          <div className="field" key={index}>
            <div className="field__label">
              <label htmlFor={`section-${component.id}-${index}`}>Text {index + 1}</label>
              <span className="field-label-group">
                <Counter value={text} max={LIMITS.v2Text} />
                {(component.texts?.length ?? 0) > 1 && (
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    aria-label={`Remove section text ${index + 1}`}
                    onClick={() =>
                      update({
                        texts: component.texts.filter((_, item) => item !== index),
                      })
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </span>
            </div>
            <textarea
              id={`section-${component.id}-${index}`}
              className="input textarea mono"
              rows={2}
              value={text}
              placeholder="Section text"
              onChange={(event) =>
                update({
                  texts: component.texts.map((item, itemIndex) =>
                    itemIndex === index ? event.target.value : item,
                  ),
                })
              }
            />
          </div>
        ))}
        {(component.texts?.length ?? 0) < 3 && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => update({ texts: [...(component.texts ?? []), ''] })}
          >
            <Plus size={13} /> Add text block
          </button>
        )}

        <div className="field">
          <div className="field__label">
            <label htmlFor={`section-thumb-${component.id}`}>Thumbnail accessory</label>
            {isValidUrl(component.thumbnail) && <span className="field-valid">ready</span>}
          </div>
          <input
            id={`section-thumb-${component.id}`}
            className="input mono"
            value={component.thumbnail}
            placeholder="https://cdn.example.com/image.png"
            spellCheck="false"
            onChange={(event) => update({ thumbnail: event.target.value })}
          />
        </div>
      </div>
    )
  }

  if (component.type === 'thumbnail') {
    return (
      <div className="field">
        <div className="field__label">
          <label htmlFor={`thumb-${component.id}`}>Image URL</label>
          {isValidUrl(component.url) && <span className="field-valid">ready</span>}
        </div>
        <input
          id={`thumb-${component.id}`}
          className="input mono"
          value={component.url}
          placeholder="https://cdn.example.com/image.png"
          spellCheck="false"
          onChange={(event) => update({ url: event.target.value })}
        />
        <p className="field-hint">
          Expel sends this as a Section with a zero-width text block and a
          Thumbnail accessory.
        </p>
      </div>
    )
  }

  if (component.type === 'gallery') {
    return (
      <div className="component-body">
        {(component.urls ?? []).map((url, index) => (
          <div className="field" key={index}>
            <div className="field__label">
              <label htmlFor={`gallery-${component.id}-${index}`}>Image {index + 1}</label>
              <span className="field-label-group">
                {isValidUrl(url) && <span className="field-valid">ready</span>}
                {(component.urls?.length ?? 0) > 1 && (
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    aria-label={`Remove gallery image ${index + 1}`}
                    onClick={() =>
                      update({
                        urls: component.urls.filter((_, item) => item !== index),
                      })
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </span>
            </div>
            <input
              id={`gallery-${component.id}-${index}`}
              className="input mono"
              value={url}
              placeholder="https://cdn.example.com/image.png"
              spellCheck="false"
              onChange={(event) =>
                update({
                  urls: component.urls.map((item, itemIndex) =>
                    itemIndex === index ? event.target.value : item,
                  ),
                })
              }
            />
          </div>
        ))}
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => update({ urls: [...(component.urls ?? []), ''] })}
        >
          <Plus size={13} /> Add image
        </button>
        <p className="field-hint">
          The script parser sends one gallery per image, so multiple images
          stack in Discord.
        </p>
      </div>
    )
  }

  if (component.type === 'separator') {
    return (
      <div className="component-body">
        <div className="field-grid">
          <div className="field">
            <span className="field__label">Spacing</span>
            <div className="seg">
              <button
                type="button"
                className={`seg__option ${component.large ? '' : 'is-active'}`}
                onClick={() => update({ large: false })}
              >
                Small
              </button>
              <button
                type="button"
                className={`seg__option ${component.large ? 'is-active' : ''}`}
                onClick={() => update({ large: true })}
              >
                Large
              </button>
            </div>
          </div>
          <label className="checkbox-row checkbox-row--end">
            <input
              type="checkbox"
              checked={component.divider}
              onChange={(event) => update({ divider: event.target.checked })}
            />
            Show divider
          </label>
        </div>
      </div>
    )
  }

  if (component.type === 'actionRow') {
    return (
      <div className="component-body">
        {(component.buttons ?? []).map((button, index) => (
          <div className="mini-button" key={button.id}>
            <div className="mini-button__head">
              <span className="field-card__index">Button {index + 1}</span>
              <div className="icon-actions">
                <span className="chip">Link</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label={`Remove button ${index + 1}`}
                  onClick={() => removeButton(button.id)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
            <div className="field-grid">
              <div className="field">
                <input
                  className="input mono"
                  value={button.label}
                  placeholder="Label"
                  aria-label={`Button ${index + 1} label`}
                  onChange={(event) =>
                    updateButton(button.id, { label: event.target.value })
                  }
                />
              </div>
              <div className="field">
                <input
                  className="input mono"
                  value={button.url}
                  placeholder="https://..."
                  aria-label={`Button ${index + 1} URL`}
                  spellCheck="false"
                  onChange={(event) => updateButton(button.id, { url: event.target.value })}
                />
              </div>
              <div className="field">
                <input
                  className="input mono"
                  value={button.emoji}
                  placeholder="Emoji (optional)"
                  aria-label={`Button ${index + 1} emoji`}
                  onChange={(event) =>
                    updateButton(button.id, { emoji: event.target.value })
                  }
                />
              </div>
              <label className="checkbox-row checkbox-row--end">
                <input
                  type="checkbox"
                  checked={button.disabled}
                  onChange={(event) =>
                    updateButton(button.id, { disabled: event.target.checked })
                  }
                />
                Disabled
              </label>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={addButton}
          disabled={(component.buttons?.length ?? 0) >= 5}
        >
          <Plus size={13} /> Add button
        </button>
      </div>
    )
  }

  if (component.type === 'timestamp') {
    return (
      <p className="editor-note">
        Expel inserts the current UTC time when the message is sent.
      </p>
    )
  }

  return null
}
