export default function SectionHeading({ index, label, title, description, className = '' }) {
  return (
    <div className={`section-heading ${className}`.trim()}>
      <div>
        <span className="section-kicker">{index} — {label}</span>
        <h2>{title}</h2>
      </div>
      <p className="section-intro">{description}</p>
    </div>
  )
}
