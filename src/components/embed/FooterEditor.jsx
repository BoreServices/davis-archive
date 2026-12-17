import { Info } from 'lucide-react'
import { LIMITS, isValidUrl } from '../../services/embedConfig'

function Counter({ value, max }) {
  return (
    <span className={`field-counter ${value.length > max ? 'is-over' : ''}`}>
      {value.length}/{max}
    </span>
  )
}

export default function FooterEditor({ classic, update }) {
  return (
    <div className="editor-form" id="panel-footer" role="tabpanel" aria-labelledby="tab-footer">
      <div className="field">
        <div className="field__label">
          <label htmlFor="embed-footer-text">Footer text</label>
          <Counter value={classic.footerText} max={LIMITS.footer} />
        </div>
        <input
          id="embed-footer-text"
          className="input mono"
          value={classic.footerText}
          placeholder="Thanks for being here."
          onChange={(event) => update('footerText', event.target.value)}
        />
      </div>

      <div className="field">
        <div className="field__label">
          <label htmlFor="embed-footer-icon">Footer icon</label>
          {isValidUrl(classic.footerIcon) && <span className="field-valid">ready</span>}
        </div>
        <input
          id="embed-footer-icon"
          className="input mono"
          value={classic.footerIcon}
          placeholder="https://cdn.example.com/icon.png"
          spellCheck="false"
          onChange={(event) => update('footerIcon', event.target.value)}
        />
        <p className="field-hint">
          <Info size={12} aria-hidden="true" />
          The script parser accepts a footer icon but the current EmbedBuilder
          does not render it.
        </p>
      </div>
    </div>
  )
}
