import { useMemo, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import LeaveCalendarGrid from '../../components/common/LeaveCalendarGrid';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useApiQuery } from '../../hooks/useApiQuery';
import employeeService from '../../services/employeeService';
import { LEAVE_STATUSES } from '../../utils/formatters';

export default function EmployeeLeaveCalendar() {
  const {
    data: leaves,
    loading,
    error,
    refetch: loadCalendar,
  } = useApiQuery(employeeService.getLeaveCalendar, []);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredLeaves = useMemo(() => {
    if (statusFilter === 'ALL') return leaves;
    return leaves.filter((item) => item.status === statusFilter);
  }, [leaves, statusFilter]);

  return (
    <DashboardLayout title="My Leave Calendar">
      <ErrorAlert error={error} onRetry={loadCalendar} />

      <div className="elms-card p-3 mb-4 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3">
        <div>
          <div className="fw-semibold text-dark">Leave Schedule Overview</div>
          <div className="small text-muted">
            Click any leave block on the calendar to inspect its details.
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm"
            aria-label="Filter calendar by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value={LEAVE_STATUSES.APPROVED}>Approved</option>
            <option value={LEAVE_STATUSES.PENDING}>Pending</option>
            <option value={LEAVE_STATUSES.REJECTED}>Rejected</option>
          </select>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={loadCalendar}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise" />
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading your leave calendar..." />
      ) : (
        <LeaveCalendarGrid leaves={filteredLeaves} showEmployeeInfo={false} />
      )}
    </DashboardLayout>
  );
}
