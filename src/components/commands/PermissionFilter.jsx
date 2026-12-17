import { useEffect, useRef, useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'

function CheckRow({ label, checked, onClick, active, hint }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      className={`perm-row ${active ? 'is-cursor' : ''} ${checked ? 'is-checked' : ''}`}
      onClick={onClick}
      tabIndex={-1}
    >
      <span className="perm-row__box" aria-hidden="true">
        {checked && <Check size={11} strokeWidth={3} />}
      </span>
      <span className="perm-row__label">{label}</span>
      {hint && <span className="perm-row__hint">{hint}</span>}
    </button>
  )
}

export default function PermissionFilter({
  permissions,
  roles,
  selectedPermissions,
  selectedRoles,
  noPermissions,
  onTogglePermission,
  onToggleRole,
  onToggleNoPermissions,
  onClear,
  onClose,
}) {
  const panelRef = useRef(null)
  const [cursor, setCursor] = useState(0)

  const rows = [
    { kind: 'none', id: 'none' },
    ...permissions.map((permission) => ({ kind: 'permission', id: permission.id })),
    ...roles.map((role) => ({ kind: 'role', id: role.id })),
  ]

  useEffect(() => {
    panelRef.current?.focus()

    const onPointerDown = (event) => {
      if (panelRef.current?.contains(event.target)) return
      if (event.target.closest?.('.perm-trigger')) return
      onClose()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [onClose])

  const toggleRow = (row) => {
    if (!row) return
    if (row.kind === 'none') onToggleNoPermissions()
    if (row.kind === 'permission') onTogglePermission(row.id)
    if (row.kind === 'role') onToggleRole(row.id)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setCursor((value) => (value + delta + rows.length) % rows.length)
      return
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      toggleRow(rows[cursor])
    }
  }

  return (
    <div
      className="perm-panel"
      role="dialog"
      aria-label="Filter commands by permissions"
      ref={panelRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <div className="perm-panel__top">
        <button
          type="button"
          className="perm-panel__close"
          onClick={onClose}
          aria-label="Close permission filters"
        >
          <X size={15} />
        </button>
        <CheckRow
          label="No Permissions"
          hint="Commands anyone can use"
          checked={noPermissions}
          onClick={onToggleNoPermissions}
          active={cursor === 0}
        />
      </div>

      <div className="perm-panel__body">
        <section className="perm-col perm-col--permissions">
          <h4>Discord Permissions</h4>
          <div className="perm-col__grid">
            {permissions.map((permission, index) => (
              <CheckRow
                key={permission.id}
                label={permission.name}
                checked={selectedPermissions.includes(permission.id)}
                onClick={() => onTogglePermission(permission.id)}
                active={cursor === index + 1}
              />
            ))}
          </div>
        </section>

        <section className="perm-col perm-col--roles">
          <h4>Roles</h4>
          {roles.length > 0 ? (
            <div className="perm-col__grid">
              {roles.map((role, index) => (
                <CheckRow
                  key={role.id}
                  label={role.name}
                  checked={selectedRoles.includes(role.id)}
                  onClick={() => onToggleRole(role.id)}
                  active={cursor === permissions.length + index + 1}
                />
              ))}
            </div>
          ) : (
            <p className="perm-col__note">
              Role filters are not published by the command API yet.
            </p>
          )}
        </section>
      </div>

      <div className="perm-panel__foot">
        <button
          type="button"
          className="perm-panel__clear"
          onClick={onClear}
          disabled={!noPermissions && selectedPermissions.length === 0 && selectedRoles.length === 0}
        >
          <RotateCcw size={12} />
          Clear All
        </button>
        <div className="perm-panel__hints" aria-hidden="true">
          <span>
            <kbd>↑↓</kbd> Move
          </span>
          <span>
            <kbd>Space</kbd> Choose
          </span>
          <span>
            <kbd>Esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  )
}
