import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { useApiQuery } from '../../hooks/useApiQuery';
import employeeService from '../../services/employeeService';
import {
  formatDate,
  formatLeaveType,
  LEAVE_STATUSES,
  LEAVE_TYPES,
} from '../../utils/formatters';

export default function LeaveHistory() {
  const {
    data: leaves,
    loading,
    error,
    refetch: loadHistory,
  } = useApiQuery(employeeService.getLeaveHistory, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const filteredLeaves = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return leaves.filter((item) => {
      const matchesStatus =
        statusFilter === 'ALL' || item.status === statusFilter;
      const matchesType =
        typeFilter === 'ALL' || item.leaveType === typeFilter;
      const matchesSearch =
        !query ||
        item.reason.toLowerCase().includes(query) ||
        formatLeaveType(item.leaveType).toLowerCase().includes(query) ||
        (item.rejectionRemarks || '').toLowerCase().includes(query);

      return matchesStatus && matchesType && matchesSearch;
    });
  }, [leaves, searchQuery, statusFilter, typeFilter]);

  return (
    <DashboardLayout title="Leave History">
      <ErrorAlert error={error} onRetry={loadHistory} />

      <div className="elms-card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-5">
            <label htmlFor="history-search" className="form-label small fw-semibold">
              Search Requests
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light">
                <i className="bi bi-search text-muted" />
              </span>
              <input
                id="history-search"
                type="text"
                className="form-control"
                placeholder="Search by reason, leave type, or remarks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="col-sm-6 col-md-3">
            <label htmlFor="history-status" className="form-label small fw-semibold">
              Status
            </label>
            <select
              id="history-status"
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value={LEAVE_STATUSES.PENDING}>Pending</option>
              <option value={LEAVE_STATUSES.APPROVED}>Approved</option>
              <option value={LEAVE_STATUSES.REJECTED}>Rejected</option>
            </select>
          </div>

          <div className="col-sm-6 col-md-2">
            <label htmlFor="history-type" className="form-label small fw-semibold">
              Leave Type
            </label>
            <select
              id="history-type"
              className="form-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All Types</option>
              {LEAVE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2 d-grid">
            <Link to="/employee/apply-leave" className="btn btn-primary">
              <i className="bi bi-plus-lg me-1" />
              Apply
            </Link>
          </div>
        </div>
      </div>

      <div className="elms-card overflow-hidden">
        <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
          <h2 className="h6 fw-bold mb-0">
            Leave Applications ({filteredLeaves.length})
          </h2>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={loadHistory}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-1" />
            Refresh
          </button>
        </div>

        {loading ? (
          <LoadingSpinner message="Fetching leave history..." />
        ) : filteredLeaves.length === 0 ? (
          <div className="p-5 text-center text-muted">
            <i className="bi bi-journal-x fs-2 d-block mb-2" />
            <div className="fw-semibold">No leave records found</div>
            <p className="small mb-0">
              {leaves.length === 0
                ? 'You have not submitted any leave requests yet.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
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
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map((leave) => (
                  <tr key={leave.id}>
                    <td className="fw-semibold">
                      {formatLeaveType(leave.leaveType)}
                    </td>
                    <td className="tabular-nums">
                      {formatDate(leave.startDate)}
                    </td>
                    <td className="tabular-nums">
                      {formatDate(leave.endDate)}
                    </td>
                    <td className="tabular-nums fw-semibold">
                      {leave.numberOfDays}
                    </td>
                    <td style={{ minWidth: 200 }}>{leave.reason}</td>
                    <td>
                      <StatusBadge status={leave.status} />
                    </td>
                    <td className="small text-muted" style={{ minWidth: 160 }}>
                      {leave.rejectionRemarks ? (
                        <span className="text-danger">
                          {leave.rejectionRemarks}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
