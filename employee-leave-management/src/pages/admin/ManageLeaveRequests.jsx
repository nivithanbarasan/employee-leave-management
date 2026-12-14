import { useCallback, useMemo, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { useApiQuery } from '../../hooks/useApiQuery';
import adminService from '../../services/adminService';
import {
  formatDate,
  formatLeaveType,
  LEAVE_STATUSES,
  LEAVE_TYPES,
} from '../../utils/formatters';

export default function ManageLeaveRequests() {
  const {
    data: requests,
    setData: setRequests,
    loading,
    error,
    setError,
    refetch: loadRequests,
  } = useApiQuery(
  useCallback(() => adminService.getAllLeaveRequests(), []),
  []
);
  const [actionFeedback, setActionFeedback] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  const [processingId, setProcessingId] = useState(null);

  // Reject modal state
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionRemarks, setRejectionRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');

  // Employee details modal state
  const [employeeModal, setEmployeeModal] = useState({
    open: false,
    loading: false,
    error: null,
    employee: null,
    fallbackRequest: null,
  });

  const departments = useMemo(() => {
    const set = new Set();
    for (const req of requests) {
      if (req.department && req.department !== '—') {
        set.add(req.department);
      }
    }
    return Array.from(set).sort();
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesStatus =
        statusFilter === 'ALL' || req.status === statusFilter;
      const matchesType =
        typeFilter === 'ALL' || req.leaveType === typeFilter;
      const matchesDept =
        departmentFilter === 'ALL' || req.department === departmentFilter;
      const matchesSearch =
        !query ||
        req.employeeName.toLowerCase().includes(query) ||
        String(req.employeeId).toLowerCase().includes(query) ||
        req.employeeEmail.toLowerCase().includes(query) ||
        req.reason.toLowerCase().includes(query);

      return matchesStatus && matchesType && matchesDept && matchesSearch;
    });
  }, [requests, searchQuery, statusFilter, typeFilter, departmentFilter]);

  const handleApprove = async (leave) => {
    setProcessingId(leave.id);
    setActionFeedback(null);
    setError(null);

    try {
      const updated = await adminService.approveLeaveRequest(leave.id);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === leave.id
            ? {
                ...item,
                ...updated,
                status: LEAVE_STATUSES.APPROVED,
              }
            : item
        )
      );
      setActionFeedback(
        `Approved leave request for ${leave.employeeName} (${formatDate(
          leave.startDate
        )} – ${formatDate(leave.endDate)}).`
      );
    } catch (err) {
      setError(err);
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectModal = (leave) => {
    setRejectTarget(leave);
    setRejectionRemarks('');
    setRemarksError('');
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    const trimmed = rejectionRemarks.trim();
    if (!trimmed) {
      setRemarksError('Please provide rejection remarks for the employee.');
      return;
    }
    if (trimmed.length < 5) {
      setRemarksError('Rejection remarks must be at least 5 characters.');
      return;
    }

    setProcessingId(rejectTarget.id);
    setActionFeedback(null);
    setError(null);

    try {
      const updated = await adminService.rejectLeaveRequest(
        rejectTarget.id,
        trimmed
      );
      setRequests((prev) =>
        prev.map((item) =>
          item.id === rejectTarget.id
            ? {
                ...item,
                ...updated,
                status: LEAVE_STATUSES.REJECTED,
                rejectionRemarks: updated?.rejectionRemarks || trimmed,
              }
            : item
        )
      );
      setActionFeedback(
        `Rejected leave request for ${rejectTarget.employeeName}.`
      );
      setRejectTarget(null);
    } catch (err) {
      setError(err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleViewEmployeeDetails = async (leave) => {
    const lookupId = leave.employeeDbId || leave.employeeId;
    setEmployeeModal({
      open: true,
      loading: Boolean(lookupId && lookupId !== '—'),
      error: null,
      employee: null,
      fallbackRequest: leave,
    });

    if (!lookupId || lookupId === '—') return;

    try {
      const profile = await adminService.getEmployeeById(lookupId);
      setEmployeeModal((prev) => ({
        ...prev,
        loading: false,
        employee: profile,
      }));
    } catch (err) {
      setEmployeeModal((prev) => ({
        ...prev,
        loading: false,
        error: err,
      }));
    }
  };

  return (
    <DashboardLayout title="Manage Leave Requests">
      <ErrorAlert error={error} onRetry={loadRequests} onDismiss={() => setError(null)} />

      {actionFeedback && (
        <div
          className="alert alert-success alert-dismissible fade show border shadow-sm"
          role="alert"
        >
          <i className="bi bi-check-circle-fill me-2" />
          {actionFeedback}
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => setActionFeedback(null)}
          />
        </div>
      )}

      {/* Search & Filters */}
      <div className="elms-card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-lg-4">
            <label htmlFor="admin-req-search" className="form-label small fw-semibold">
              Search Employee or Reason
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light">
                <i className="bi bi-search text-muted" />
              </span>
              <input
                id="admin-req-search"
                type="text"
                className="form-control"
                placeholder="Name, Employee ID, email, or reason..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="col-sm-4 col-lg-2">
            <label htmlFor="admin-req-status" className="form-label small fw-semibold">
              Status
            </label>
            <select
              id="admin-req-status"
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

          <div className="col-sm-4 col-lg-3">
            <label htmlFor="admin-req-type" className="form-label small fw-semibold">
              Leave Type
            </label>
            <select
              id="admin-req-type"
              className="form-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All Types</option>
              {LEAVE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-sm-4 col-lg-3">
            <label htmlFor="admin-req-dept" className="form-label small fw-semibold">
              Department
            </label>
            <select
              id="admin-req-dept"
              className="form-select"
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
        </div>
      </div>

      {/* Leave Requests Table */}
      <div className="elms-card overflow-hidden">
        <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
          <h2 className="h6 fw-bold mb-0">
            All Leave Requests ({filteredRequests.length})
          </h2>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={loadRequests}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-1" />
            Refresh
          </button>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading employee leave requests..." />
        ) : filteredRequests.length === 0 ? (
          <div className="p-5 text-center text-muted">
            <i className="bi bi-clipboard-x fs-2 d-block mb-2" />
            <div className="fw-semibold">No matching leave requests</div>
            <p className="small mb-0">
              Try adjusting your filters or check back once employees submit
              requests.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table elms-table mb-0">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((leave) => {
                  const isPending = leave.status === LEAVE_STATUSES.PENDING;
                  const isBusy = processingId === leave.id;

                  return (
                    <tr key={leave.id}>
                      <td>
                        <div className="fw-semibold text-dark">
                          {leave.employeeName}
                        </div>
                        <div className="small text-muted">
                          {leave.employeeId} · {leave.department}
                        </div>
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-decoration-none"
                          onClick={() => handleViewEmployeeDetails(leave)}
                        >
                          View Employee Details
                        </button>
                      </td>
                      <td className="fw-medium">
                        {formatLeaveType(leave.leaveType)}
                      </td>
                      <td className="tabular-nums small">
                        <div>{formatDate(leave.startDate)}</div>
                        <div className="text-muted">
                          to {formatDate(leave.endDate)}
                        </div>
                      </td>
                      <td className="tabular-nums fw-semibold">
                        {leave.numberOfDays}
                      </td>
                      <td style={{ minWidth: 200 }}>
                        <div>{leave.reason}</div>
                        {leave.rejectionRemarks && (
                          <div className="small text-danger mt-1">
                            <strong>Remarks:</strong> {leave.rejectionRemarks}
                          </div>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={leave.status} />
                      </td>
                      <td className="text-end" style={{ whiteSpace: 'nowrap' }}>
                        {isPending ? (
                          <div className="d-inline-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => handleApprove(leave)}
                              disabled={isBusy}
                            >
                              {isBusy ? (
                                <span
                                  className="spinner-border spinner-border-sm"
                                  aria-hidden="true"
                                />
                              ) : (
                                <>
                                  <i className="bi bi-check-lg me-1" />
                                  Approve
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => openRejectModal(leave)}
                              disabled={isBusy}
                            >
                              <i className="bi bi-x-lg me-1" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted small">Processed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject Request Modal with Remarks */}
      {rejectTarget && (
        <div
          className="elms-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-modal-title"
          onClick={() => !processingId && setRejectTarget(null)}
        >
          <div
            className="elms-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-light">
              <h3 id="reject-modal-title" className="h6 mb-0 fw-bold text-danger">
                Reject Leave Request
              </h3>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => !processingId && setRejectTarget(null)}
              />
            </div>

            <form onSubmit={handleConfirmReject} noValidate>
              <div className="p-4">
                <div className="p-3 rounded bg-light border small mb-3">
                  <div className="fw-bold text-dark">
                    {rejectTarget.employeeName} ({rejectTarget.employeeId})
                  </div>
                  <div className="text-muted">
                    {formatLeaveType(rejectTarget.leaveType)} ·{' '}
                    {formatDate(rejectTarget.startDate)} to{' '}
                    {formatDate(rejectTarget.endDate)} ({rejectTarget.numberOfDays}{' '}
                    days)
                  </div>
                </div>

                <label
                  htmlFor="rejection-remarks-input"
                  className="form-label fw-semibold small"
                >
                  Rejection Remarks <span className="text-danger">*</span>
                </label>
                <textarea
                  id="rejection-remarks-input"
                  rows={4}
                  maxLength={500}
                  className={`form-control ${remarksError ? 'is-invalid' : ''}`}
                  placeholder="Provide a clear reason for rejecting this leave request..."
                  value={rejectionRemarks}
                  onChange={(e) => {
                    setRejectionRemarks(e.target.value);
                    if (remarksError) setRemarksError('');
                  }}
                  disabled={Boolean(processingId)}
                />
                {remarksError && (
                  <div className="invalid-feedback">{remarksError}</div>
                )}
              </div>

              <div className="px-4 py-3 border-top bg-light d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-light border btn-sm"
                  onClick={() => setRejectTarget(null)}
                  disabled={Boolean(processingId)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-danger btn-sm"
                  disabled={Boolean(processingId)}
                >
                  {processingId === rejectTarget.id ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-1"
                        aria-hidden="true"
                      />
                      Rejecting...
                    </>
                  ) : (
                    'Confirm Rejection'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Details Modal */}
      {employeeModal.open && (
        <div
          className="elms-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="employee-detail-modal-title"
          onClick={() =>
            setEmployeeModal((prev) => ({ ...prev, open: false }))
          }
        >
          <div
            className="elms-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-light">
              <h3 id="employee-detail-modal-title" className="h6 mb-0 fw-bold">
                Employee Details
              </h3>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() =>
                  setEmployeeModal((prev) => ({ ...prev, open: false }))
                }
              />
            </div>

            <div className="p-4">
              {employeeModal.loading ? (
                <LoadingSpinner message="Loading employee profile..." size="sm" />
              ) : (
                <>
                  {employeeModal.error && (
                    <ErrorAlert error={employeeModal.error} />
                  )}

                  {(() => {
                    const emp = employeeModal.employee;
                    const req = employeeModal.fallbackRequest;
                    const name = emp?.name || req?.employeeName || '—';
                    const empId = emp?.employeeId || req?.employeeId || '—';
                    const email = emp?.email || req?.employeeEmail || '—';
                    const dept = emp?.department || req?.department || '—';
                    const desig = emp?.designation || req?.designation || '—';

                    return (
                      <div className="row g-3 small">
                        <div className="col-6">
                          <div className="text-muted">Employee ID</div>
                          <div className="fw-semibold text-dark">{empId}</div>
                        </div>
                        <div className="col-6">
                          <div className="text-muted">Full Name</div>
                          <div className="fw-semibold text-dark">{name}</div>
                        </div>
                        <div className="col-12">
                          <div className="text-muted">Email</div>
                          <div className="fw-semibold text-dark">{email}</div>
                        </div>
                        <div className="col-6">
                          <div className="text-muted">Department</div>
                          <div className="fw-semibold text-dark">{dept}</div>
                        </div>
                        <div className="col-6">
                          <div className="text-muted">Designation</div>
                          <div className="fw-semibold text-dark">{desig}</div>
                        </div>

                        {emp && (
                          <div className="col-12 pt-2 border-top">
                            <div className="text-muted mb-2 fw-semibold">
                              Available Leave Balances
                            </div>
                            <div className="row g-2 text-center">
                              <div className="col-3">
                                <div className="p-2 rounded bg-light border">
                                  <div className="text-muted">Total</div>
                                  <div className="fw-bold tabular-nums">
                                    {emp.totalLeaveBalance}
                                  </div>
                                </div>
                              </div>
                              <div className="col-3">
                                <div className="p-2 rounded bg-light border">
                                  <div className="text-muted">Casual</div>
                                  <div className="fw-bold tabular-nums">
                                    {emp.casualLeaveBalance}
                                  </div>
                                </div>
                              </div>
                              <div className="col-3">
                                <div className="p-2 rounded bg-light border">
                                  <div className="text-muted">Sick</div>
                                  <div className="fw-bold tabular-nums">
                                    {emp.sickLeaveBalance}
                                  </div>
                                </div>
                              </div>
                              <div className="col-3">
                                <div className="p-2 rounded bg-light border">
                                  <div className="text-muted">Earned</div>
                                  <div className="fw-bold tabular-nums">
                                    {emp.earnedLeaveBalance}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </>
              )}
            </div>

            <div className="px-4 py-3 border-top bg-light text-end">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setEmployeeModal((prev) => ({ ...prev, open: false }))
                }
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
