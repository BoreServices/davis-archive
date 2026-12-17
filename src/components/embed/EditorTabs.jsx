export default function EditorTabs({ active, onChange, counts = {} }) {
  const tabs = [
    ['general', 'General'],
    ['author', 'Author'],
    ['fields', 'Fields'],
    ['footer', 'Footer'],
    ['buttons', 'Buttons'],
  ]

  return (
    <div className="seg-tabs" role="tablist" aria-label="Embed sections">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`tab-${id}`}
          aria-selected={active === id}
          aria-controls={`panel-${id}`}
          className={`seg-tabs__tab ${active === id ? 'is-active' : ''}`}
          onClick={() => onChange(id)}
        >
          {label}
          {counts[id] ? <span className="seg-tabs__count">{counts[id]}</span> : null}
        </button>
      ))}
    </div>
  )
}
