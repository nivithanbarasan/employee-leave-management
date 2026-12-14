
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useApiQuery } from '../../hooks/useApiQuery';
import adminService from '../../services/adminService';
import { formatDate, formatLeaveType } from '../../utils/formatters';

export default function AdminDashboard() {
  const {
    data: dashboard,
    loading,
    error,
    refetch: loadDashboard,
  } = useApiQuery(adminService.getDashboard, null);

  console.log('ADMIN DASHBOARD DATA:', dashboard);

  return (
    <DashboardLayout title="Admin Dashboard">
      <ErrorAlert error={error} onRetry={loadDashboard} />

      {loading ? (
        <LoadingSpinner message="Loading organization overview..." />
      ) : (
        <>
          <div className="elms-card p-4 mb-4 d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
            <div>
              <h2 className="h4 fw-bold text-dark mb-1">
                Leave Administration Overview
              </h2>
              <p className="text-muted small mb-0">
                Monitor organization-wide leave requests, employee balances,
                and pending approvals.
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <Link
                to="/admin/employees"
                className="btn btn-outline-secondary btn-sm"
              >
                <i className="bi bi-people me-1" />
                Manage Employees
              </Link>

              <Link
                to="/admin/leave-requests"
                className="btn btn-primary btn-sm"
              >
                <i className="bi bi-clipboard-check me-1" />
                Review Leave Requests
              </Link>
            </div>
          </div>

          {/* Dashboard Statistics */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl">
              <StatCard
                title="Total Employees"
                value={dashboard?.totalEmployees ?? 0}
                subtitle="Active directory"
                icon="bi-people-fill"
                iconBg="#dbeafe"
                iconColor="#1d4ed8"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl">
              <StatCard
                title="Total Leave Requests"
                value={dashboard?.totalLeaveRequests ?? 0}
                subtitle="All submitted requests"
                icon="bi-journal-text"
                iconBg="#e0e7ff"
                iconColor="#4338ca"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl">
              <StatCard
                title="Pending Requests"
                value={dashboard?.pendingRequests ?? 0}
                subtitle="Requires action"
                icon="bi-hourglass-split"
                iconBg="#fef3c7"
                iconColor="#b45309"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl">
              <StatCard
                title="Approved Requests"
                value={dashboard?.approvedRequests ?? 0}
                subtitle="Granted leaves"
                icon="bi-check-circle-fill"
                iconBg="#dcfce7"
                iconColor="#15803d"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl">
              <StatCard
                title="Rejected Requests"
                value={dashboard?.rejectedRequests ?? 0}
                subtitle="Declined leaves"
                icon="bi-x-circle-fill"ws
                iconBg="#fee2e2"
                iconColor="#b91c1c"
              />
            </div>
          </div>

          {/* Recent Leave Requests */}
          <div className="elms-card overflow-hidden">
            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
              <div>
                <h3 className="h6 fw-bold mb-0">
                  Recent Leave Requests
                </h3>
                <p className="text-muted small mb-0">
                  Latest employee leave applications across departments
                </p>
              </div>

              <Link
                to="/admin/leave-requests"
                className="btn btn-outline-primary btn-sm"
              >
                Manage All
              </Link>
            </div>

            {!dashboard?.recentRequests?.length ? (
              <div className="p-5 text-center text-muted">
                <i className="bi bi-inbox fs-2 d-block mb-2" />
                <div className="fw-semibold">
                  No leave requests available
                </div>
                <p className="small mb-0">
                  Submitted employee leave applications will appear here.
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table elms-table mb-0">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Leave Type</th>
                      <th>Dates</th>
                      <th>Days</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dashboard.recentRequests.map((req) => (
                      <tr key={req.id}>
                        <td>
                          <div className="fw-semibold text-dark">
                            {req.employeeName}
                          </div>
                          <div className="small text-muted">
                            {req.employeeId}
                          </div>
                        </td>
                        <td>{req.department}</td>
                        <td>{formatLeaveType(req.leaveType)}</td>
                        <td className="tabular-nums small">
                          {formatDate(req.startDate)} – {formatDate(req.endDate)}
                        </td>
                        <td className="tabular-nums fw-semibold">
                          {req.numberOfDays}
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
