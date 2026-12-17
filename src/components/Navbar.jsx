import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { links } from '../data/links'

const placeholderItems = ['Docs']

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [toast, setToast] = useState(false)
  const toastTimer = useRef(null)
  const navRef = useRef(null)
  const location = useLocation()
  const onCommands = location.pathname.startsWith('/commands')
  const onEmbed = location.pathname.startsWith('/embed')
  const onStatus = location.pathname.startsWith('/status')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    const onClick = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const showSoon = () => {
    setOpen(false)
    setToast(true)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(false), 2400)
  }

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="nav__pill" ref={navRef}>
        <Link
          to="/"
          className="nav__brand"
          aria-label="Expel — home"
          onClick={() => setOpen(false)}
        >
          <img src="/expel-icon.png" alt="" width="26" height="26" />
          <span>Expel</span>
        </Link>

        <nav className="nav__links" aria-label="Primary">
          <Link
            to="/commands"
            className={`nav__link ${onCommands ? 'is-active' : ''}`}
            aria-current={onCommands ? 'page' : undefined}
          >
            Commands
          </Link>
          <Link
            to="/embed"
            className={`nav__link ${onEmbed ? 'is-active' : ''}`}
            aria-current={onEmbed ? 'page' : undefined}
          >
            Embed
          </Link>
          {placeholderItems.map((label) => (
            <button
              key={label}
              type="button"
              className="nav__link nav__link--soon"
              onClick={showSoon}
              title={`${label} is coming soon`}
              aria-label={`${label} — coming soon`}
            >
              {label}
              <span className="nav__soon-dot" aria-hidden="true" />
            </button>
          ))}
          <Link
            to="/status"
            className={`nav__link ${onStatus ? 'is-active' : ''}`}
            aria-current={onStatus ? 'page' : undefined}
          >
            Status
          </Link>
        </nav>

        <a
          className="nav__cta"
          href={links.invite}
          target="_blank"
          rel="noreferrer noopener"
        >
          Invite
        </a>

        <button
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>

        <div
          id="mobile-menu"
          className={`nav__mobile ${open ? 'is-open' : ''}`}
          hidden={!open}
        >
          <Link to="/commands" className="nav__mobile-link">
            Commands
          </Link>
          <Link to="/embed" className="nav__mobile-link">
            Embed
          </Link>
          {placeholderItems.map((label) => (
            <button
              key={label}
              type="button"
              className="nav__mobile-link nav__link--soon"
              onClick={showSoon}
            >
              {label}
              <span className="nav__soon-label">soon</span>
            </button>
          ))}
          <Link to="/status" className="nav__mobile-link">
            Status
          </Link>
          <a
            className="btn btn--primary nav__mobile-cta"
            href={links.invite}
            target="_blank"
            rel="noreferrer noopener"
          >
            Invite Expel
          </a>
        </div>
      </div>

      <div
        className={`nav__toast ${toast ? 'is-visible' : ''}`}
        role="status"
        aria-live="polite"
      >
        Docs is on the way. Explore the commands, build an embed, or check the status.
      </div>
    </header>
  )
}
