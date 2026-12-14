import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorAlert from '../../components/common/ErrorAlert';
import { API_BASE_URL } from '../../config/apiConfig';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/formatters';
import './LoginPage.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { isAuthenticated, user, login, initializing } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!initializing && isAuthenticated) {
    const target =
      user?.role === ROLES.ADMIN ? '/admin/dashboard' : '/employee/dashboard';
    return <Navigate to={target} replace />;
  }

  const validate = () => {
    const errors = {};
    if (!form.email.trim()) {
      errors.email = 'Work email address is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (form.password.length < 4) {
      errors.password = 'Password must be at least 4 characters.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) {
      setApiError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError(null);

    try {
      const loggedInUser = await login({
        email: form.email,
        password: form.password,
      });

      const requestedPath = location.state?.from?.pathname;
      const defaultPath =
        loggedInUser.role === ROLES.ADMIN
          ? '/admin/dashboard'
          : '/employee/dashboard';

      const isAllowedRequested =
        requestedPath &&
        ((loggedInUser.role === ROLES.ADMIN &&
          requestedPath.startsWith('/admin')) ||
          (loggedInUser.role === ROLES.EMPLOYEE &&
            requestedPath.startsWith('/employee')));

      navigate(isAllowedRequested ? requestedPath : defaultPath, {
        replace: true,
      });
    } catch (err) {
      setApiError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="elms-login-wrapper">
      <div className="elms-login-card row g-0">
        <div className="col-lg-5 elms-login-hero d-none d-lg-flex">
          <div>
            <div className="d-flex align-items-center gap-2 mb-4">
              <div className="elms-brand-icon">
                <i className="bi bi-calendar2-check-fill" />
              </div>
              <div>
                <div className="fw-bold fs-5 lh-1">LeaveFlow</div>
                <div className="small text-white-50">
                  Enterprise HR Portal
                </div>
              </div>
            </div>

            <h1 className="h3 fw-bold mb-3">
              Employee Leave Management System
            </h1>
            <p className="text-white-50 small mb-4">
              Streamlined leave requests, real-time balance tracking, and
              team-wide calendar visibility connected to your Spring Boot API.
            </p>

            <div className="mt-4">
              <div className="elms-login-feature-item">
                <span className="elms-login-feature-icon">
                  <i className="bi bi-shield-check" />
                </span>
                <div>
                  <div className="fw-semibold">Role-Based Access</div>
                  <div className="small text-white-50">
                    Dedicated workflows for Employees and HR Administrators.
                  </div>
                </div>
              </div>
              <div className="elms-login-feature-item">
                <span className="elms-login-feature-icon">
                  <i className="bi bi-calendar-range" />
                </span>
                <div>
                  <div className="fw-semibold">Interactive Leave Calendar</div>
                  <div className="small text-white-50">
                    Visual schedule tracking across pending and approved leaves.
                  </div>
                </div>
              </div>
              <div className="elms-login-feature-item mb-0">
                <span className="elms-login-feature-icon">
                  <i className="bi bi-hdd-network" />
                </span>
                <div>
                  <div className="fw-semibold">Spring Boot & MySQL</div>
                  <div className="small text-white-50">
                    Live REST integration with instant validation feedback.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="small text-white-50 pt-4 border-top border-white border-opacity-10">
            API Endpoint: <code className="text-white">{API_BASE_URL}</code>
          </div>
        </div>

        <div className="col-lg-7 p-4 p-md-5">
          <div className="d-flex align-items-center gap-2 mb-4 d-lg-none">
            <div className="elms-brand-icon">
              <i className="bi bi-calendar2-check-fill" />
            </div>
            <div>
              <div className="fw-bold fs-5 text-dark lh-1">LeaveFlow</div>
              <div className="small text-muted">
                Employee Leave Management System
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h2 className="h4 fw-bold text-dark mb-1">Sign in to your account</h2>
            <p className="text-muted small mb-0">
              Enter your corporate email and password to continue.
            </p>
          </div>

          <ErrorAlert
            error={apiError}
            onDismiss={() => setApiError(null)}
          />

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="login-email" className="form-label fw-semibold small">
                Email Address
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light">
                  <i className="bi bi-envelope text-secondary" />
                </span>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  className={`form-control ${
                    validationErrors.email ? 'is-invalid' : ''
                  }`}
                  placeholder="name@company.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  disabled={submitting}
                />
                {validationErrors.email && (
                  <div className="invalid-feedback">
                    {validationErrors.email}
                  </div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="login-password"
                className="form-label fw-semibold small"
              >
                Password
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light">
                  <i className="bi bi-lock text-secondary" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className={`form-control ${
                    validationErrors.password ? 'is-invalid' : ''
                  }`}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={submitting}
                >
                  <i
                    className={`bi ${
                      showPassword ? 'bi-eye-slash' : 'bi-eye'
                    }`}
                  />
                </button>
                {validationErrors.password && (
                  <div className="invalid-feedback">
                    {validationErrors.password}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    aria-hidden="true"
                  />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-4 pt-3 border-top d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 text-muted small">
            <span>Authenticated via Spring Boot REST API</span>
            <span className="badge bg-light text-secondary border">
              {API_BASE_URL}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
