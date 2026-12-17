import { AlertTriangle, RefreshCw, Settings2 } from 'lucide-react'
import { API_URL_ENV } from '../../services/commandsApi'

export default function CommandsError({ kind, message, onRetry }) {
  const unconfigured = kind === 'unconfigured'

  return (
    <div className="commands-error" role="alert">
      <span className={`commands-error__icon ${unconfigured ? 'is-config' : ''}`}>
        {unconfigured ? <Settings2 size={20} /> : <AlertTriangle size={20} />}
      </span>

      <h3>
        {unconfigured ? 'Command API is not configured' : 'Command API unavailable'}
      </h3>

      <p>
        {unconfigured
          ? 'Point the dashboard at the bot API endpoint, then reload. No fallback data is used.'
          : message}
      </p>

      {unconfigured ? (
        <div className="commands-error__config">
          <p>Add the endpoint to your environment, then restart the dev server:</p>
          <code>{API_URL_ENV}=http://127.0.0.1:8080</code>
          <p className="commands-error__hint">
            See <code>.env.example</code> and <code>docs/commands-api.md</code>.
          </p>
        </div>
      ) : (
        <div className="commands-error__actions">
          <button type="button" className="btn btn--primary" onClick={onRetry}>
            <RefreshCw size={14} />
            Retry
          </button>
          <span className="commands-error__hint">
            Expel&apos;s command service may be restarting. No cached data is shown.
          </span>
        </div>
      )}
    </div>
  )
}
