import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import EditorTabs from './EditorTabs'
import GeneralEditor from './GeneralEditor'
import AuthorEditor from './AuthorEditor'
import FieldsEditor from './FieldsEditor'
import FooterEditor from './FooterEditor'
import ButtonsEditor from './ButtonsEditor'
import ComponentsV2Editor from './ComponentsV2Editor'
import { LIMITS } from '../../services/embedConfig'

export default function EditorPanel({ builder, onReset }) {
  const [tab, setTab] = useState('general')
  const { config } = builder

  const updateClassic = builder.updateClassic
  const isV2 = config.mode === 'v2'

  return (
    <section className="panel editor-panel" aria-labelledby="editor-title">
      <div className="panel__head panel__head--editor">
        <div>
          <h2 id="editor-title">Editor</h2>
          <p>The familiar box with a coloured edge.</p>
        </div>
        <div className="editor-head__actions">
          <div className="mode-toggle" role="group" aria-label="Embed mode">
            <button
              type="button"
              className={!isV2 ? 'is-active' : ''}
              aria-pressed={!isV2}
              onClick={() => builder.setMode('classic')}
            >
              Classic
            </button>
            <button
              type="button"
              className={isV2 ? 'is-active' : ''}
              aria-pressed={isV2}
              onClick={() => builder.setMode('v2')}
            >
              Components V2
            </button>
          </div>
          <button type="button" className="start-over" onClick={onReset}>
            <RotateCcw size={13} />
            Start over
          </button>
        </div>
      </div>

      <div className="editor-content">
        <div className="field">
          <div className="field__label">
            <label htmlFor="message-content">
              {isV2 ? 'Message text' : 'Message above the embed'}
            </label>
            <span
              className={`field-counter ${
                config.content.length > LIMITS.content ? 'is-over' : ''
              }`}
            >
              {config.content.length}/{LIMITS.content}
            </span>
          </div>
          <textarea
            id="message-content"
            className="input textarea mono"
            rows={2}
            value={config.content}
            placeholder={
              isV2
                ? 'Optional. Text that sits above the container.'
                : 'Optional. Plain text that sits on top.'
            }
            onChange={(event) => builder.setContent(event.target.value)}
          />
        </div>

        {isV2 ? (
          <ComponentsV2Editor
            v2={config.v2}
            classic={config.classic}
            updateV2={builder.updateV2}
            addComponent={builder.addComponent}
            updateComponent={builder.updateComponent}
            removeComponent={builder.removeComponent}
            moveComponent={builder.moveComponent}
            updateRowButton={builder.updateRowButton}
            addRowButton={builder.addRowButton}
            removeRowButton={builder.removeRowButton}
            importClassic={builder.importClassic}
          />
        ) : (
          <>
            <EditorTabs
              active={tab}
              onChange={setTab}
              counts={{
                fields: config.classic.fields.length || null,
                buttons: config.classic.buttons.length || null,
              }}
            />
            {tab === 'general' && (
              <GeneralEditor classic={config.classic} update={updateClassic} />
            )}
            {tab === 'author' && (
              <AuthorEditor classic={config.classic} update={updateClassic} />
            )}
            {tab === 'fields' && (
              <FieldsEditor
                fields={config.classic.fields}
                onAdd={builder.addField}
                onUpdate={builder.updateField}
                onRemove={builder.removeField}
                onMove={builder.moveField}
              />
            )}
            {tab === 'footer' && (
              <FooterEditor classic={config.classic} update={updateClassic} />
            )}
            {tab === 'buttons' && (
              <ButtonsEditor
                buttons={config.classic.buttons}
                onAdd={builder.addButton}
                onUpdate={builder.updateButton}
                onRemove={builder.removeButton}
              />
            )}
          </>
        )}
      </div>
    </section>
  )
}
