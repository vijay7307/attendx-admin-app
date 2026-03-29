// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 18 }) {
  return (
    <div
      style={{
        display: "inline-block", width: size, height: size,
        border: `2px solid #BFDBFE`, borderTopColor: "#2563EB",
        borderRadius: "50%", animation: "spin 0.7s linear infinite",
      }}
    />
  );
}

export function LoadingCenter({ text = "Loading..." }) {
  return (
    <div className="loading-center">
      <Spinner /> {text}
    </div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ color = "gray", children }) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────
export function ProgressBar({ value, color }) {
  const cls = value >= 75 ? "progress-success" : value >= 65 ? "progress-warning" : "progress-danger";
  return (
    <div className="progress-wrap" style={{ flex: 1 }}>
      <div className={`progress-bar ${color || cls}`} style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  );
}

// ─── Attendance color helper ──────────────────────────────────────────────────
export function attColor(pct) {
  if (pct >= 75) return "var(--green)";
  if (pct >= 65) return "var(--amber)";
  return "var(--red)";
}

export function attBadge(pct) {
  if (pct >= 75) return "green";
  if (pct >= 65) return "amber";
  return "red";
}

// ─── Alert ────────────────────────────────────────────────────────────────────
export function Alert({ type = "info", children, onClose }) {
  return (
    <div className={`alert alert-${type}`} style={{ marginBottom: 16 }}>
      <span style={{ flex: 1 }}>{children}</span>
      {onClose && (
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", marginLeft: 8, color: "inherit", fontSize: 16, lineHeight: 1 }}>×</button>
      )}
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
export function EmptyState({ text = "No records found." }) {
  return (
    <div className="empty-state">
      <svg width="36" height="36" fill="none" stroke="#9CA3AF" strokeWidth="1.5" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <p>{text}</p>
    </div>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
export function ConfirmModal({ title, message, note, onConfirm, onCancel, loading, confirmLabel = "Confirm", confirmClass = "btn-danger" }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onCancel}>×</button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 13.5, color: "#374151", lineHeight: 1.7 }}>{message}</p>
          {note && <div className="confirm-note" style={{ marginTop: 12 }}>{note}</div>}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className={`btn ${confirmClass}`} onClick={onConfirm} disabled={loading}>
            {loading ? <Spinner size={14} /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Search input ─────────────────────────────────────────────────────────────
export function SearchInput({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="search-wrap">
      <span className="search-icon">
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </span>
      <input className="form-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

// ─── Generic form modal ───────────────────────────────────────────────────────
export function FormModal({ title, children, onClose, onSubmit, loading, submitLabel = "Save" }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-primary" onClick={onSubmit} disabled={loading}>
            {loading ? <Spinner size={14} /> : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
