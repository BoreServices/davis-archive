import { useState } from 'react'
import { Check, ChevronDown, Copy } from 'lucide-react'
import { permissionLabel } from '../../services/commandsApi'

function Chips({ items, tone = 'default' }) {
  return (
    <div className={`cmd-chips cmd-chips--${tone}`}>
      {items.map((item) => (
        <span key={item} className="cmd-chip">
          {permissionLabel(item)}
        </span>
      ))}
    </div>
  )
}

function OptionRows({ options }) {
  if (!options?.length) return null
  return (
    <ul className="cmd-options">
      {options.map((option) => (
        <li key={option.id} className="cmd-option">
          <code>{option.name}</code>
          {option.type && <span className="cmd-option__type">{option.type}</span>}
          {option.required && <span className="cmd-option__required">required</span>}
          {option.description && <span>{option.description}</span>}
          {option.choices?.length > 0 && (
            <span className="cmd-option__choices">
              choices: {option.choices.join(', ')}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

function SubcommandNode({ subcommand, parentName, depth }) {
  const [open, setOpen] = useState(false)
  const children = subcommand.subcommands ?? []
  const hasChildren = children.length > 0
  const label = parentName ? `${parentName} ${subcommand.name}` : subcommand.name

  return (
    <li className="sub-item">
      <div className="sub-row">
        <div className="sub-row__main">
          <code className="sub-row__name">
            {depth === 0 && <span className="sub-row__slash">/</span>}
            {label}
          </code>
          {subcommand.description && (
            <span className="sub-row__desc">{subcommand.description}</span>
          )}
          {subcommand.usage && subcommand.usage !== label && (
            <code className="sub-row__usage">{subcommand.usage}</code>
          )}
          <OptionRows options={subcommand.options} />
        </div>
        {hasChildren && (
          <button
            type="button"
            className="sub-row__toggle"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span>
              {children.length} subcommand{children.length === 1 ? '' : 's'}
            </span>
            <ChevronDown
              size={14}
              strokeWidth={2.2}
              className={`sub-row__chevron ${open ? 'is-open' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {hasChildren && open && (
        <ul className="sub-list sub-list--nested">
          {children.map((child) => (
            <SubcommandNode
              key={child.id}
              subcommand={child}
              parentName={subcommand.name}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function SubcommandTree({ subcommands, parentName = null }) {
  if (!subcommands?.length) return null
  return (
    <ul className="sub-list">
      {subcommands.map((subcommand) => (
        <SubcommandNode
          key={subcommand.id}
          subcommand={subcommand}
          parentName={parentName}
          depth={0}
        />
      ))}
    </ul>
  )
}

export default function CommandDetails({ command }) {
  const [copied, setCopied] = useState(false)
  const rawUsage = command.usage || command.name
  const usage =
    command.type === 'slash' && !rawUsage.startsWith('/')
      ? `/${rawUsage}`
      : rawUsage
  const example =
    command.example && command.example.replace(/^\//, '') !== rawUsage.replace(/^\//, '')
      ? command.example
      : null

  const copyUsage = async () => {
    try {
      await navigator.clipboard.writeText(usage)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="command-details">
      {command.description && (
        <p className="command-details__description">{command.description}</p>
      )}

      <div className="cmd-section">
        <h4>Usage</h4>
        <div className="cmd-usage">
          <code>{usage}</code>
          <button
            type="button"
            className="cmd-usage__copy"
            onClick={copyUsage}
            aria-label={copied ? 'Copied' : 'Copy usage'}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
          </button>
        </div>
      </div>

      {example && (
        <div className="cmd-section">
          <h4>Example</h4>
          <div className="cmd-usage">
            <code>{example}</code>
          </div>
        </div>
      )}

      {command.aliases?.length > 0 && (
        <div className="cmd-section">
          <h4>Aliases</h4>
          <div className="cmd-chips">
            {command.aliases.map((alias) => (
              <span key={alias} className="cmd-chip cmd-chip--mono">
                {alias}
              </span>
            ))}
          </div>
        </div>
      )}

      {command.subcommands?.length > 0 && (
        <div className="cmd-section">
          <h4>
            Subcommands
            <span className="cmd-section__count">{command.subcommands.length}</span>
          </h4>
          <SubcommandTree
            subcommands={command.subcommands}
            parentName={command.name}
          />
        </div>
      )}

      {command.options?.length > 0 && (
        <div className="cmd-section">
          <h4>Parameters</h4>
          <OptionRows options={command.options} />
        </div>
      )}

      {command.permissions?.length > 0 && (
        <div className="cmd-section">
          <h4>Required permissions</h4>
          <Chips items={command.permissions} tone="accent" />
        </div>
      )}

      {command.botPermissions?.length > 0 && (
        <div className="cmd-section">
          <h4>Bot permissions</h4>
          <Chips items={command.botPermissions} />
        </div>
      )}

      {command.roles?.length > 0 && (
        <div className="cmd-section">
          <h4>Available roles</h4>
          <Chips items={command.roles} />
        </div>
      )}
    </div>
  )
}
