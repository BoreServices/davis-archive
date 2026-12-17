import { Database, SignalHigh, Users } from 'lucide-react'
import { formatCount, formatLatency } from '../../services/statusApi'

const LABEL = {
  operational: 'Operational',
  degraded: 'Degraded',
  offline: 'Offline',
  unknown: 'Unknown',
}

export default function ShardCard({ shard }) {
  const level = shard.status ?? 'unknown'
  const offline = level === 'offline'
  const latency = offline ? 'Offline' : formatLatency(shard.latency)

  return (
    <article className={`shard shard--${level}`}>
      <div className="shard__top">
        <h3 className="shard__name">Shard {shard.id}</h3>
        <span
          className={`dot dot--${level}`}
          title={LABEL[level]}
          aria-label={LABEL[level]}
          role="img"
        />
      </div>
      <div className="shard__stats">
        <span className="shard__stat" title="Gateway latency">
          <SignalHigh size={14} strokeWidth={2} aria-hidden="true" />
          {latency}
        </span>
        <span className="shard__stat shard__stat--right" title="Servers">
          <Database size={14} strokeWidth={2} aria-hidden="true" />
          {formatCount(shard.guilds)}
        </span>
        <span className="shard__stat" title="Members">
          <Users size={14} strokeWidth={2} aria-hidden="true" />
          {formatCount(shard.members)}
        </span>
      </div>
    </article>
  )
}
