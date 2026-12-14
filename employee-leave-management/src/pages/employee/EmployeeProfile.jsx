import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useAuth } from '../../hooks/useAuth';
import employeeService from '../../services/employeeService';
import { getInitials } from '../../utils/formatters';

export default function EmployeeProfile() {
  const { user } = useAuth();
  const {
    data: profile,
    loading,
    error,
    refetch: loadProfile,
  } = useApiQuery(employeeService.getProfile, null);

  const activeProfile = profile || user;

  return (
    <DashboardLayout title="Employee Profile">
      <ErrorAlert error={error} onRetry={loadProfile} />

      {loading ? (
        <LoadingSpinner message="Loading employee profile..." />
      ) : (
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="elms-card p-4 text-center h-100">
              <div className="elms-avatar elms-avatar-lg mx-auto mb-3">
                {getInitials(activeProfile?.name)}
              </div>
              <h2 className="h5 fw-bold text-dark mb-1">
                {activeProfile?.name || '—'}
              </h2>
              <p className="text-muted small mb-2">
                {activeProfile?.designation || '—'}
              </p>
              <span className="badge bg-primary-subtle text-primary-emphasis px-3 py-2 rounded-pill">
                {activeProfile?.department || '—'}
              </span>

              <hr className="my-4" />

              <div className="text-start small">
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Employee ID</span>
                  <span className="fw-semibold text-dark">
                    {activeProfile?.employeeId || '—'}
                  </span>
                </div>
                <div className="d-flex justify-content-between py-2">
                  <span className="text-muted">Role</span>
                  <span className="fw-semibold text-dark">
                    {activeProfile?.role || 'EMPLOYEE'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="elms-card p-4 mb-4">
              <h3 className="h6 fw-bold text-dark mb-3 pb-2 border-bottom">
                Personal & Employment Details
              </h3>

              <div className="row g-3">
                <div className="col-md-6">
                  <div className="p-3 rounded bg-light border h-100">
                    <div className="text-muted small mb-1">Employee ID</div>
                    <div className="fw-semibold text-dark">
                      {activeProfile?.employeeId || '—'}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 rounded bg-light border h-100">
                    <div className="text-muted small mb-1">Employee Name</div>
                    <div className="fw-semibold text-dark">
                      {activeProfile?.name || '—'}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 rounded bg-light border h-100">
                    <div className="text-muted small mb-1">Email Address</div>
                    <div className="fw-semibold text-dark text-break">
                      {activeProfile?.email || '—'}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 rounded bg-light border h-100">
                    <div className="text-muted small mb-1">Department</div>
                    <div className="fw-semibold text-dark">
                      {activeProfile?.department || '—'}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 rounded bg-light border h-100">
                    <div className="text-muted small mb-1">Designation</div>
                    <div className="fw-semibold text-dark">
                      {activeProfile?.designation || '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {profile && (
              <div className="elms-card p-4">
                <h3 className="h6 fw-bold text-dark mb-3 pb-2 border-bottom">
                  Leave Balance Entitlement
                </h3>
                <div className="row g-3 text-center">
                  <div className="col-6 col-md-3">
                    <div className="p-3 rounded border bg-primary-subtle bg-opacity-25">
                      <div className="small text-secondary fw-semibold">Total</div>
                      <div className="h4 fw-bold text-primary mb-0 tabular-nums">
                        {profile.totalLeaveBalance}
                      </div>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="p-3 rounded border bg-light">
                      <div className="small text-secondary fw-semibold">Casual</div>
                      <div className="h4 fw-bold text-dark mb-0 tabular-nums">
                        {profile.casualLeaveBalance}
                      </div>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="p-3 rounded border bg-light">
                      <div className="small text-secondary fw-semibold">Sick</div>
                      <div className="h4 fw-bold text-dark mb-0 tabular-nums">
                        {profile.sickLeaveBalance}
                      </div>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="p-3 rounded border bg-light">
                      <div className="small text-secondary fw-semibold">Earned</div>
                      <div className="h4 fw-bold text-dark mb-0 tabular-nums">
                        {profile.earnedLeaveBalance}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
