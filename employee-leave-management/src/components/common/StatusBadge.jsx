import { LEAVE_STATUSES, normalizeLeaveStatus } from '../../utils/formatters';

const STATUS_META = {
  [LEAVE_STATUSES.PENDING]: {
    label: 'Pending',
    className: 'elms-status-pending',
    icon: 'bi-clock-history',
  },
  [LEAVE_STATUSES.APPROVED]: {
    label: 'Approved',
    className: 'elms-status-approved',
    icon: 'bi-check-circle-fill',
  },
  [LEAVE_STATUSES.REJECTED]: {
    label: 'Rejected',
    className: 'elms-status-rejected',
    icon: 'bi-x-circle-fill',
  },
};

export default function StatusBadge({ status }) {
  const normalized = normalizeLeaveStatus(status);
  const meta = STATUS_META[normalized] || STATUS_META[LEAVE_STATUSES.PENDING];

  return (
    <span className={`elms-status-badge ${meta.className}`}>
      <i className={`bi ${meta.icon}`} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
