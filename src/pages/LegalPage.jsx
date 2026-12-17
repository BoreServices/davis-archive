import { useEffect } from 'react'
import {
  AlertTriangle,
  Ban,
  Bot,
  CalendarDays,
  Database,
  Eye,
  FileText,
  Globe2,
  RefreshCw,
  Server,
  Settings2,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { legalDocs } from '../data/legal'
import '../styles/legal.css'

const ICONS = {
  file: FileText,
  alert: AlertTriangle,
  globe: Globe2,
  bot: Bot,
  ban: Ban,
  shield: ShieldCheck,
  refresh: RefreshCw,
  eye: Eye,
  database: Database,
  settings: Settings2,
  share: Share2,
  trash: Trash2,
  server: Server,
}

const EMAIL = 'bore@egirl.help'

function LegalText({ text }) {
  const parts = text.split(/(bore@egirl\.help)/g)
  return parts.map((part, index) =>
    part === EMAIL ? (
      <a href={`mailto:${EMAIL}`} key={index}>
        {EMAIL}
      </a>
    ) : (
      part
    ),
  )
}

export default function LegalPage({ docKey }) {
  const doc = legalDocs[docKey]
  const HeaderIcon = docKey === 'terms' ? FileText : ShieldCheck

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    document.title = `${doc.title} — Expel`
    return () => {
      document.title = "Expel — Discord's Premier All-in-One App"
    }
  }, [doc.title])

  return (
    <>
      <Navbar />
      <main className="legal-page">
        <div className="legal-shell">
          <header className="legal-head">
            <span className="legal-head__icon" aria-hidden="true">
              <HeaderIcon size={20} strokeWidth={2} />
            </span>
            <p className="legal-head__eyebrow">Legal</p>
            <h1>{doc.title}</h1>
            <p className="legal-head__updated">
              <CalendarDays size={13} aria-hidden="true" />
              {doc.updated}
            </p>
          </header>

          <div className="legal-layout">
            <aside className="legal-aside">
              <div className="legal-toc">
                <p className="legal-toc__title">Contents</p>
                <nav aria-label="On this page">
                  {doc.sections.map((section) => (
                    <a key={section.id} href={`#${section.id}`}>
                      {section.heading}
                    </a>
                  ))}
                </nav>
                <a className="legal-toc__top" href="#top">
                  Back to top
                </a>
              </div>
            </aside>

            <article className="legal-content">
              {doc.sections.map((section) => {
                const Icon = ICONS[section.icon] ?? FileText
                return (
                  <section className="legal-card" id={section.id} key={section.id}>
                    <div className="legal-card__head">
                      <span className="legal-card__icon" aria-hidden="true">
                        <Icon size={16} strokeWidth={2} />
                      </span>
                      <h2>{section.heading}</h2>
                    </div>
                    <div className="legal-card__body">
                      {section.blocks.map((block, blockIndex) =>
                        block.type === 'ul' ? (
                          <ul className="legal-list" key={blockIndex}>
                            {block.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        ) : (
                          <p key={blockIndex}>
                            <LegalText text={block.text} />
                          </p>
                        ),
                      )}
                    </div>
                  </section>
                )
              })}
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
