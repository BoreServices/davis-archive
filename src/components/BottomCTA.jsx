import { links } from '../data/links'
import { useReveal } from '../hooks/useReveal'

export default function BottomCTA() {
  const ref = useReveal()

  return (
    <section className="cta">
      <div className="container">
        <div className="cta__card reveal" ref={ref}>
          <span className="cta__sheen" aria-hidden="true" />
          <p className="cta__eyebrow">Enhance your community&apos;s experience.</p>
          <h2 className="cta__title">Get Expel in your server today.</h2>
          <a
            className="cta__button"
            href={links.invite}
            target="_blank"
            rel="noreferrer noopener"
          >
            Invite
          </a>
        </div>
      </div>
    </section>
  )
}
