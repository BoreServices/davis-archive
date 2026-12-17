import { ChevronDown, ChevronUp, Search, Shield, X } from 'lucide-react'

export default function CommandSearch({
  value,
  onChange,
  onClear,
  inputRef,
  count,
  type,
  filterCount,
  permissionsOpen,
  onTogglePermissions,
}) {
  const placeholder = `Search ${count.toLocaleString()} ${type} commands`

  return (
    <div className="command-search">
      <div className="command-search__field">
        <Search size={16} strokeWidth={2} className="command-search__icon" />
        <input
          ref={inputRef}
          type="text"
          role="searchbox"
          className="command-search__input"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              onClear()
            }
          }}
          aria-label="Search commands"
          autoComplete="off"
          spellCheck="false"
        />
        {value ? (
          <button
            type="button"
            className="command-search__clear"
            onClick={onClear}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        ) : (
          <kbd className="command-search__kbd" aria-hidden="true">
            /
          </kbd>
        )}
      </div>

      <button
        type="button"
        className={`perm-trigger ${filterCount > 0 ? 'is-active' : ''}`}
        onClick={onTogglePermissions}
        aria-label="Filter by permissions"
        title="Filter by permissions"
        aria-expanded={permissionsOpen}
        aria-haspopup="dialog"
      >
        <Shield size={15} strokeWidth={2} />
        <span>Permissions</span>
        {filterCount > 0 && (
          <span className="perm-trigger__badge">{filterCount}</span>
        )}
        {permissionsOpen ? (
          <ChevronUp size={14} className="perm-trigger__chevron" />
        ) : (
          <ChevronDown size={14} className="perm-trigger__chevron" />
        )}
      </button>
    </div>
  )
}
