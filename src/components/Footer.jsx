import { Link } from 'react-router-dom'
import { links } from '../data/links'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__main">
          <div className="footer__brand">
            <a
              href="#top"
              className="footer__logo"
              onClick={(event) => {
                event.preventDefault()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              <img src="/expel-icon.png" alt="Expel" width="30" height="30" />
              <span>Expel</span>
            </a>
            <p>
              The all-in-one Discord application for management, moderation,
              engagement and community utilities.
            </p>
          </div>

          <nav className="footer__nav" aria-label="Footer">
            <div className="footer__col">
              <h4>Product</h4>
              <Link to="/commands">Commands</Link>
              <a href="#integrations">Integrations</a>
              <a href="#security">Security</a>
            </div>
            <div className="footer__col">
              <h4>Legal</h4>
              <Link to="/terms">Terms of Service</Link>
              <Link to="/privacy">Privacy Policy</Link>
            </div>
            <div className="footer__col">
              <h4>Community</h4>
              <a href={links.support} target="_blank" rel="noreferrer noopener">
                Support Server
              </a>
              <a href={links.invite} target="_blank" rel="noreferrer noopener">
                Invite Expel
              </a>
            </div>
          </nav>
        </div>

        <div className="footer__bottom">
          <span>© {year} Expel. All rights reserved.</span>
          <a href={links.invite} target="_blank" rel="noreferrer noopener">
            Add to Discord
          </a>
        </div>
      </div>
    </footer>
  )
}
