import ClassicPreview from './ClassicPreview'
import ComponentsPreview from './ComponentsPreview'

export default function LivePreview({ config }) {
  return (
    <section className="panel preview-panel" aria-labelledby="preview-title">
      <div className="panel__head">
        <div>
          <h2 id="preview-title">Live preview</h2>
          <p>Variables show example values</p>
        </div>
        <span className="chip">{config.mode === 'v2' ? 'Components V2' : 'Classic'}</span>
      </div>
      <div className="preview-stage">
        {config.mode === 'v2' ? (
          <ComponentsPreview config={config} />
        ) : (
          <ClassicPreview config={config} />
        )}
      </div>
    </section>
  )
}
