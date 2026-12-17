import { Plug } from 'lucide-react'
import { integrations } from '../data/integrations'
import { useReveal } from '../hooks/useReveal'
import DottedWaves from './DottedWaves'

function BrandMark({ id }) {
  if (id === 'spotify') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10.4" fill="currentColor" />
        <g stroke="#0a0a0a" strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M7.1 9.4c3.4-1.05 6.6-.7 9.6 1" />
          <path d="M7.6 12.1c2.8-.8 5.4-.5 7.9.9" />
          <path d="M8 14.6c2.2-.6 4.3-.3 6.3.8" />
        </g>
      </svg>
    )
  }

  if (id === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="1.6" y="4.8" width="20.8" height="14.4" rx="4.6" fill="currentColor" />
        <path d="M10.1 8.8 15.9 12l-5.8 3.2V8.8Z" fill="#0a0a0a" />
      </svg>
    )
  }

  if (id === 'twitch') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4.6 2.4h16v10.2l-4.6 4.6h-4.2l-3.2 3.2h-2.6v-3.2H2.4V6.4l2.2-4Z"
          fill="currentColor"
        />
        <g stroke="#0a0a0a" strokeWidth="1.7" strokeLinecap="round">
          <path d="M10.4 7.4v5.2" />
          <path d="M15 7.4v5.2" />
        </g>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g fill="currentColor">
        <rect x="1.8" y="12" width="1.7" height="5.2" rx="0.85" />
        <rect x="5.1" y="9.4" width="1.7" height="7.8" rx="0.85" />
        <rect x="8.4" y="10.6" width="1.7" height="6.6" rx="0.85" />
        <rect x="11.7" y="6.4" width="1.7" height="10.8" rx="0.85" />
        <rect x="15" y="8.6" width="1.7" height="8.6" rx="0.85" />
        <path d="M18.4 10.2c.6-.5 1.4-.8 2.2-.8 1.9 0 3.4 1.5 3.4 3.4s-1.5 3.4-3.4 3.4h-2.2v-6Z" />
      </g>
    </svg>
  )
}

function HighlightedText({ text, highlights, accent }) {
  const pattern = new RegExp(
    `(${highlights.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'g',
  )
  const parts = text.split(pattern)

  return (
    <>
      {parts.map((part, index) =>
        highlights.includes(part) ? (
          <span key={index} style={{ color: accent }}>
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}

export default function Integrations() {
  const headRef = useReveal()

  return (
    <section className="section integrations" id="integrations">
      <DottedWaves className="integrations__waves" flip opacity={0.4} />

      <div className="container">
        <div className="section-head integrations__head reveal" ref={headRef}>
          <span className="integrations__badge">
            <Plug size={20} strokeWidth={2.1} />
            <span className="integrations__badge-ring" aria-hidden="true" />
          </span>
          <h2>Integrations with your favorite Platforms</h2>
          <p>
            Effortlessly track, view, search, play, notify updates and more from many
            platforms.
          </p>
        </div>

        <div className="integrations__grid">
          {integrations.map((integration, index) => (
            <IntegrationCard
              key={integration.id}
              integration={integration}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function IntegrationCard({ integration, index }) {
  const ref = useReveal()

  return (
    <article
      className="integration-card reveal"
      ref={ref}
      style={{
        '--accent': integration.accent,
        '--accent-soft': integration.accentSoft,
        '--reveal-delay': `${index * 80}ms`,
      }}
    >
      <div className="integration-card__top">
        <span className="integration-card__icon">
          <BrandMark id={integration.id} />
        </span>
        <h3>{integration.name}</h3>
      </div>
      <p className="integration-card__description">
        <HighlightedText
          text={integration.description}
          highlights={integration.highlights}
          accent={integration.accent}
        />
      </p>
      <span className="integration-card__rule" aria-hidden="true" />
      <span className="integration-card__status">
        <span className="integration-card__dot" />
        Available in Expel
      </span>
    </article>
  )
}
