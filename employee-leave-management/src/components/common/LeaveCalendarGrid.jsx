import { useMemo, useState } from 'react';
import {
  formatDate,
  formatLeaveType,
  LEAVE_STATUSES,
  normalizeLeaveStatus,
  parseLocalDate,
  toIsoDateString,
} from '../../utils/formatters';
import StatusBadge from './StatusBadge';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_VISIBLE_EVENTS = 3;

export default function LeaveCalendarGrid({
  leaves = [],
  showEmployeeInfo = false,
}) {
  const [todayIso] = useState(() => toIsoDateString(new Date()));
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [selectedDayEvents, setSelectedDayEvents] = useState(null);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = firstDayOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    const days = [];
    for (let i = 0; i < 42; i += 1) {
      const date = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + i
      );
      days.push({
        date,
        iso: toIsoDateString(date),
        isCurrentMonth: date.getMonth() === month,
        isToday: toIsoDateString(date) === todayIso,
      });
    }
    return days;
  }, [currentMonth, todayIso]);

  const eventsByDay = useMemo(() => {
    const map = new Map();
    for (const day of calendarDays) {
      map.set(day.iso, []);
    }

    for (const leave of leaves) {
      const start = parseLocalDate(leave.startDate);
      const end = parseLocalDate(leave.endDate) || start;
      if (!start || !end) continue;

      for (const day of calendarDays) {
        if (day.date >= start && day.date <= end) {
          map.get(day.iso).push(leave);
        }
      }
    }
    return map;
  }, [calendarDays, leaves]);

  const monthLabel = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const goToPreviousMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const goToNextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const getEventStatusClass = (status) => {
    const normalized = normalizeLeaveStatus(status);
    if (normalized === LEAVE_STATUSES.APPROVED) return 'status-approved';
    if (normalized === LEAVE_STATUSES.REJECTED) return 'status-rejected';
    return 'status-pending';
  };

  return (
    <>
      <div className="elms-card p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={goToPreviousMonth}
              aria-label="Previous month"
            >
              <i className="bi bi-chevron-left" />
            </button>
            <h2 className="h5 mb-0 fw-bold text-dark px-2">{monthLabel}</h2>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={goToNextMonth}
              aria-label="Next month"
            >
              <i className="bi bi-chevron-right" />
            </button>
            <button
              type="button"
              className="btn btn-light border btn-sm ms-1"
              onClick={goToToday}
            >
              Today
            </button>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3 small">
            <span className="d-inline-flex align-items-center gap-1">
              <span
                className="rounded-circle d-inline-block"
                style={{ width: 10, height: 10, backgroundColor: '#16a34a' }}
              />
              Approved
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <span
                className="rounded-circle d-inline-block"
                style={{ width: 10, height: 10, backgroundColor: '#d97706' }}
              />
              Pending
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <span
                className="rounded-circle d-inline-block"
                style={{ width: 10, height: 10, backgroundColor: '#dc2626' }}
              />
              Rejected
            </span>
          </div>
        </div>

        <div className="elms-calendar-grid">
          {WEEKDAYS.map((day) => (
            <div key={day} className="elms-calendar-weekday">
              {day}
            </div>
          ))}

          {calendarDays.map((day) => {
            const dayEvents = eventsByDay.get(day.iso) || [];
            const visibleEvents = dayEvents.slice(0, MAX_VISIBLE_EVENTS);
            const hiddenCount = dayEvents.length - visibleEvents.length;

            return (
              <div
                key={day.iso}
                className={`elms-calendar-cell ${
                  day.isCurrentMonth ? '' : 'outside-month'
                } ${day.isToday ? 'is-today' : ''}`}
              >
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <span className="elms-calendar-day-num">
                    {day.date.getDate()}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="badge bg-light text-secondary border rounded-pill" style={{ fontSize: '0.65rem' }}>
                      {dayEvents.length}
                    </span>
                  )}
                </div>

                {visibleEvents.map((event) => {
                  const title = showEmployeeInfo
                    ? `${event.employeeName} · ${formatLeaveType(event.leaveType)}`
                    : formatLeaveType(event.leaveType);

                  return (
                    <button
                      key={`${day.iso}-${event.id}`}
                      type="button"
                      className={`elms-calendar-event ${getEventStatusClass(
                        event.status
                      )}`}
                      title={title}
                      onClick={() => setSelectedLeave(event)}
                    >
                      {title}
                    </button>
                  );
                })}

                {hiddenCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-start text-decoration-none fw-semibold"
                    style={{ fontSize: '0.72rem' }}
                    onClick={() =>
                      setSelectedDayEvents({
                        dateLabel: formatDate(day.iso),
                        events: dayEvents,
                      })
                    }
                  >
                    +{hiddenCount} more
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Single Leave Event Details Modal */}
      {selectedLeave && (
        <div
          className="elms-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-detail-modal-title"
          onClick={() => setSelectedLeave(null)}
        >
          <div
            className="elms-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-light">
              <h3 id="leave-detail-modal-title" className="h6 mb-0 fw-bold">
                Leave Request Details
              </h3>
              <button
                type="button"
                className="btn-close"
                aria-label="Close modal"
                onClick={() => setSelectedLeave(null)}
              />
            </div>

            <div className="p-4">
              {showEmployeeInfo && (
                <div className="mb-3 pb-3 border-bottom">
                  <div className="fw-bold text-dark">
                    {selectedLeave.employeeName}
                  </div>
                  <div className="small text-muted">
                    {selectedLeave.employeeId} · {selectedLeave.department}
                  </div>
                </div>
              )}

              <div className="row g-3 small">
                <div className="col-6">
                  <div className="text-muted">Leave Type</div>
                  <div className="fw-semibold">
                    {formatLeaveType(selectedLeave.leaveType)}
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-muted">Status</div>
                  <div className="mt-1">
                    <StatusBadge status={selectedLeave.status} />
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-muted">Start Date</div>
                  <div className="fw-semibold">
                    {formatDate(selectedLeave.startDate)}
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-muted">End Date</div>
                  <div className="fw-semibold">
                    {formatDate(selectedLeave.endDate)}
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-muted">Duration</div>
                  <div className="fw-semibold">
                    {selectedLeave.numberOfDays}{' '}
                    {selectedLeave.numberOfDays === 1 ? 'Day' : 'Days'}
                  </div>
                </div>
                <div className="col-12">
                  <div className="text-muted">Reason</div>
                  <div className="p-2 rounded bg-light border mt-1">
                    {selectedLeave.reason || '—'}
                  </div>
                </div>
                {selectedLeave.rejectionRemarks && (
                  <div className="col-12">
                    <div className="text-danger fw-semibold">
                      Rejection Remarks
                    </div>
                    <div className="p-2 rounded bg-danger-subtle text-danger-emphasis border border-danger-subtle mt-1">
                      {selectedLeave.rejectionRemarks}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-4 py-3 border-top bg-light text-end">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedLeave(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Day Overflow Modal */}
      {selectedDayEvents && (
        <div
          className="elms-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedDayEvents(null)}
        >
          <div
            className="elms-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-light">
              <h3 className="h6 mb-0 fw-bold">
                Leave Requests on {selectedDayEvents.dateLabel}
              </h3>
              <button
                type="button"
                className="btn-close"
                aria-label="Close modal"
                onClick={() => setSelectedDayEvents(null)}
              />
            </div>

            <div className="p-3 d-flex flex-column gap-2" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {selectedDayEvents.events.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  className="btn btn-light border text-start p-3 d-flex align-items-center justify-content-between gap-2"
                  onClick={() => {
                    setSelectedDayEvents(null);
                    setSelectedLeave(event);
                  }}
                >
                  <div>
                    {showEmployeeInfo && (
                      <div className="fw-bold text-dark small">
                        {event.employeeName}
                      </div>
                    )}
                    <div className="small text-secondary">
                      {formatLeaveType(event.leaveType)} ({formatDate(event.startDate)} – {formatDate(event.endDate)})
                    </div>
                  </div>
                  <StatusBadge status={event.status} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
