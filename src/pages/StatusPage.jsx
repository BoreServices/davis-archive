import { useEffect } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import StatusHeader from '../components/status/StatusHeader'
import OverallStatus from '../components/status/OverallStatus'
import StatusMetrics from '../components/status/StatusMetrics'
import ShardGrid from '../components/status/ShardGrid'
import StatusSkeleton from '../components/status/StatusSkeleton'
import StatusError from '../components/status/StatusError'
import { useStatus } from '../hooks/useStatus'
import { useNow } from '../hooks/useNow'
import '../styles/status.css'

export default function StatusPage() {
  const { phase, status, shards, error, refreshing, lastUpdated, refresh, retry } =
    useStatus()
  const now = useNow(1000)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    document.title = 'Status — Expel'
    return () => {
      document.title = "Expel — Discord's Premier All-in-One App"
    }
  }, [])

  return (
    <>
      <Navbar />
      <main className="status-page">
        <div className="status-shell">
          <StatusHeader />

          {phase === 'loading' && <StatusSkeleton />}

          {(phase === 'error' || phase === 'unconfigured') && (
            <StatusError
              message={error}
              onRetry={retry}
              configuration={phase === 'unconfigured'}
            />
          )}

          {(phase === 'success' || phase === 'partial') && status && (
            <div className="status-body">
              <OverallStatus
                status={status}
                shards={shards}
                refreshing={refreshing}
                lastUpdated={lastUpdated}
                now={now}
                onRefresh={refresh}
              />

              <StatusMetrics status={status} now={now} />

              {phase === 'partial' && (
                <p className="status-note" role="status">
                  Shard details are temporarily unavailable. Overall metrics are
                  still live.
                </p>
              )}

              <ShardGrid
                shards={shards}
                totalShards={status.totalShards}
              />
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
