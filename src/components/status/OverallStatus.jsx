import { RotateCw } from 'lucide-react'
import { OVERALL_STATES, formatAgo } from '../../services/statusApi'

function segmentsFor(status, shards) {
  const total = Number(status?.totalShards ?? shards?.length ?? 0)
  if (!total || total < 0) return []
  const byId = new Map((shards ?? []).map((shard) => [shard.id, shard]))
  return Array.from({ length: Math.min(total, 256) }, (_, index) => {
    const shard = byId.get(index)
    return {
      id: index,
      level: shard?.status ?? 'unknown',
    }
  })
}

export default function OverallStatus({
  status,
  shards,
  refreshing,
  lastUpdated,
  now,
  onRefresh,
}) {
  const state = OVERALL_STATES[status?.status] ?? OVERALL_STATES.initializing
  const segments = segmentsFor(status, shards)
  const total = Number(status?.totalShards ?? shards?.length ?? segments.length)
  const updated = formatAgo(lastUpdated, now)
  const online = Number(status?.onlineShards ?? NaN)

  return (
    <section className={`overall overall--${state.tone}`} aria-labelledby="overall-title">
      <div className="overall__top">
        <div>
          <p className="overall__eyebrow">Current status</p>
          <h2 id="overall-title" className="overall__title">
            {state.sentence}
          </h2>
        </div>
        <div className="overall__meta">
          <span className="overall__updated" aria-live="polite">
            {updated ? `Updated ${updated}` : 'Awaiting first update'}
          </span>
          <button
            type="button"
            className="overall__refresh"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label={refreshing ? 'Refreshing status' : 'Refresh status'}
            title="Refresh status"
          >
            <RotateCw size={14} className={refreshing ? 'is-spinning' : ''} />
          </button>
        </div>
      </div>

      <div
        className="overall__bar"
        role="img"
        aria-label={
          segments.length
            ? `${online || 0} of ${total} shards operational`
            : 'Shard health unavailable'
        }
      >
        {segments.length === 0 && <span className="overall__segment overall__segment--unknown" />}
        {segments.map((segment) => (
          <span
            key={segment.id}
            className={`overall__segment overall__segment--${segment.level}`}
            title={`Shard ${segment.id} · ${segment.level}`}
          />
        ))}
      </div>

      <div className="overall__range">
        <span>Shard 0</span>
        <span className="overall__count">
          {Number.isFinite(online) && total ? `${online} / ${total} online` : ''}
        </span>
        <span>{total ? `Shard ${total - 1}` : '—'}</span>
      </div>
    </section>
  )
}
