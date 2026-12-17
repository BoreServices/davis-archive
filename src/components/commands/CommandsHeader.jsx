import { Terminal } from 'lucide-react'

export default function CommandsHeader() {
  return (
    <header className="commands-header">
      <span className="commands-header__icon">
        <Terminal size={20} strokeWidth={2} />
      </span>
      <div className="commands-header__text">
        <h1>Commands</h1>
        <p>View and search all of expel&apos;s commands.</p>
      </div>
    </header>
  )
}
