import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getInitials, ROLES } from '../../utils/formatters';

export default function Topbar({ title, onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const roleLabel = user?.role === ROLES.ADMIN ? 'Administrator' : 'Employee';

  return (
    <header className="elms-topbar">
      <div className="d-flex align-items-center gap-3 min-w-0">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-lg-none"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list fs-5" />
        </button>
        <h1 className="h5 mb-0 fw-bold text-dark text-truncate">{title}</h1>
      </div>

      <div className="d-flex align-items-center gap-3">
        <span
          className={`badge rounded-pill d-none d-sm-inline-flex align-items-center gap-1 px-3 py-2 ${
            user?.role === ROLES.ADMIN
              ? 'text-bg-dark'
              : 'bg-primary-subtle text-primary-emphasis'
          }`}
        >
          <i
            className={`bi ${
              user?.role === ROLES.ADMIN ? 'bi-shield-lock-fill' : 'bi-person-check-fill'
            }`}
          />
          {roleLabel}
        </span>

        <div className="d-none d-md-flex align-items-center gap-2">
          <div className="elms-avatar">{getInitials(user?.name)}</div>
          <div className="lh-sm">
            <div className="small fw-semibold text-dark">{user?.name}</div>
            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
              {user?.department && user.department !== '—'
                ? user.department
                : user?.email}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <span
              className="spinner-border spinner-border-sm"
              aria-hidden="true"
            />
          ) : (
            <i className="bi bi-box-arrow-right" />
          )}
          <span className="d-none d-sm-inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
