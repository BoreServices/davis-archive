import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import CommandDetails from './CommandDetails'

export default function CommandCard({
  command,
  expanded,
  onToggle,
  showCategory,
  categoryName,
}) {
  const [mounted, setMounted] = useState(expanded)
  const [closing, setClosing] = useState(false)

  const hasDetails = Boolean(
    command.description ||
      command.usage ||
      command.example ||
      command.aliases?.length ||
      command.subcommands?.length ||
      command.options?.length ||
      command.permissions?.length ||
      command.botPermissions?.length ||
      command.roles?.length,
  )

  useEffect(() => {
    if (expanded) {
      setMounted(true)
      setClosing(false)
      return undefined
    }
    if (!mounted) return undefined
    setClosing(true)
    const timer = setTimeout(() => {
      setMounted(false)
      setClosing(false)
    }, 220)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded])

  const subCount = command.subcommands?.length ?? 0

  return (
    <article
      className={`cmd-card ${expanded ? 'is-expanded' : ''} ${
        closing ? 'is-closing' : ''
      }`}
    >
      <button
        type="button"
        className="cmd-card__head"
        onClick={() => hasDetails && onToggle(command.id)}
        aria-expanded={expanded}
        aria-controls={`command-${command.id}`}
        disabled={!hasDetails}
      >
        <span className="cmd-card__title">
          <code className="cmd-card__name">
            {command.type === 'slash' && <span aria-hidden="true">/</span>}
            {command.name}
          </code>
          {showCategory && categoryName && (
            <span className="cmd-card__category">{categoryName}</span>
          )}
        </span>

        <span className="cmd-card__right">
          {subCount > 0 && (
            <span className="cmd-card__meta">
              {subCount} subcommand{subCount === 1 ? '' : 's'}
            </span>
          )}
          {hasDetails && (
            <ChevronDown
              size={15}
              strokeWidth={2.2}
              className="cmd-card__chevron"
              aria-hidden="true"
            />
          )}
        </span>
      </button>

      {mounted && (
        <div
          id={`command-${command.id}`}
          className={`cmd-card__details ${closing ? 'is-closing' : 'is-open'}`}
        >
          <div className="cmd-card__details-inner">
            <CommandDetails command={command} />
          </div>
        </div>
      )}
    </article>
  )
}
