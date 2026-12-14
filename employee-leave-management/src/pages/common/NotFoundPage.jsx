import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/formatters';

export default function NotFoundPage() {
  const { isAuthenticated, user } = useAuth();
  const homePath = !isAuthenticated
    ? '/login'
    : user?.role === ROLES.ADMIN
      ? '/admin/dashboard'
      : '/employee/dashboard';

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
      <div className="elms-card p-5 text-center" style={{ maxWidth: 460 }}>
        <div className="display-4 fw-bold text-primary mb-2">404</div>
        <h1 className="h4 fw-bold text-dark mb-2">Page Not Found</h1>
        <p className="text-muted small mb-4">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to={homePath} className="btn btn-primary">
          <i className="bi bi-arrow-left me-2" />
          Return to {isAuthenticated ? 'Dashboard' : 'Login'}
        </Link>
      </div>
    </div>
  );
}
