import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  GalleryHorizontalEnd,
  Image,
  MousePointerClick,
  PanelTop,
  Plus,
  SeparatorHorizontal,
  Trash2,
  Type,
} from 'lucide-react'
import ColorPicker from './ColorPicker'
import ComponentEditor from './ComponentEditor'
import {
  COMPONENT_LABEL,
  COMPONENT_MENU,
  classicHasContent,
} from '../../services/embedConfig'

const ICONS = {
  text: Type,
  section: PanelTop,
  thumbnail: Image,
  gallery: GalleryHorizontalEnd,
  separator: SeparatorHorizontal,
  actionRow: MousePointerClick,
  timestamp: ChevronsUpDown,
}

export default function ComponentsV2Editor({
  v2,
  classic,
  updateV2,
  addComponent,
  updateComponent,
  removeComponent,
  moveComponent,
  updateRowButton,
  addRowButton,
  removeRowButton,
  importClassic,
}) {
  return (
    <div className="v2-editor">
      <div className="v2-container">
        <div className="v2-container__head">
          <div>
            <h3>Container</h3>
            <p>
              Expel wraps a Components V2 message in one container. Accent and
              spoiler live here.
            </p>
          </div>
          <span className="chip">{v2.components.length} items</span>
        </div>

        <div className="field">
          <div className="field__label">
            <span>Accent colour</span>
          </div>
          <ColorPicker
            value={v2.accentColor ?? ''}
            onChange={(value) => updateV2('accentColor', value)}
            label="Container accent"
          />
        </div>

        <label className="toggle-row">
          <span className="toggle-row__text">
            <span>
              Spoiler container
              <small>Hides the container until a member reveals it.</small>
            </span>
          </span>
          <input
            type="checkbox"
            className="switch"
            checked={v2.spoiler}
            onChange={(event) => updateV2('spoiler', event.target.checked)}
          />
        </label>
      </div>

      {classicHasContent(classic) && (
        <button type="button" className="btn btn--ghost btn--sm v2-import" onClick={importClassic}>
          Convert the Classic embed into components
        </button>
      )}

      <div className="v2-add">
        <span className="v2-add__label">Add component</span>
        <div className="v2-add__buttons">
          {COMPONENT_MENU.map(({ type, label }) => {
            const Icon = ICONS[type]
            return (
              <button
                key={type}
                type="button"
                className="v2-add__button"
                onClick={() => addComponent(type)}
              >
                <Icon size={14} />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {v2.components.length === 0 ? (
        <div className="editor-empty">
          <p>No components yet. Start with text, then stack what you need.</p>
        </div>
      ) : (
        <div className="component-list">
          {v2.components.map((component, index) => {
            const Icon = ICONS[component.type] ?? PanelTop
            return (
              <div className="component-card" key={component.id}>
                <div className="component-card__head">
                  <span className="component-card__title">
                    <Icon size={14} aria-hidden="true" />
                    {COMPONENT_LABEL[component.type]}
                  </span>
                  <div className="icon-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => moveComponent(component.id, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${COMPONENT_LABEL[component.type]} up`}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => moveComponent(component.id, 1)}
                      disabled={index === v2.components.length - 1}
                      aria-label={`Move ${COMPONENT_LABEL[component.type]} down`}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => removeComponent(component.id)}
                      aria-label={`Remove ${COMPONENT_LABEL[component.type]}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <ComponentEditor
                  component={component}
                  update={(changes) => updateComponent(component.id, changes)}
                  updateButton={(buttonId, changes) =>
                    updateRowButton(component.id, buttonId, changes)
                  }
                  addButton={() => addRowButton(component.id)}
                  removeButton={(buttonId) => removeRowButton(component.id, buttonId)}
                />
              </div>
            )
          })}
        </div>
      )}

      <button
        type="button"
        className="btn btn--ghost btn--sm"
        onClick={() => addComponent('text')}
      >
        <Plus size={14} /> Add text display
      </button>
    </div>
  )
}
