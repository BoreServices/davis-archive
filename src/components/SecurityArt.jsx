import { useId } from 'react'

/**
 * Blueprint-style security illustrations. Each variant gets its own glyph so
 * no card repeats the same artwork.
 */
export default function SecurityArt({ variant }) {
  const uid = useId().replace(/:/g, '')
  const stroke = `url(#edge-${uid})`
  const shieldFill = `url(#shieldFill-${uid})`
  const glow = `url(#glow-${uid})`

  return (
    <svg
      className="security-art"
      viewBox="0 0 360 280"
      role="img"
      aria-label="Security illustration"
    >
      <defs>
        <linearGradient id={`edge-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8e4ff" />
          <stop offset="55%" stopColor="#5aa7c9" />
          <stop offset="100%" stopColor="#2c657d" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`shieldFill-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#1d3a48" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#0c161c" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#5fbce6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#5fbce6" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`grid-${uid}`}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r="1" fill="#ffffff" opacity="0.16" />
        </pattern>
      </defs>

      {/* ambient light */}
      <ellipse cx="180" cy="150" rx="150" ry="118" fill={glow} />

      {/* dotted grid patch */}
      <rect x="52" y="36" width="256" height="212" fill={`url(#grid-${uid})`} opacity="0.5" />

      {/* blueprint frame */}
      <g stroke="#9cb8c5" strokeWidth="1" opacity="0.32">
        <line x1="180" y1="18" x2="180" y2="52" strokeDasharray="2 5" />
        <line x1="180" y1="240" x2="180" y2="268" strokeDasharray="2 5" />
        <line x1="46" y1="146" x2="84" y2="146" strokeDasharray="2 5" />
        <line x1="276" y1="146" x2="314" y2="146" strokeDasharray="2 5" />
        <rect
          x="86"
          y="50"
          width="188"
          height="194"
          rx="10"
          strokeDasharray="3 6"
          stroke="#7d9daa"
          fill="none"
        />
      </g>
      <g stroke="#bcd6e1" strokeWidth="1.4" opacity="0.6" strokeLinecap="round">
        {[
          [86, 50, 1, 1],
          [274, 50, -1, 1],
          [86, 244, 1, -1],
          [274, 244, -1, -1],
        ].map(([x, y, sx, sy], index) => (
          <g key={index}>
            <line x1={x} y1={y} x2={x + 14 * sx} y2={y} />
            <line x1={x} y1={y} x2={x} y2={y + 14 * sy} />
          </g>
        ))}
      </g>

      {/* shield body shared by every variant */}
      <path
        d="M180 62 L246 88 V148 C246 194 217 219 180 233 C143 219 114 194 114 148 V88 Z"
        fill={shieldFill}
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M180 76 L232 96 V148 C232 184 208 204 180 216 C152 204 128 184 128 148 V96 Z"
        fill="none"
        stroke={stroke}
        strokeWidth="1"
        opacity="0.35"
      />

      <SecurityGlyph variant={variant} stroke={stroke} uid={uid} />
    </svg>
  )
}

function SecurityGlyph({ variant, stroke, uid }) {
  if (variant === 'permissions') {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* keyhole */}
        <circle cx="180" cy="128" r="13" fill="none" stroke={stroke} strokeWidth="2.4" />
        <path d="M180 138 L180 164" stroke={stroke} strokeWidth="5" />
        <path d="M174 154 L186 154" stroke={stroke} strokeWidth="3" />
        {/* permission chips being revoked */}
        <g opacity="0.85">
          <rect x="74" y="96" width="30" height="18" rx="5" fill="#0e1a20" stroke={stroke} strokeWidth="1.2" />
          <path d="M82 105 L88 111 M88 105 L82 111" stroke="#7fd4f5" strokeWidth="1.4" />
          <rect x="258" y="118" width="30" height="18" rx="5" fill="#0e1a20" stroke={stroke} strokeWidth="1.2" />
          <path d="M266 127 L272 133 M272 127 L266 133" stroke="#7fd4f5" strokeWidth="1.4" />
        </g>
        <g stroke={stroke} strokeWidth="1.2" opacity="0.5" strokeDasharray="2 3">
          <line x1="106" y1="105" x2="158" y2="120" />
          <line x1="256" y1="127" x2="202" y2="133" />
        </g>
      </g>
    )
  }

  if (variant === 'antinuke') {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* radiation core */}
        <circle cx="180" cy="142" r="9" fill="none" stroke={stroke} strokeWidth="2" />
        <g stroke={stroke} strokeWidth="2" opacity="0.9">
          <path d="M180 130 L180 112" />
          <path d="M189 147 L205 157" />
          <path d="M171 147 L155 157" />
        </g>
        {/* containment arcs */}
        <g fill="none" stroke={stroke} strokeWidth="1.4" opacity="0.55">
          <circle cx="180" cy="142" r="26" strokeDasharray="4 6" />
          <circle cx="180" cy="142" r="36" strokeDasharray="2 8" opacity="0.5" />
        </g>
        {/* strike-through */}
        <line x1="146" y1="172" x2="214" y2="112" stroke="#bde8f8" strokeWidth="2.4" />
        <circle cx="146" cy="172" r="3" fill="#bde8f8" />
        <circle cx="214" cy="112" r="3" fill="#bde8f8" />
      </g>
    )
  }

  if (variant === 'raid') {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* blocked gate */}
        <rect x="150" y="118" width="60" height="46" rx="7" fill="#0e1a20" stroke={stroke} strokeWidth="1.8" />
        <g stroke={stroke} strokeWidth="1.6" opacity="0.8">
          <line x1="165" y1="122" x2="165" y2="160" />
          <line x1="180" y1="122" x2="180" y2="160" />
          <line x1="195" y1="122" x2="195" y2="160" />
        </g>
        {/* incoming accounts */}
        <g fill="none" stroke={stroke} strokeWidth="1.4" opacity="0.75">
          <circle cx="104" cy="128" r="6" />
          <path d="M94 146 C94 139 100 135 104 135 C108 135 114 139 114 146" />
          <circle cx="116" cy="154" r="5" />
          <path d="M108 170 C108 164 112 161 116 161 C120 161 124 164 124 170" />
        </g>
        <g stroke="#bde8f8" strokeWidth="2" opacity="0.95">
          <line x1="112" y1="140" x2="140" y2="140" />
          <path d="M134 134 L140 140 L134 146" />
        </g>
        <g stroke="#8ec3d8" strokeWidth="1.2" opacity="0.4" strokeDasharray="2 4">
          <line x1="234" y1="128" x2="256" y2="128" />
          <line x1="234" y1="140" x2="262" y2="140" />
          <line x1="234" y1="152" x2="252" y2="152" />
        </g>
      </g>
    )
  }

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* permission list */}
      <g stroke={stroke} strokeWidth="1.6" opacity="0.85">
        <rect x="146" y="110" width="74" height="10" rx="3" fill="none" />
        <rect x="146" y="128" width="74" height="10" rx="3" fill="none" />
        <rect x="146" y="146" width="52" height="10" rx="3" fill="none" />
        <path d="M152 115 L155 118 L161 112" stroke="#a8e4ff" strokeWidth="1.6" />
        <path d="M152 133 L155 136 L161 130" stroke="#a8e4ff" strokeWidth="1.6" />
      </g>
      {/* magnifier */}
      <circle cx="196" cy="160" r="24" fill="rgba(8,16,20,0.55)" stroke={stroke} strokeWidth="2.2" />
      <line x1="213" y1="178" x2="228" y2="193" stroke={stroke} strokeWidth="4" />
      <path d="M186 160 L193 167 L207 151" stroke="#bde8f8" strokeWidth="2.2" />
      <g stroke={stroke} strokeWidth="1" opacity="0.35">
        <circle cx="196" cy="160" r="31" strokeDasharray="2 6" fill="none" />
      </g>
    </g>
  )
}
