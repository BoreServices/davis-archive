import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { LIMITS } from '../../services/embedConfig'

function Counter({ value, max }) {
  return (
    <span className={`field-counter ${value.length > max ? 'is-over' : ''}`}>
      {value.length}/{max}
    </span>
  )
}

export default function FieldsEditor({ fields, onAdd, onUpdate, onRemove, onMove }) {
  return (
    <div className="editor-form" id="panel-fields" role="tabpanel" aria-labelledby="tab-fields">
      {fields.length === 0 && (
        <div className="editor-empty">
          <p>Fields give a message its structure. Add up to 25.</p>
        </div>
      )}

      <div className="field-list">
        {fields.map((field, index) => (
          <div className="field-card" key={field.id}>
            <div className="field-card__head">
              <span className="field-card__index">Field {index + 1}</span>
              <div className="icon-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onMove(field.id, -1)}
                  disabled={index === 0}
                  aria-label={`Move field ${index + 1} up`}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onMove(field.id, 1)}
                  disabled={index === fields.length - 1}
                  aria-label={`Move field ${index + 1} down`}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  onClick={() => onRemove(field.id)}
                  aria-label={`Remove field ${index + 1}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            <div className="field">
              <div className="field__label">
                <label htmlFor={`field-name-${field.id}`}>Name</label>
                <Counter value={field.name} max={LIMITS.fieldName} />
              </div>
              <input
                id={`field-name-${field.id}`}
                className="input mono"
                value={field.name}
                placeholder="Rules"
                onChange={(event) => onUpdate(field.id, { name: event.target.value })}
              />
            </div>

            <div className="field">
              <div className="field__label">
                <label htmlFor={`field-value-${field.id}`}>Value</label>
                <Counter value={field.value} max={LIMITS.fieldValue} />
              </div>
              <textarea
                id={`field-value-${field.id}`}
                className="input textarea mono"
                rows={2}
                value={field.value}
                placeholder="Be kind and read the channel list."
                onChange={(event) => onUpdate(field.id, { value: event.target.value })}
              />
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={field.inline}
                onChange={(event) => onUpdate(field.id, { inline: event.target.checked })}
              />
              Inline
            </label>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="btn btn--ghost btn--sm"
        onClick={onAdd}
        disabled={fields.length >= LIMITS.fields}
      >
        <Plus size={14} /> Add field
      </button>
    </div>
  )
}
