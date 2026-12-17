import { Activity, Gauge, Server, Users } from 'lucide-react'
import MetricCard from './MetricCard'
import {
  formatAgoLong,
  formatCount,
  formatLatency,
} from '../../services/statusApi'

export default function StatusMetrics({ status, now }) {
  const total = status?.totalShards
  const online = status?.onlineShards
  const restart = formatAgoLong(status?.lastRestart, now)

  const latencySub =
    status?.fastestLatency !== null &&
    status?.fastestLatency !== undefined &&
    status?.slowestLatency !== null &&
    status?.slowestLatency !== undefined
      ? `${formatLatency(status.fastestLatency)} fastest, ${formatLatency(
          status.slowestLatency,
        )} slowest`
      : 'gateway latency unavailable'

  return (
    <section className="metrics" aria-label="Bot statistics">
      <MetricCard
        icon={Server}
        label="Servers"
        value={formatCount(status?.guilds)}
        subtitle={total ? `across ${formatCount(total)} shards` : 'shard count unavailable'}
      />
      <MetricCard
        icon={Users}
        label="Members"
        value={formatCount(status?.members)}
        subtitle="across all servers"
      />
      <MetricCard
        icon={Activity}
        label="Shards online"
        value={online === null || online === undefined || !total ? 'N/A' : formatCount(online)}
        suffix={total ? ` / ${formatCount(total)}` : ''}
        subtitle={restart ? `last restart ${restart} ago` : 'last restart unavailable'}
      />
      <MetricCard
        icon={Gauge}
        label="Latency"
        value={formatLatency(status?.averageLatency)}
        subtitle={latencySub}
      />
    </section>
  )
}
