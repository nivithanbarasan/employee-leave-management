export const ROLES = {
  ADMIN: 'ADMIN',
  EMPLOYEE: 'EMPLOYEE',
};

export const LEAVE_TYPES = [
  { value: 'CASUAL', label: 'Casual Leave' },
  { value: 'SICK', label: 'Sick Leave' },
  { value: 'EARNED', label: 'Earned Leave' },
];

export const LEAVE_STATUSES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

/**
 * Normalizes backend role strings (e.g. "ROLE_ADMIN", "Admin", ["ROLE_EMPLOYEE"])
 * into canonical ROLES constants.
 */
export function normalizeRole(rawRole, rolesArray) {
  let candidate = rawRole;
  if (!candidate && Array.isArray(rolesArray) && rolesArray.length > 0) {
    const first = rolesArray[0];
    candidate = typeof first === 'string' ? first : first?.authority || first?.name;
  }
  if (!candidate) return null;

  const upper = String(candidate).toUpperCase().replace(/^ROLE_/, '');
  if (upper === 'ADMIN') return ROLES.ADMIN;
  if (upper === 'EMPLOYEE' || upper === 'USER') return ROLES.EMPLOYEE;
  return upper;
}

/**
 * Normalizes leave status strings to PENDING / APPROVED / REJECTED.
 */
export function normalizeLeaveStatus(status) {
  const upper = String(status || 'PENDING').toUpperCase();
  if (upper.includes('APPROV')) return LEAVE_STATUSES.APPROVED;
  if (upper.includes('REJECT')) return LEAVE_STATUSES.REJECTED;
  return LEAVE_STATUSES.PENDING;
}

/**
 * Formats leave type code into a readable label.
 */
export function formatLeaveType(type) {
  if (!type) return '—';
  const upper = String(type).toUpperCase();
  if (upper.includes('CASUAL')) return 'Casual Leave';
  if (upper.includes('SICK')) return 'Sick Leave';
  if (upper.includes('EARNED') || upper.includes('ANNUAL') || upper.includes('PRIVILEGE')) {
    return 'Earned Leave';
  }
  return type;
}

/**
 * Normalizes leave type code for filtering/comparisons.
 */
export function normalizeLeaveTypeCode(type) {
  const upper = String(type || '').toUpperCase();
  if (upper.includes('CASUAL')) return 'CASUAL';
  if (upper.includes('SICK')) return 'SICK';
  if (upper.includes('EARNED')) return 'EARNED';
  return upper;
}

/**
 * Formats an ISO date string (YYYY-MM-DD or timestamp) for display.
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return String(dateStr);
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Parses YYYY-MM-DD or ISO datetime string into a local Date at midnight without timezone shift.
 */
export function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  if (dateStr instanceof Date) {
    return new Date(dateStr.getFullYear(), dateStr.getMonth(), dateStr.getDate());
  }
  const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Formats a Date object as YYYY-MM-DD.
 */
export function toIsoDateString(date) {
  const d = parseLocalDate(date);
  if (!d) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculates inclusive calendar days between startDate and endDate.
 */
export function calculateLeaveDays(startDate, endDate) {
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  if (!start || !end || end < start) return 0;
  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * Extracts a safe numeric value.
 */
export function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Returns initials for avatar badges.
 */
export function getInitials(name) {
  if (!name) return 'U';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
