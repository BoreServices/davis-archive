import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import FeatureShowcase, { useAutoCycle } from './FeatureShowcase'
import { heroFeatures } from '../data/features'
import { links } from '../data/links'
import { useMediaQuery, usePrefersReducedMotion } from '../hooks/useReveal'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export default function Hero() {
  const pinned = useMediaQuery('(min-width: 1024px)')
  const reduced = usePrefersReducedMotion()
  const pinRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const autoIndex = useAutoCycle(heroFeatures.length, !pinned || reduced, 2800)

  useEffect(() => {
    if (!pinned || reduced) {
      setProgress(0)
      return undefined
    }

    let frame = 0
    const update = () => {
      frame = 0
      const el = pinRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      if (travel <= 0) return
      setProgress(clamp(-rect.top / travel, 0, 1))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pinned, reduced])

  const active =
    pinned && !reduced ? progress * (heroFeatures.length - 1) : autoIndex
  const nearest = Math.min(
    heroFeatures.length - 1,
    Math.max(0, Math.round(active)),
  )

  return (
    <section
      id="top"
      ref={pinRef}
      className={`hero ${pinned && !reduced ? 'hero--pinned' : ''}`}
      style={{ '--hero-progress': progress }}
    >
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__grid-lines" aria-hidden="true" />

      <div className="hero__sticky">
        <div className="container hero__inner">
          <div className="hero__copy">
            <div className="hero__badge">
              <span className="hero__badge-dot" />
              All-in-one Discord app
              <Sparkles size={13} strokeWidth={2.2} />
            </div>

            <h1 className="hero__title">
              <span className="hero__brand">
                <img
                  className="hero__brand-icon"
                  src="/expel-icon.png"
                  alt="Expel icon"
                  width="44"
                  height="44"
                />
                <span className="gradient-text">Expel</span>
              </span>{' '}
              is Discord&apos;s premier <span className="hero__nowrap">all-in-one</span> app
            </h1>

            <p className="hero__description">
              Meet the leading bot for management and engagement. Built to elevate
              your community&apos;s experience, streamline server management, and
              provide you access to premium resources for every necessity.
            </p>

            <div className="hero__actions">
              <a
                className="btn btn--primary btn--lg"
                href={links.invite}
                target="_blank"
                rel="noreferrer noopener"
              >
                Invite
                <ArrowRight size={16} strokeWidth={2.4} />
              </a>
              <Link className="btn btn--ghost btn--lg" to="/commands">
                Commands
              </Link>
            </div>

            <div className="hero__foot">
              <div className="hero__progress" aria-hidden="true">
                <span
                  style={{ transform: `scaleX(${pinned && !reduced ? progress : 0})` }}
                />
              </div>
              <p className="hero__hint">
                {pinned && !reduced ? (
                  <>
                    Scroll to explore
                    <span className="hero__hint-current">
                      {String(nearest + 1).padStart(2, '0')} / 0{heroFeatures.length}
                    </span>
                  </>
                ) : (
                  <>Six core modules, one bot</>
                )}
              </p>
            </div>
          </div>

          <div className="hero__showcase">
            <FeatureShowcase
              features={heroFeatures}
              active={active}
              auto={!pinned || reduced}
              reduced={reduced}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
