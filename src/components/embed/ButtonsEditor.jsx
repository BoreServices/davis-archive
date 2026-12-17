import { Link2, Plus, Trash2 } from 'lucide-react'
import { LIMITS } from '../../services/embedConfig'

export default function ButtonsEditor({ buttons, onAdd, onUpdate, onRemove, limit = LIMITS.buttons }) {
  return (
    <div className="editor-form" id="panel-buttons" role="tabpanel" aria-labelledby="tab-buttons">
      <p className="editor-note">
        <Link2 size={13} aria-hidden="true" />
        Expel sends URL buttons as Discord link buttons. Interaction buttons
        need a bot listener and cannot be created from a script.
      </p>

      {buttons.length === 0 && (
        <div className="editor-empty">
          <p>No buttons yet. Add up to 25 link buttons, five per row.</p>
        </div>
      )}

      <div className="field-list">
        {buttons.map((button, index) => (
          <div className="field-card" key={button.id}>
            <div className="field-card__head">
              <span className="field-card__index">Button {index + 1}</span>
              <div className="icon-actions">
                <span className="chip">Link</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  onClick={() => onRemove(button.id)}
                  aria-label={`Remove button ${index + 1}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            <div className="field">
              <div className="field__label">
                <label htmlFor={`button-label-${button.id}`}>Label</label>
                <span className={`field-counter ${button.label.length > LIMITS.buttonLabel ? 'is-over' : ''}`}>
                  {button.label.length}/{LIMITS.buttonLabel}
                </span>
              </div>
              <input
                id={`button-label-${button.id}`}
                className="input mono"
                value={button.label}
                placeholder="Read the rules"
                onChange={(event) => onUpdate(button.id, { label: event.target.value })}
              />
            </div>

            <div className="field">
              <div className="field__label">
                <label htmlFor={`button-url-${button.id}`}>URL</label>
              </div>
              <input
                id={`button-url-${button.id}`}
                className="input mono"
                value={button.url}
                placeholder="https://discord.gg/..."
                spellCheck="false"
                onChange={(event) => onUpdate(button.id, { url: event.target.value })}
              />
            </div>

            <div className="field-grid">
              <div className="field">
                <div className="field__label">
                  <label htmlFor={`button-emoji-${button.id}`}>Emoji</label>
                </div>
                <input
                  id={`button-emoji-${button.id}`}
                  className="input mono"
                  value={button.emoji}
                  placeholder="😀 or <:name:id>"
                  onChange={(event) => onUpdate(button.id, { emoji: event.target.value })}
                />
              </div>
              <label className="checkbox-row checkbox-row--end">
                <input
                  type="checkbox"
                  checked={button.disabled}
                  onChange={(event) => onUpdate(button.id, { disabled: event.target.checked })}
                />
                Disabled
              </label>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="btn btn--ghost btn--sm"
        onClick={onAdd}
        disabled={buttons.length >= limit}
      >
        <Plus size={14} /> Add button
      </button>
    </div>
  )
}
