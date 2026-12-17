import { AlertTriangle, RotateCw } from 'lucide-react'
import { UNAVAILABLE_MESSAGE } from '../../services/statusApi'

export default function StatusError({ message, onRetry, configuration = false }) {
  return (
    <section className="status-error" role="alert">
      <span className="status-error__icon" aria-hidden="true">
        <AlertTriangle size={20} />
      </span>
      <div className="status-error__body">
        <h2>{UNAVAILABLE_MESSAGE}</h2>
        <p>
          {configuration
            ? 'The dashboard is missing its API URL. Set VITE_EXPEL_API_URL to the bot’s expel-api origin and restart the dev server.'
            : message || 'The status API did not respond. Expel may be restarting.'}
        </p>
        <button type="button" className="btn btn--primary status-error__retry" onClick={onRetry}>
          <RotateCw size={14} />
          Retry
        </button>
      </div>
    </section>
  )
}
