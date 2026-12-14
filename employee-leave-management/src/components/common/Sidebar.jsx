import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getInitials, ROLES } from '../../utils/formatters';

const EMPLOYEE_NAV = [
  { to: '/employee/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
  { to: '/employee/apply-leave', label: 'Apply Leave', icon: 'bi-calendar-plus' },
  { to: '/employee/leave-history', label: 'Leave History', icon: 'bi-clock-history' },
  { to: '/employee/leave-calendar', label: 'Leave Calendar', icon: 'bi-calendar3' },
  { to: '/employee/profile', label: 'My Profile', icon: 'bi-person-badge' },
];

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Admin Dashboard', icon: 'bi-speedometer2' },
  { to: '/admin/leave-requests', label: 'Manage Requests', icon: 'bi-clipboard-check' },
  { to: '/admin/employees', label: 'Employees', icon: 'bi-people-fill' },
  { to: '/admin/leave-calendar', label: 'Leave Calendar', icon: 'bi-calendar-week' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const navItems = isAdmin ? ADMIN_NAV : EMPLOYEE_NAV;

  return (
    <>
      {isOpen && (
        <div
          className="elms-sidebar-backdrop d-lg-none"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`elms-sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Primary Sidebar Navigation"
      >
        <div className="elms-sidebar-brand justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <div className="elms-brand-icon">
              <i className="bi bi-calendar2-check-fill" />
            </div>
            <div>
              <div className="elms-brand-title">LeaveFlow</div>
              <div className="elms-brand-subtitle">
                {isAdmin ? 'Admin Portal' : 'Employee Portal'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm text-light d-lg-none p-1"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <nav className="elms-sidebar-nav">
          <div className="elms-nav-section-label">
            {isAdmin ? 'Administration' : 'Workspace'}
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `elms-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="elms-sidebar-footer">
          <div className="d-flex align-items-center gap-2">
            <div className="elms-avatar">{getInitials(user?.name)}</div>
            <div className="min-w-0">
              <div className="text-white small fw-semibold text-truncate">
                {user?.name || 'User'}
              </div>
              <div className="text-secondary small text-truncate" style={{ fontSize: '0.75rem' }}>
                {user?.email}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
