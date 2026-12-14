import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import employeeService from '../../services/employeeService';
import {
  calculateLeaveDays,
  LEAVE_TYPES,
  toIsoDateString,
} from '../../utils/formatters';

const INITIAL_FORM = {
  leaveType: 'CASUAL',
  startDate: '',
  endDate: '',
  reason: '',
};

export default function ApplyLeave() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [validationErrors, setValidationErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const [todayIso] = useState(() => toIsoDateString(new Date()));

  const requestedDays = useMemo(
    () => calculateLeaveDays(form.startDate, form.endDate),
    [form.startDate, form.endDate]
  );

  const validate = () => {
    const errors = {};
    if (!form.leaveType) {
      errors.leaveType = 'Please select a leave type.';
    }
    if (!form.startDate) {
      errors.startDate = 'Start date is required.';
    }
    if (!form.endDate) {
      errors.endDate = 'End date is required.';
    } else if (form.startDate && form.endDate < form.startDate) {
      errors.endDate = 'End date cannot be earlier than start date.';
    }

    const trimmedReason = form.reason.trim();
    if (!trimmedReason) {
      errors.reason = 'Please provide a reason for your leave request.';
    } else if (trimmedReason.length < 5) {
      errors.reason = 'Reason must be at least 5 characters.';
    } else if (trimmedReason.length > 500) {
      errors.reason = 'Reason cannot exceed 500 characters.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'startDate' && next.endDate && next.endDate < value) {
        next.endDate = value;
      }
      return next;
    });

    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError(null);
    if (successMessage) setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError(null);
    setSuccessMessage('');

    try {
      await employeeService.applyLeave(form);
      setSuccessMessage(
        'Your leave application has been submitted successfully and is pending approval.'
      );
      setForm(INITIAL_FORM);
    } catch (err) {
      setApiError(err);
      if (err?.fieldErrors && typeof err.fieldErrors === 'object') {
        setValidationErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Apply Leave">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-xl-7">
          <ErrorAlert error={apiError} onDismiss={() => setApiError(null)} />

          {successMessage && (
            <div
              className="alert alert-success d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 border shadow-sm"
              role="alert"
            >
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill fs-5" />
                <span>{successMessage}</span>
              </div>
              <Link
                to="/employee/leave-history"
                className="btn btn-sm btn-success flex-shrink-0"
              >
                View Leave History
              </Link>
            </div>
          )}

          <div className="elms-card p-4 p-md-5">
            <div className="mb-4 pb-3 border-bottom">
              <h2 className="h5 fw-bold text-dark mb-1">
                New Leave Application
              </h2>
              <p className="text-muted small mb-0">
                Complete the form below to submit a leave request for approval.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label
                  htmlFor="apply-leave-type"
                  className="form-label fw-semibold small"
                >
                  Leave Type <span className="text-danger">*</span>
                </label>
                <select
                  id="apply-leave-type"
                  name="leaveType"
                  className={`form-select ${
                    validationErrors.leaveType ? 'is-invalid' : ''
                  }`}
                  value={form.leaveType}
                  onChange={handleChange}
                  disabled={submitting}
                >
                  {LEAVE_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                {validationErrors.leaveType && (
                  <div className="invalid-feedback">
                    {validationErrors.leaveType}
                  </div>
                )}
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label
                    htmlFor="apply-start-date"
                    className="form-label fw-semibold small"
                  >
                    Start Date <span className="text-danger">*</span>
                  </label>
                  <input
                    id="apply-start-date"
                    type="date"
                    name="startDate"
                    min={todayIso}
                    className={`form-control ${
                      validationErrors.startDate ? 'is-invalid' : ''
                    }`}
                    value={form.startDate}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                  {validationErrors.startDate && (
                    <div className="invalid-feedback">
                      {validationErrors.startDate}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="apply-end-date"
                    className="form-label fw-semibold small"
                  >
                    End Date <span className="text-danger">*</span>
                  </label>
                  <input
                    id="apply-end-date"
                    type="date"
                    name="endDate"
                    min={form.startDate || todayIso}
                    className={`form-control ${
                      validationErrors.endDate ? 'is-invalid' : ''
                    }`}
                    value={form.endDate}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                  {validationErrors.endDate && (
                    <div className="invalid-feedback">
                      {validationErrors.endDate}
                    </div>
                  )}
                </div>
              </div>

              {requestedDays > 0 && (
                <div className="alert alert-info py-2 px-3 small d-flex align-items-center justify-content-between mb-3">
                  <span>
                    <i className="bi bi-calendar-check me-2" />
                    Total Requested Duration:
                  </span>
                  <strong className="tabular-nums">
                    {requestedDays} {requestedDays === 1 ? 'Day' : 'Days'}
                  </strong>
                </div>
              )}

              <div className="mb-4">
                <label
                  htmlFor="apply-reason"
                  className="form-label fw-semibold small"
                >
                  Reason for Leave <span className="text-danger">*</span>
                </label>
                <textarea
                  id="apply-reason"
                  name="reason"
                  rows={4}
                  maxLength={500}
                  className={`form-control ${
                    validationErrors.reason ? 'is-invalid' : ''
                  }`}
                  placeholder="Briefly explain the reason for your leave request..."
                  value={form.reason}
                  onChange={handleChange}
                  disabled={submitting}
                />
                <div className="d-flex justify-content-between mt-1">
                  {validationErrors.reason ? (
                    <div className="text-danger small">
                      {validationErrors.reason}
                    </div>
                  ) : (
                    <span className="text-muted small">
                      Minimum 5 characters
                    </span>
                  )}
                  <span className="text-muted small tabular-nums">
                    {form.reason.length}/500
                  </span>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-light border"
                  onClick={() => {
                    setForm(INITIAL_FORM);
                    setValidationErrors({});
                    setApiError(null);
                  }}
                  disabled={submitting}
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className="btn btn-primary px-4 fw-semibold d-inline-flex align-items-center gap-2"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        aria-hidden="true"
                      />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send" />
                      <span>Submit Leave Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
