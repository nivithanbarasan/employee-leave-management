
import { useMemo, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import LeaveCalendarGrid from '../../components/common/LeaveCalendarGrid';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useApiQuery } from '../../hooks/useApiQuery';
import adminService from '../../services/adminService';
import { LEAVE_STATUSES } from '../../utils/formatters';

export default function AdminLeaveCalendar() {
  const {
    data: leaves,
    loading,
    error,
    refetch: loadCalendar,
  } = useApiQuery(adminService.getAdminLeaveCalendar, []);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Always use an array to avoid null/undefined errors.
  const calendarLeaves = Array.isArray(leaves) ? leaves : [];

  const departments = useMemo(() => {
    const departmentSet = new Set();

    for (const leave of calendarLeaves) {
      if (leave.department && leave.department !== '—') {
        departmentSet.add(leave.department);
      }
    }

    return Array.from(departmentSet).sort();
  }, [calendarLeaves]);

  const filteredLeaves = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return calendarLeaves.filter((leave) => {
      const matchesStatus =
        statusFilter === 'ALL' || leave.status === statusFilter;

      const matchesDept =
        departmentFilter === 'ALL' ||
        leave.department === departmentFilter;

      const employeeName = String(leave.employeeName || '').toLowerCase();
      const employeeId = String(leave.employeeId || '').toLowerCase();

      const matchesSearch =
        !query ||
        employeeName.includes(query) ||
        employeeId.includes(query);

      return matchesStatus && matchesDept && matchesSearch;
    });
  }, [calendarLeaves, statusFilter, departmentFilter, searchQuery]);

  const handleResetFilters = () => {
    setStatusFilter('ALL');
    setDepartmentFilter('ALL');
    setSearchQuery('');
  };

  return (
    <DashboardLayout title="Organization Leave Calendar">
      <ErrorAlert
        error={error}
        onRetry={loadCalendar}
        onDismiss={() => {}}
      />

      <div className="elms-card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-5">
            <label
              htmlFor="cal-emp-search"
              className="form-label small fw-semibold"
            >
              Filter by Employee
            </label>

            <input
              id="cal-emp-search"
              type="text"
              className="form-control form-control-sm"
              placeholder="Search employee name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="col-sm-6 col-md-3">
            <label
              htmlFor="cal-dept"
              className="form-label small fw-semibold"
            >
              Department
            </label>

            <select
              id="cal-dept"
              className="form-select form-select-sm"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="ALL">All Departments</option>

              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="col-sm-6 col-md-3">
            <label
              htmlFor="cal-status"
              className="form-label small fw-semibold"
            >
              Status
            </label>

            <select
              id="cal-status"
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value={LEAVE_STATUSES.APPROVED}>Approved</option>
              <option value={LEAVE_STATUSES.PENDING}>Pending</option>
              <option value={LEAVE_STATUSES.REJECTED}>Rejected</option>
            </select>
          </div>

          <div className="col-md-1 d-grid">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={loadCalendar}
              disabled={loading}
              aria-label="Refresh calendar"
              title="Refresh calendar"
            >
              <i className="bi bi-arrow-clockwise" />
            </button>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">
            Showing {filteredLeaves.length} of {calendarLeaves.length} leave
            requests
          </small>

          <button
            type="button"
            className="btn btn-link btn-sm text-decoration-none"
            onClick={handleResetFilters}
          >
            Clear filters
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading organization leave calendar..." />
      ) : (
        <LeaveCalendarGrid
          leaves={filteredLeaves}
          showEmployeeInfo
        />
      )}
    </DashboardLayout>
  );
}
