import { getCategoryIcon } from './icons'

function groupCategories(categories) {
  const groups = new Map()
  for (const category of categories) {
    const key = category.group ?? ''
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(category)
  }
  return [...groups.entries()].map(([name, items]) => ({ name, items }))
}

export default function CategorySidebar({
  type,
  onTypeChange,
  categories,
  selectedId,
  onSelect,
  loading,
  unavailable = false,
}) {
  const visible = categories.filter((category) => category.counts[type] > 0)
  const groups = groupCategories(visible)

  return (
    <aside className="cat-sidebar" aria-label="Command categories">
      <div className="seg" role="group" aria-label="Command type">
        {['slash', 'prefix'].map((option) => (
          <button
            key={option}
            type="button"
            className={`seg__option ${type === option ? 'is-active' : ''}`}
            aria-pressed={type === option}
            onClick={() => onTypeChange(option)}
          >
            {option === 'slash' ? 'Slash' : 'Prefix'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="cat-list cat-list--loading" aria-hidden="true">
          {Array.from({ length: 7 }).map((_, index) => (
            <span key={index} className="skeleton skeleton--cat" />
          ))}
        </div>
      ) : unavailable ? (
        <p className="cat-list__empty">
          Categories unavailable until the command API responds.
        </p>
      ) : (
        <nav className="cat-list">
          {groups.length === 0 && (
            <p className="cat-list__empty">No {type} categories published yet.</p>
          )}

          {groups.map((group) => (
            <div key={group.name || 'all'} className="cat-group">
              {group.name && <p className="cat-group__label">{group.name}</p>}
              {group.items.map((category) => {
                const Icon = getCategoryIcon(category)
                const active = category.id === selectedId
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={`cat-item ${active ? 'is-active' : ''}`}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => onSelect(category.id)}
                  >
                    <Icon size={15} strokeWidth={2} className="cat-item__icon" />
                    <span className="cat-item__name">{category.name}</span>
                    <span className="cat-item__count">{category.counts[type]}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
      )}
    </aside>
  )
}
