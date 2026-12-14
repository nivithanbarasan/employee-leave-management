/**
 * Centralized API configuration.
 * Uses Vite environment variable VITE_API_BASE_URL with a default fallback
 * to the local Spring Boot REST API server.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ||
  'https://employee-leave-management-3-lgqh.onrender.com/api';

export const API_TIMEOUT_MS = 15000;

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  EMPLOYEE: {
    PROFILE: '/employee/profile',
    DASHBOARD: '/employee/dashboard',
    LEAVES: '/employee/leaves',
    LEAVE_CALENDAR: '/employee/leaves/calendar',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    LEAVES: '/admin/leaves',
    APPROVE_LEAVE: (leaveId) => `/admin/leaves/${leaveId}/approve`,
    REJECT_LEAVE: (leaveId) => `/admin/leaves/${leaveId}/reject`,
    EMPLOYEES: '/admin/employees',
    EMPLOYEE_BY_ID: (employeeId) => `/admin/employees/${employeeId}`,
    UPDATE_LEAVE_BALANCE: (employeeId) =>
      `/admin/employees/${employeeId}/leave-balance`,
    LEAVE_CALENDAR: '/admin/leaves/calendar',
  },
};

