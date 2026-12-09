export default function StatCard({ label, value, subtitle, icon: Icon, iconBg, iconColor, isDemo }) {
  return (
    <div className="card stat-card fade-in-up">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="stat-label" style={{ marginBottom: 0 }}>
            {label}
          </span>
          {isDemo && <span className="demo-tag">Demo Data</span>}
        </div>
        <div className="stat-value" style={{ marginTop: '8px' }}>
          {value}
        </div>
        {subtitle && <div className="stat-sub">{subtitle}</div>}
      </div>

      {Icon && (
        <div
          className="stat-icon"
          style={{
            backgroundColor: iconBg || 'var(--green-soft)',
            color: iconColor || 'var(--green)',
          }}
        >
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
