import { Lock, ShieldCheck, ShieldAlert, ScanEye, Fingerprint } from 'lucide-react'
import SecurityArt from './SecurityArt'
import DottedWaves from './DottedWaves'
import { useReveal } from '../hooks/useReveal'

const features = [
  {
    id: 'fake-permissions',
    icon: Fingerprint,
    title: 'Fake Permissions',
    description:
      'Remove dangerous Discord permissions that can be used for malicious reasons through API abuse.',
    art: 'permissions',
    artFirst: false,
  },
  {
    id: 'anti-nuke',
    icon: ShieldAlert,
    title: 'Anti-Nuke Protection',
    description:
      'Protect your server against destructive moderation actions and malicious administrators.',
    art: 'antinuke',
    artFirst: true,
  },
  {
    id: 'raid-protection',
    icon: ShieldCheck,
    title: 'Raid Protection',
    description:
      'Help protect your community from unwanted mass joins and disruptive activity.',
    art: 'raid',
    artFirst: true,
  },
  {
    id: 'permission-audit',
    icon: ScanEye,
    title: 'Permission Auditing',
    description:
      'Monitor and identify potentially dangerous server permissions before they become a problem.',
    art: 'audit',
    artFirst: false,
  },
]

export default function SecuritySection() {
  const headRef = useReveal()

  return (
    <section className="section security" id="security">
      <DottedWaves className="security__waves" opacity={0.55} />

      <div className="container">
        <div className="section-head security__head reveal" ref={headRef}>
          <span className="security__badge">
            <Lock size={20} strokeWidth={2.1} />
            <span className="security__badge-ring" aria-hidden="true" />
          </span>
          <h2>Premium Moderation and Security</h2>
          <p>
            We provide you with the best tools, to keep your community clean and
            secure.
          </p>
        </div>

        <div className="security__grid">
          {features.map((feature, index) => (
            <SecurityCard key={feature.id} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

function SecurityCard({ feature, index }) {
  const ref = useReveal()
  const Icon = feature.icon

  return (
    <article
      className={`security-card reveal ${feature.artFirst ? 'security-card--art-first' : ''}`}
      ref={ref}
      style={{ '--reveal-delay': `${(index % 2) * 90}ms` }}
    >
      <div className="security-card__body">
        <span className="security-card__icon">
          <Icon size={16} strokeWidth={2.1} />
        </span>
        <h3>{feature.title}</h3>
        <p>{feature.description}</p>
      </div>
      <div className="security-card__art">
        <SecurityArt variant={feature.art} />
      </div>
    </article>
  )
}
