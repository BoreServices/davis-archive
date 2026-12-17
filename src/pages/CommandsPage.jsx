import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CommandsHeader from '../components/commands/CommandsHeader'
import CategorySidebar from '../components/commands/CategorySidebar'
import CommandSearch from '../components/commands/CommandSearch'
import CommandList from '../components/commands/CommandList'
import CommandsLoading from '../components/commands/CommandsLoading'
import CommandsError from '../components/commands/CommandsError'
import PermissionFilter from '../components/commands/PermissionFilter'
import { useCommands } from '../hooks/useCommands'
import { permissionLabel } from '../services/commandsApi'
import '../styles/commands.css'

const matchesQuery = (command, query) => {
  if (!query) return true
  if (command.name.toLowerCase().includes(query)) return true
  if (command.description?.toLowerCase().includes(query)) return true
  if (command.aliases?.some((alias) => alias.toLowerCase().includes(query))) {
    return true
  }
  if (command.usage?.toLowerCase().includes(query)) return true

  const inSubcommands = (subcommands) =>
    subcommands?.some(
      (subcommand) =>
        subcommand.name.toLowerCase().includes(query) ||
        subcommand.description?.toLowerCase().includes(query) ||
        inSubcommands(subcommand.subcommands),
    )

  return Boolean(inSubcommands(command.subcommands))
}

