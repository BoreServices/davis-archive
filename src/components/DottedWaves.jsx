/**
 * Very low-contrast dotted sine ribbons used as section decoration,
 * echoing the blueprint-like waves in the reference design.
 */
export default function DottedWaves({ className = '', flip = false, opacity = 1 }) {
  const ribbons = [
    { y: 40, amp: 34, freq: 0.0125, phase: 0.4, gap: 7 },
    { y: 104, amp: 46, freq: 0.0102, phase: 2.1, gap: 9 },
    { y: 178, amp: 38, freq: 0.014, phase: 4.0, gap: 8 },
  ]

  return (
    <div
      className={`waves ${className}`}
      style={{ opacity, transform: `translateX(-50%)${flip ? ' scaleY(-1)' : ''}` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 240" fill="none" preserveAspectRatio="none">
        <defs>
          <linearGradient id="waveFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0e3a49" stopOpacity="0" />
            <stop offset="25%" stopColor="#2b6579" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#3d7f95" stopOpacity="0.7" />
            <stop offset="75%" stopColor="#2b6579" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0e3a49" stopOpacity="0" />
          </linearGradient>
          <pattern id="dotPattern" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="url(#waveFade)" />
          </pattern>
        </defs>
        {ribbons.map((ribbon, index) => {
          const points = []
          for (let x = 0; x <= 1440; x += 12) {
            const y =
              ribbon.y +
              Math.sin(x * ribbon.freq + ribbon.phase) * ribbon.amp +
              Math.sin(x * ribbon.freq * 2.7 + ribbon.phase) * 10
            points.push(`${x},${y.toFixed(1)}`)
          }
          return (
            <polyline
              key={index}
              points={points.join(' ')}
              stroke="url(#waveFade)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeDasharray={`0.1 ${ribbon.gap}`}
              opacity={0.75 - index * 0.12}
            />
          )
        })}
      </svg>
    </div>
  )
}
