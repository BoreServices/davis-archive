export default function StatusSkeleton() {
  return (
    <div className="status-skeleton" aria-busy="true" aria-label="Loading live status">
      <div className="skeleton skeleton--overall" />
      <div className="status-skeleton__metrics">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="skeleton skeleton--metric" key={index} />
        ))}
      </div>
      <div className="skeleton skeleton__line" />
      <div className="status-skeleton__shards">
        {Array.from({ length: 8 }, (_, index) => (
          <div className="skeleton skeleton--shard" key={index} />
        ))}
      </div>
    </div>
  )
}
