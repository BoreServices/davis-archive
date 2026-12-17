import { ExternalLink } from 'lucide-react'
import Markdown from './Markdown'
import PreviewImage from './PreviewImage'
import { isValidHex, isValidUrl, normalizeHex } from '../../services/embedConfig'

const MESSAGE_TIME = 'Today at 2:16 PM'

function EmbedField({ field }) {
  return (
    <div className="dc-field">
      <div className="dc-field__name">{field.name || 'Field name'}</div>
      <div className="dc-field__value">
        <Markdown text={field.value} />
      </div>
    </div>
  )
}

function Buttons({ buttons }) {
  if (!buttons.length) return null
  return (
    <div className="dc-buttons">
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

export default function ClassicPreview({ config }) {
  const { classic, content } = config
  const fields = (classic.fields ?? []).filter(
    (field) => field.name.trim() || field.value.trim(),
  )
  const buttons = (classic.buttons ?? []).filter(
    (button) => button.label.trim() && button.url.trim(),
  )
  const hasEmbed = Boolean(
    classic.authorName.trim() ||
      classic.title.trim() ||
      classic.description.trim() ||
      fields.length ||
      classic.footerText.trim() ||
      classic.image.trim() ||
      classic.thumbnail.trim() ||
      classic.timestamp,
  )
  const color = isValidHex(classic.color) ? normalizeHex(classic.color) : '#5865f2'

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

        {hasEmbed && (
          <div className="dc-embed" style={{ borderLeftColor: color }}>
            <div className="dc-embed__row">
              <div className="dc-embed__main">
                {classic.authorName.trim() && (
                  <div className="dc-author">
                    {isValidUrl(classic.authorIcon) && (
                      <PreviewImage
                        src={classic.authorIcon}
                        className="dc-author__icon"
                        compact
                      />
                    )}
                    <span>{classic.authorName}</span>
                  </div>
                )}

                {classic.title.trim() && (
                  <div className="dc-embed__title">
                    {isValidUrl(classic.titleUrl) ? (
                      <a href={classic.titleUrl} target="_blank" rel="noreferrer noopener">
                        {classic.title}
                      </a>
                    ) : (
                      classic.title
                    )}
                  </div>
                )}

                {classic.description.trim() && (
                  <div className="dc-embed__description">
                    <Markdown text={classic.description} />
                  </div>
                )}

                {fields.length > 0 && (
                  <div className="dc-fields">
                    {fields.map((field) => (
                      <EmbedField field={field} key={field.id} />
                    ))}
                  </div>
                )}
              </div>

              {isValidUrl(classic.thumbnail) && (
                <PreviewImage
                  src={classic.thumbnail}
                  className="dc-embed__thumb"
                  alt="Embed thumbnail"
                />
              )}
            </div>

            {isValidUrl(classic.image) && (
              <PreviewImage
                src={classic.image}
                className="dc-embed__image"
                alt="Embed image"
              />
            )}

            {(classic.footerText.trim() || classic.timestamp) && (
              <div className="dc-footer">
                {classic.footerText.trim() && <span>{classic.footerText}</span>}
                {classic.footerText.trim() && classic.timestamp && (
                  <span className="dc-footer__dot">•</span>
                )}
                {classic.timestamp && <span>Today at 2:16 PM</span>}
              </div>
            )}
          </div>
        )}

        <Buttons buttons={buttons} />

        {!hasEmbed && !content.trim() && !buttons.length && (
          <div className="dc-placeholder">Your message preview appears here.</div>
        )}
      </div>
    </div>
  )
}
