import { useState } from 'react'
import { BadgeCheck, Users } from 'lucide-react'
import { useCommunities } from '../hooks/useCommunities'
import { useReveal } from '../hooks/useReveal'

const numberFormat = new Intl.NumberFormat('en-US')

function ServerIcon({ community }) {
  const [broken, setBroken] = useState(false)
  const showImage = community.icon && !broken

  return (
    <span
      className="server-icon"
      style={{
        '--icon-hue': community.hue,
        background: `radial-gradient(120% 120% at 30% 15%, hsl(${community.hue} 48% 38%), hsl(${community.hue} 42% 14%))`,
      }}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          src={community.icon}
          alt=""
          loading="lazy"
          onError={() => setBroken(true)}
        />
      ) : (
        community.initials
      )}
    </span>
  )
}

function badgeTone(hue) {
  if (hue < 45 || hue > 320) return 'pink'
  if (hue < 170) return 'green'
  return 'blue'
}

function VerifiedBadge({ hue }) {
  return (
    <BadgeCheck
      className={`server-badge server-badge--${badgeTone(hue)}`}
      size={15}
      strokeWidth={2.4}
      aria-label="Verified community"
      role="img"
    />
  )
}

function MarqueeItem({ community }) {
  return (
    <div className="server-card">
      <ServerIcon community={community} />
      <span className="server-card__text">
        <span className="server-card__name">
          {community.name}
          {community.verified && <VerifiedBadge hue={community.hue} />}
        </span>
        <span className="server-card__meta">
          {numberFormat.format(community.members)} members
        </span>
      </span>
    </div>
  )
}

export default function CommunityStats() {
  const ref = useReveal()
  const { phase, guilds, totals } = useCommunities()
  const loading = phase === 'loading'
  const items = loading
    ? Array.from({ length: 7 }, (_, index) => ({ id: `skeleton-${index}` }))
    : guilds

  return (
    <section className="section stats stats--showcase" id="communities">
      <div className="container">
        <div className="stats__head reveal" ref={ref}>
          {totals?.members && totals?.guilds ? (
            <h2 className="stats__proof">
              Powering <strong>{numberFormat.format(totals.members)}</strong> users
              across <strong>{numberFormat.format(totals.guilds)}</strong> communities
            </h2>
          ) : (
            <h2 className="stats__proof">
              <Users size={14} aria-hidden="true" /> Powering communities across
              Discord
            </h2>
          )}
        </div>

        {phase === 'error' ? (
          <p className="stats__unavailable">
            The live community showcase is unavailable right now.
          </p>
        ) : phase === 'success' && !items.length ? (
          <p className="stats__unavailable">
            No communities to show yet. Expel is still warming up.
          </p>
        ) : (
          <div className="marquee reveal" aria-label="Communities powered by Expel">
            <div className="marquee__track">
              {[0, 1].map((copy) => (
                <div
                  className="marquee__group"
                  key={copy}
                  aria-hidden={copy === 1 ? 'true' : undefined}
                >
                  {items.map((community) =>
                    loading ? (
                      <div className="server-card server-card--skeleton" key={community.id}>
                        <span className="server-icon" />
                        <span className="server-card__text">
                          <span className="skeleton-line skeleton-line--name" />
                          <span className="skeleton-line skeleton-line--meta" />
                        </span>
                      </div>
                    ) : (
                      <MarqueeItem
                        community={community}
                        key={`${copy}-${community.id}`}
                      />
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
