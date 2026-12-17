import { useState } from 'react'
import { Eye, ExternalLink } from 'lucide-react'
import Markdown from './Markdown'
import PreviewImage from './PreviewImage'
import { isValidHex, normalizeHex } from '../../services/embedConfig'

const MESSAGE_TIME = 'Today at 2:16 PM'

function ContainerButtons({ buttons }) {
  if (!buttons.length) return null
  return (
    <div className="dc-buttons dc-buttons--v2">
      {buttons.map((button, index) => (
        <button
          type="button"
          className={`dc-button ${button.disabled ? 'is-disabled' : ''}`}
          key={button.id ?? index}
          disabled={button.disabled}
          tabIndex={-1}
        >
          {button.emoji?.trim() && <span className="dc-button__emoji">{button.emoji}</span>}
          <span>{button.label || 'Button'}</span>
          <ExternalLink size={11} />
        </button>
      ))}
    </div>
  )
}

function Gallery({ urls }) {
  const list = urls.filter(Boolean)
  if (!list.length) return null
  return (
    <div className={`dc-gallery dc-gallery--${Math.min(list.length, 3)}`}>
      {list.map((url, index) => (
        <PreviewImage
          key={`${url}-${index}`}
          src={url}
          className="dc-gallery__item"
          alt={`Gallery image ${index + 1}`}
        />
      ))}
    </div>
  )
}

export default function ComponentsPreview({ config }) {
  const [revealed, setRevealed] = useState(false)
  const { v2, content } = config
  const accent = isValidHex(v2.accentColor) ? normalizeHex(v2.accentColor) : null
  const items = v2.components ?? []

  return (
    <div className="dc-message">
      <img className="dc-avatar" src="/expel-icon.png" alt="Expel" width="40" height="40" />
      <div className="dc-message__body">
        <div className="dc-message__head">
          <span className="dc-username">Expel</span>
          <span className="dc-app-badge">APP</span>
          <span className="dc-time">{MESSAGE_TIME}</span>
        </div>

        {content.trim() && (
          <div className="dc-content">
            <Markdown text={content} />
          </div>
        )}

        {items.length > 0 && (
          <div
            className={`dc-container ${v2.spoiler ? 'is-spoiler' : ''} ${
              v2.spoiler && !revealed ? 'is-hidden' : ''
            }`}
            style={accent ? { borderLeftColor: accent } : undefined}
          >
            {items.map((component) => {
              switch (component.type) {
                case 'text':
                  return (
                    <div className="dc-container__item" key={component.id}>
                      <Markdown text={component.content} />
                    </div>
                  )
                case 'section':
                  return (
                    <div className="dc-container__item dc-section" key={component.id}>
                      <div className="dc-section__text">
                        {(component.texts ?? []).map((text, index) => (
                          <Markdown text={text} key={index} />
                        ))}
                      </div>
                      {component.thumbnail?.trim() && (
                        <PreviewImage
                          src={component.thumbnail}
                          className="dc-section__thumb"
                          alt="Section thumbnail"
                        />
                      )}
                    </div>
                  )
                case 'thumbnail':
                  return (
                    <div className="dc-container__item dc-section" key={component.id}>
                      <div className="dc-section__text" />
                      <PreviewImage
                        src={component.url}
                        className="dc-section__thumb"
                        alt="Thumbnail"
                      />
                    </div>
                  )
                case 'gallery':
                  return (
                    <div className="dc-container__item" key={component.id}>
                      <Gallery urls={component.urls ?? []} />
                    </div>
                  )
                case 'separator':
                  return (
                    <div
                      className={`dc-container__item dc-separator ${
                        component.large ? 'is-large' : ''
                      } ${component.divider ? '' : 'is-open'}`}
                      key={component.id}
                      role="separator"
                    />
                  )
                case 'timestamp':
                  return (
                    <div className="dc-container__item dc-small" key={component.id}>
                      2026-12-17 14:16 UTC
                    </div>
                  )
                case 'actionRow':
                  return (
                    <div className="dc-container__item" key={component.id}>
                      <ContainerButtons buttons={component.buttons ?? []} />
                    </div>
                  )
                default:
                  return null
              }
            })}

            {v2.spoiler && !revealed && (
              <button
                type="button"
                className="dc-spoiler-reveal"
                onClick={() => setRevealed(true)}
                aria-label="Reveal spoiler container"
              >
                <Eye size={14} /> Reveal spoiler
              </button>
            )}
          </div>
        )}

        {!items.length && !content.trim() && (
          <div className="dc-placeholder">Your message preview appears here.</div>
        )}
      </div>
    </div>
  )
}
