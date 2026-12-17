import { useId, useState } from 'react'
import { AlertCircle, Info, Loader2 } from 'lucide-react'
import { useGuildLookup } from '../../hooks/useGuildLookup'

const STATUS_LABEL = {
  operational: 'Operational',
  degraded: 'Degraded',
  offline: 'Offline',
  unknown: 'Unknown',
}

export default function GuildShardLookup() {
  const { value, onChange, submit, ...lookup } = useGuildLookup()
  const [tipOpen, setTipOpen] = useState(false)
  const inputId = useId()
  const tipId = useId()

  const busy = lookup.status === 'loading'
  const result = lookup.status === 'success' ? lookup.result : null
  const resultLevel = result?.status ?? (result?.online === false ? 'offline' : 'unknown')

  return (
    <div className="lookup">
      <label className="sr-only" htmlFor={inputId}>
        Discord server ID
      </label>
      <div className={`lookup__field ${lookup.status === 'error' ? 'has-error' : ''}`}>
        <span className="lookup__prefix" aria-hidden="true">
          ID
        </span>
        <input
          id={inputId}
          className="lookup__input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck="false"
          placeholder="Paste your server ID"
          value={value}
          aria-invalid={lookup.status === 'error'}
          aria-describedby={lookup.status === 'error' ? `${inputId}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              setTipOpen(false)
              submit()
            }
          }}
          onBlur={() => setTipOpen(false)}
        />
        {busy && <Loader2 className="lookup__spinner" size={15} aria-hidden="true" />}
        <button
          type="button"
          className="lookup__info"
          aria-label="Where do I find my Discord server ID?"
          aria-describedby={tipId}
          aria-expanded={tipOpen}
          onClick={() => setTipOpen((open) => !open)}
        >
          <Info size={15} />
        </button>
        <div
          id={tipId}
          role="tooltip"
          className={`lookup__tip ${tipOpen ? 'is-open' : ''}`}
        >
          Enable Discord Developer Mode, then right-click your server and choose
          <strong> Copy Server ID</strong>.
        </div>
      </div>

      {lookup.status === 'error' && (
        <p className="lookup__message lookup__message--error" id={`${inputId}-error`}>
          <AlertCircle size={13} aria-hidden="true" />
          {lookup.error}
        </p>
      )}

      {busy && (
        <p className="lookup__message" role="status">
          Looking up shard…
        </p>
      )}

      {result && (
        <p className="lookup__message lookup__message--result" role="status">
          <span className={`dot dot--${resultLevel}`} aria-hidden="true" />
          <span className="lookup__shard">Shard {result.shardId}</span>
          <span className="lookup__state">{STATUS_LABEL[resultLevel]}</span>
          {result.latency !== null && (
            <span className="lookup__latency">{Math.round(result.latency)}ms</span>
          )}
        </p>
      )}
    </div>
  )
}
