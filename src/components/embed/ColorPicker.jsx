import { useId } from 'react'
import { Pipette } from 'lucide-react'
import { COLOR_PRESETS, isValidHex, normalizeHex } from '../../services/embedConfig'

export default function ColorPicker({ value, onChange, label = 'Colour' }) {
  const id = useId()
  const valid = isValidHex(value)
  const color = valid ? normalizeHex(value) : '#5865f2'

  return (
    <div className="color-picker">
      <div className="color-picker__row">
        <label className="color-picker__swatch" style={{ background: valid ? color : '#27272b' }}>
          <Pipette size={14} aria-hidden="true" />
          <input
            type="color"
            value={color}
            aria-label={`${label} picker`}
            onChange={(event) => onChange(event.target.value)}
          />
        </label>
        <input
          id={id}
          className="input mono"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="#5865f2"
          spellCheck="false"
          aria-label={`${label} hex code`}
        />
      </div>
      <div className="color-picker__presets" role="group" aria-label="Preset colours">
        {COLOR_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`color-dot ${normalizeHex(value, '') === preset ? 'is-active' : ''}`}
            style={{ background: preset }}
            aria-label={`Use ${preset}`}
            aria-pressed={normalizeHex(value, '') === preset}
            onClick={() => onChange(preset)}
          />
        ))}
      </div>
    </div>
  )
}