export default function CommandsPage() {
  const { status, data, error, retry } = useCommands()
  const [type, setType] = useState('slash')
  const [categoryId, setCategoryId] = useState(null)
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [selectedPermissions, setSelectedPermissions] = useState([])
  const [selectedRoles, setSelectedRoles] = useState([])
  const [noPermissions, setNoPermissions] = useState(false)
  const [permissionsOpen, setPermissionsOpen] = useState(false)
  const searchRef = useRef(null)

  const commands = data?.commands ?? []
  const categories = data?.categories ?? []

  const categoriesById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  )

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    document.title = 'Commands — Expel'
    return () => {
      document.title = "Expel — Discord's Premier All-in-One App"
    }
  }, [])

  // Keep a valid category selected for the active command type.
  useEffect(() => {
    if (status !== 'success') return
    const available = categories.filter((category) => category.counts[type] > 0)
    if (!available.some((category) => category.id === categoryId)) {
      setCategoryId(available[0]?.id ?? null)
      setExpandedId(null)
    }
  }, [status, categories, type, categoryId])

  // "/" focuses search unless the user is already typing somewhere.
  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)

      if (event.key === '/' && !typing) {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') {
        setPermissionsOpen(false)
        setQuery('')
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const filterCount =
    selectedPermissions.length + selectedRoles.length + (noPermissions ? 1 : 0)

  const normalizedQuery = query.trim().toLowerCase()
  const searching = normalizedQuery.length > 0
  const hasPermissionFilters = filterCount > 0

  const filteredCommands = useMemo(() => {
    let pool = commands.filter((command) => command.type === type)

    if (noPermissions) {
      pool = pool.filter((command) => command.permissions.length === 0)
    } else if (selectedPermissions.length > 0) {
      pool = pool.filter((command) =>
        selectedPermissions.every((permission) =>
          command.permissions.includes(permission),
        ),
      )
    }

    if (selectedRoles.length > 0) {
      pool = pool.filter((command) =>
        selectedRoles.every((role) => command.roles.includes(role)),
      )
    }

    if (searching) {
      return pool
        .filter((command) => matchesQuery(command, normalizedQuery))
        .sort((a, b) => a.name.localeCompare(b.name))
    }

    if (!categoryId) return []
    return pool.filter((command) => command.categoryId === categoryId)
  }, [
    commands,
    type,
    noPermissions,
    selectedPermissions,
    selectedRoles,
    searching,
    normalizedQuery,
    categoryId,
  ])

  const togglePermission = useCallback((id) => {
    setNoPermissions(false)
    setSelectedPermissions((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
    setExpandedId(null)
  }, [])

  const toggleRole = useCallback((id) => {
    setSelectedRoles((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
    setExpandedId(null)
  }, [])

  const toggleNoPermissions = useCallback(() => {
    setNoPermissions((current) => !current)
    setSelectedPermissions([])
    setSelectedRoles([])
    setExpandedId(null)
  }, [])

  const clearFilters = useCallback(() => {
    setSelectedPermissions([])
    setSelectedRoles([])
    setNoPermissions(false)
    setExpandedId(null)
  }, [])

  const resetAll = useCallback(() => {
    clearFilters()
    setQuery('')
  }, [clearFilters])

  const activeFilterChips = [
    ...(noPermissions ? [{ id: 'none', label: 'No permissions' }] : []),
    ...selectedPermissions.map((id) => ({
      id: `permission:${id}`,
      label: permissionLabel(id),
    })),
    ...selectedRoles.map((id) => ({
      id: `role:${id}`,
      label: permissionLabel(id),
    })),
  ]

  const selectedCategory = categoriesById.get(categoryId) ?? null
  const success = status === 'success'

  return (
    <>
      <Navbar />
      <main className="commands-page">
        <div className="commands-shell">
          <CommandsHeader />

          <div className="commands-layout">
            <CategorySidebar
              type={type}
              onTypeChange={(nextType) => {
                setType(nextType)
                setExpandedId(null)
              }}
              categories={categories}
              selectedId={categoryId}
              onSelect={(id) => {
                setCategoryId(id)
                setQuery('')
                setExpandedId(null)
              }}
              loading={status === 'loading'}
              unavailable={status === 'error' || status === 'unconfigured'}
            />

            <section className="commands-main" aria-label="Commands">
              {success && (
                <>
                  <div className="commands-toolbar">
                    <CommandSearch
                      value={query}
                      onChange={(value) => {
                        setQuery(value)
                        setExpandedId(null)
                      }}
                      onClear={() => setQuery('')}
                      inputRef={searchRef}
                      count={data.counts[type] ?? 0}
                      type={type}
                      filterCount={filterCount}
                      permissionsOpen={permissionsOpen}
                      onTogglePermissions={() => setPermissionsOpen((open) => !open)}
                    />

                    {permissionsOpen && (
                      <>
                        <button
                          type="button"
                          className="perm-backdrop"
                          aria-label="Close permission filters"
                          onClick={() => setPermissionsOpen(false)}
                        />
                        <PermissionFilter
                          permissions={data.permissions}
                          roles={data.roles}
                          selectedPermissions={selectedPermissions}
                          selectedRoles={selectedRoles}
                          noPermissions={noPermissions}
                          onTogglePermission={togglePermission}
                          onToggleRole={toggleRole}
                          onToggleNoPermissions={toggleNoPermissions}
                          onClear={clearFilters}
                          onClose={() => setPermissionsOpen(false)}
                        />
                      </>
                    )}
                  </div>

                  {hasPermissionFilters && (
                    <div className="active-filters">
                      {activeFilterChips.map((chip) => (
                        <span key={chip.id} className="active-filters__chip">
                          {chip.label}
                          <button
                            type="button"
                            aria-label={`Remove ${chip.label} filter`}
                            onClick={() => {
                              if (chip.id === 'none') return toggleNoPermissions()
                              const [kind, id] = chip.id.split(':')
                              if (kind === 'role') return toggleRole(id)
                              return togglePermission(id)
                            }}
                          >
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                      <button
                        type="button"
                        className="active-filters__clear"
                        onClick={clearFilters}
                      >
                        Clear all
                      </button>
                    </div>
                  )}
                </>
              )}

              {status === 'loading' && <CommandsLoading />}

              {(status === 'error' || status === 'unconfigured') && (
                <CommandsError kind={status} message={error} onRetry={retry} />
              )}

              {success && (
                <CommandList
                  category={selectedCategory}
                  commands={filteredCommands}
                  searching={searching}
                  query={query.trim()}
                  expandedId={expandedId}
                  onToggle={(id) =>
                    setExpandedId((current) => (current === id ? null : id))
                  }
                  onResetFilters={resetAll}
                  hasFilters={hasPermissionFilters}
                  type={type}
                  categoriesById={categoriesById}
                />
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
