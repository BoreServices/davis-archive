export default function MetricCard({ icon: Icon, label, value, suffix, subtitle }) {
  return (
    <article className="metric">
      <div className="metric__head">
        <span className="metric__icon" aria-hidden="true">
          <Icon size={15} strokeWidth={2} />
        </span>
        <span className="metric__label">{label}</span>
      </div>
      <p className="metric__value">
        {value}
        {suffix && <span className="metric__suffix">{suffix}</span>}
      </p>
      <p className="metric__sub">{subtitle}</p>
    </article>
  )
}
