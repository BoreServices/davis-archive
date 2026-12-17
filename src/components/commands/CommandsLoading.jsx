export default function CommandsLoading() {
  return (
    <div className="commands-loading" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading commands…</span>

      <div className="commands-loading__head">
        <span className="skeleton skeleton--tile" />
        <div className="commands-loading__head-text">
          <span className="skeleton skeleton--line skeleton--w40" />
          <span className="skeleton skeleton--line skeleton--w70" />
        </div>
      </div>

      <div className="commands-loading__rows">
        {Array.from({ length: 8 }).map((_, index) => (
          <span key={index} className="skeleton skeleton--row" />
        ))}
      </div>
    </div>
  )
}
