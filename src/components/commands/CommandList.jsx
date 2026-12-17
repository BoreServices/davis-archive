import { SearchX } from 'lucide-react'
import CommandCard from './CommandCard'
import { getCategoryIcon } from './icons'

export default function CommandList({
  category,
  commands,
  searching,
  query,
  expandedId,
  onToggle,
  onResetFilters,
  hasFilters,
  type,
  categoriesById,
}) {
  if (!category && !searching) {
    return (
      <div className="commands-empty">
        <span className="commands-empty__icon">
          <SearchX size={20} />
        </span>
        <h3>No categories published</h3>
        <p>
          The command API is reachable, but it did not return any categories for
          this command type.
        </p>
      </div>
    )
  }

  const Icon = searching ? SearchX : getCategoryIcon(category)
  const title = searching ? 'Search results' : category.name
  const description = searching
    ? `${commands.length} ${type} command${commands.length === 1 ? '' : 's'}${
        query ? ` matching “${query}”` : ''
      }${hasFilters ? ' with the selected filters' : ''}.`
    : category.description

  return (
    <>
      <div className="commands-content__head">
        <span className="commands-content__icon">
          <Icon size={17} strokeWidth={2} />
        </span>
        <div className="commands-content__title">
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {!searching && (
          <span className="commands-content__count">
            {commands.length} command{commands.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {commands.length === 0 ? (
        <div className="commands-empty">
          <span className="commands-empty__icon">
            <SearchX size={20} />
          </span>
          <h3>No commands match</h3>
          <p>
            {query
              ? `Nothing matched “${query}”. Try a different name, description or alias.`
              : 'Nothing matches the selected filters. Try removing a permission filter.'}
          </p>
          {(query || hasFilters) && (
            <button type="button" className="btn btn--ghost" onClick={onResetFilters}>
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="cmd-list">
          {commands.map((command) => (
            <CommandCard
              key={command.id}
              command={command}
              expanded={expandedId === command.id}
              onToggle={onToggle}
              showCategory={searching}
              categoryName={categoriesById.get(command.categoryId)?.name}
            />
          ))}
        </div>
      )}
    </>
  )
}
