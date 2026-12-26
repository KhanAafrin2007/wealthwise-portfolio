export default function SummaryCard({
  label,
  value,
  meta,
  icon: Icon,
  iconTone = 'default',
  valueTone = 'default',
  accentNavy = false,
}) {
  return (
    <div className={`kpi-card ${accentNavy ? 'accent-navy' : ''}`}>
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {Icon && (
          <span className={`kpi-icon ${iconTone !== 'default' ? iconTone : ''}`}>
            <Icon size={16} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className={`kpi-value tabular ${valueTone !== 'default' ? valueTone : ''}`}>
        {value}
      </div>
      {meta && <div className="kpi-meta">{meta}</div>}
    </div>
  );
}
