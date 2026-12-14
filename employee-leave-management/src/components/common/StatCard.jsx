export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconBg = '#eff6ff',
  iconColor = '#2563eb',
}) {
  return (
    <div className="elms-stat-card">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <div className="text-secondary small fw-semibold mb-1">{title}</div>
          <div className="fs-2 fw-bold text-dark tabular-nums lh-sm">
            {value}
          </div>
          {subtitle && (
            <div className="text-muted small mt-2">{subtitle}</div>
          )}
        </div>
        <div
          className="elms-stat-icon"
          style={{ backgroundColor: iconBg, color: iconColor }}
          aria-hidden="true"
        >
          <i className={`bi ${icon}`} />
        </div>
      </div>
    </div>
  );
}
