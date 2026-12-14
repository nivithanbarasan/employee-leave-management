import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useAuth } from '../../hooks/useAuth';
import employeeService from '../../services/employeeService';
import {
  formatDate,
  formatLeaveType,
  getInitials,
} from '../../utils/formatters';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const {
    data: dashboard,
    loading,
    error,
    refetch: loadDashboard,
  } = useApiQuery(employeeService.getDashboard, null);

  const profile = dashboard?.profile || user;

  return (
    <DashboardLayout title="Employee Dashboard">
      <ErrorAlert error={error} onRetry={loadDashboard} />

      {loading ? (
        <LoadingSpinner message="Loading your leave dashboard..." />
      ) : (
        <>
          {/* Employee Welcome & Profile Summary Banner */}
          <div className="elms-card p-4 mb-4">
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-3">
                <div className="elms-avatar elms-avatar-lg">
                  {getInitials(profile?.name)}
                </div>
                <div>
                  <h2 className="h4 fw-bold text-dark mb-1">
                    Welcome back, {profile?.name || 'Employee'}
                  </h2>
                  <div className="d-flex flex-wrap gap-3 text-secondary small">
                    <span>
                      <i className="bi bi-person-badge me-1 text-primary" />
                      ID: <strong>{profile?.employeeId || '—'}</strong>
                    </span>
                    <span>
                      <i className="bi bi-building me-1 text-primary" />
                      {profile?.department || '—'}
                    </span>
                    <span>
                      <i className="bi bi-briefcase me-1 text-primary" />
                      {profile?.designation || '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <Link
                  to="/employee/profile"
                  className="btn btn-outline-secondary btn-sm"
                >
                  <i className="bi bi-person-lines-fill me-1" />
                  View Profile
                </Link>
                <Link
                  to="/employee/apply-leave"
                  className="btn btn-primary btn-sm"
                >
                  <i className="bi bi-plus-lg me-1" />
                  Apply Leave
                </Link>
              </div>
            </div>
          </div>

          {/* Leave Balance Cards */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-4">
              <StatCard
                title="Total Leave Balance"
                value={dashboard?.totalLeaveBalance ?? 0}
                subtitle={`Includes ${dashboard?.availableEarnedLeave ?? 0} Earned Leave days`}
                icon="bi-wallet2"
                iconBg="#dbeafe"
                iconColor="#1d4ed8"
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-4">
              <StatCard
                title="Available Casual Leave"
                value={dashboard?.availableCasualLeave ?? 0}
                subtitle="Days remaining this cycle"
                icon="bi-sun"
                iconBg="#e0f2fe"
                iconColor="#0284c7"
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-4">
              <StatCard
                title="Available Sick Leave"
                value={dashboard?.availableSickLeave ?? 0}
                subtitle="Medical & wellness days"
                icon="bi-heart-pulse"
                iconBg="#fce7f3"
                iconColor="#be185d"
              />
            </div>
          </div>

          {/* Request Status Summary Cards */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <StatCard
                title="Pending Leave Requests"
                value={dashboard?.pendingRequests ?? 0}
                subtitle="Awaiting manager/admin review"
                icon="bi-hourglass-split"
                iconBg="#fef3c7"
                iconColor="#b45309"
              />
            </div>
            <div className="col-12 col-md-4">
              <StatCard
                title="Approved Leave Requests"
                value={dashboard?.approvedRequests ?? 0}
                subtitle="Confirmed time off"
                icon="bi-check2-circle"
                iconBg="#dcfce7"
                iconColor="#15803d"
              />
            </div>
            <div className="col-12 col-md-4">
              <StatCard
                title="Rejected Leave Requests"
                value={dashboard?.rejectedRequests ?? 0}
                subtitle="Declined applications"
                icon="bi-x-octagon"
                iconBg="#fee2e2"
                iconColor="#b91c1c"
              />
            </div>
          </div>

          {/* Recent Leave Requests */}
          <div className="elms-card overflow-hidden">
            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
              <div>
                <h3 className="h6 fw-bold mb-0">Recent Leave Requests</h3>
                <p className="text-muted small mb-0">
                  Latest applications submitted from your account
                </p>
              </div>
              <Link
                to="/employee/leave-history"
                className="btn btn-outline-primary btn-sm"
              >
                View Full History
              </Link>
            </div>

            {!dashboard?.recentRequests?.length ? (
              <div className="p-5 text-center text-muted">
                <i className="bi bi-inbox fs-2 d-block mb-2" />
                <div className="fw-semibold">No recent leave requests</div>
                <p className="small mb-3">
                  When you apply for leave, your latest requests will appear here.
                </p>
                <Link
                  to="/employee/apply-leave"
                  className="btn btn-primary btn-sm"
                >
                  Apply for Leave
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table elms-table mb-0">
                  <thead>
                    <tr>
                      <th>Leave Type</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Days</th>
                      <th>Reason</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recentRequests.map((req) => (
                      <tr key={req.id}>
                        <td className="fw-semibold">
                          {formatLeaveType(req.leaveType)}
                        </td>
                        <td className="tabular-nums">
                          {formatDate(req.startDate)}
                        </td>
                        <td className="tabular-nums">
                          {formatDate(req.endDate)}
                        </td>
                        <td className="tabular-nums fw-semibold">
                          {req.numberOfDays}
                        </td>
                        <td
                          className="text-truncate"
                          style={{ maxWidth: 260 }}
                          title={req.reason}
                        >
                          {req.reason}
                        </td>
                        <td>
                          <StatusBadge status={req.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
