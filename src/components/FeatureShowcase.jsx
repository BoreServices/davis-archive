import { useEffect, useMemo, useState } from 'react'
import { Music2, Shield, BarChart3, Hammer, Settings2, Volume2 } from 'lucide-react'

const iconMap = {
  speaker: Volume2,
  chart: BarChart3,
  hammer: Hammer,
  music: Music2,
  shield: Shield,
  settings: Settings2,
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/**
 * Scroll-linked feature stack.
 *
 * `active` is a fractional index: 0.5 means "halfway between the first and
 * second feature". Every card is positioned relative to that value, so the
 * whole stack moves as a single continuous wheel instead of switching frames.
 */
export default function FeatureShowcase({
  features,
  active,
  auto = false,
  reduced = false,
}) {
  const nearest = clamp(Math.round(active), 0, features.length - 1)
  const current = features[nearest]

  const cards = useMemo(
    () =>
      features.map((feature, index) => {
        const distance = index - active
        const magnitude = Math.abs(distance)
        const direction = index % 2 === 0 ? -1 : 1
        const drift = (active % 2) * 6

        return {
          feature,
          visible: magnitude < 2.4,
          style: {
            opacity: clamp(1 - magnitude * 0.42, 0, 1),
            transform: `translate3d(calc(${direction * 34 + drift}px + ${distance * 6}px), ${
              distance * 108
            }px, 0) scale(${clamp(1 - magnitude * 0.085, 0.72, 1)})`,
            filter: magnitude > 1.25 ? `blur(${clamp((magnitude - 1.2) * 4, 0, 3)}px)` : 'none',
            zIndex: Math.round(20 - magnitude * 10),
          },
          isActive: magnitude < 0.5,
        }
      }),
    [active, features],
  )

  const visibleCards = cards.filter((card) => card.visible)

  return (
    <div
      className={`showcase ${auto ? 'showcase--auto' : ''} ${
        reduced ? 'showcase--reduced' : ''
      }`}
      aria-label="Expel features showcase"
    >
      <div className="showcase__glow" aria-hidden="true" />
      <div
        className="showcase__orbit"
        aria-hidden="true"
        style={{ transform: `rotate(${active * 22}deg)` }}
      >
        <span />
        <span />
      </div>

      <div className="showcase__frame" aria-hidden="true">
        <span className="showcase__corner showcase__corner--tl" />
        <span className="showcase__corner showcase__corner--tr" />
        <span className="showcase__corner showcase__corner--bl" />
        <span className="showcase__corner showcase__corner--br" />
      </div>

      <div className="showcase__stack">
        {visibleCards.map(({ feature, style, isActive }) => {
          const Icon = iconMap[feature.icon] ?? Settings2
          return (
            <div
              key={feature.id}
              className={`feature-pill ${isActive ? 'is-active' : ''}`}
              style={style}
              aria-hidden={!isActive}
            >
              <span className="feature-pill__icon">
                <Icon size={18} strokeWidth={2.1} />
              </span>
              <span className="feature-pill__label">{feature.label}</span>
              {isActive && <span className="feature-pill__glow" aria-hidden="true" />}
            </div>
          )
        })}
      </div>

      <div className="showcase__meta" aria-live="polite">
        <div className="showcase__meta-text">
          <p key={current.id} className="showcase__blurb">
            {current.blurb}
          </p>
        </div>
        <div className="showcase__ticks" aria-hidden="true">
          {features.map((feature, index) => (
            <span
              key={feature.id}
              className={`showcase__tick ${index === nearest ? 'is-active' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Auto-cycling variant used when the pinned scroll experience is not shown. */
export function useAutoCycle(length, enabled, interval = 2600) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!enabled) return undefined
    const timer = setInterval(() => {
      setIndex((value) => (value + 1) % length)
    }, interval)
    return () => clearInterval(timer)
  }, [enabled, interval, length])

  return index
}
