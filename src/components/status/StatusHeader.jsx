import { Activity } from 'lucide-react'
import GuildShardLookup from './GuildShardLookup'

export default function StatusHeader() {
  return (
    <header className="status-head">
      <div className="status-head__lead">
        <span className="status-head__icon" aria-hidden="true">
          <Activity size={19} strokeWidth={2.2} />
        </span>
        <div>
          <h1>Status</h1>
          <p>Check expel&apos;s status and find your server&apos;s shard.</p>
        </div>
      </div>
      <GuildShardLookup />
    </header>
  )
}
