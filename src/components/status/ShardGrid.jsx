import ShardCard from './ShardCard'

function placeholders(total) {
  return Array.from({ length: total }, (_, id) => ({
    id,
    status: 'unknown',
    latency: null,
    guilds: null,
    members: null,
  }))
}

export default function ShardGrid({ shards, totalShards }) {
  const total = Number(totalShards ?? 0)
  const list = shards ?? (total ? placeholders(total) : [])
  const online = (shards ?? []).filter((shard) => shard.status === 'operational').length

  return (
    <section className="shards" aria-labelledby="shards-title">
      <div className="shards__head">
        <h2 id="shards-title">Shards</h2>
        {shards?.length ? (
          <span className="shards__meta">
            {online} of {shards.length} operational
          </span>
        ) : null}
      </div>

      {list.length === 0 ? (
        <div className="shards__empty">
          <p>Shard data will appear once Expel&apos;s gateway sessions start.</p>
        </div>
      ) : (
        <div className="shards__grid">
          {list.map((shard) => (
            <ShardCard key={shard.id} shard={shard} />
          ))}
        </div>
      )}
    </section>
  )
}
