import { API_ENDPOINTS } from '../config/apiConfig';
import {
  calculateLeaveDays,
  normalizeLeaveStatus,
  normalizeLeaveTypeCode,
  toNumber,
} from '../utils/formatters';
import apiClient from './apiClient';

export function mapLeaveRequest(item) {
  if (!item) return null;
  const startDate = item.startDate || item.fromDate || '';
  const endDate = item.endDate || item.toDate || '';
  const days =
    item.numberOfDays ??
    item.days ??
    item.totalDays ??
    calculateLeaveDays(startDate, endDate);

  return {
    id: item.id ?? item.leaveId,
    employeeId: item.employeeId ?? item.employeeCode ?? item.employee?.employeeId ?? '—',
    employeeDbId: item.employeeDbId ?? item.employee?.id ?? null,
    employeeName:
      item.employeeName || item.employee?.name || item.employee?.fullName || '—',
    employeeEmail: item.employeeEmail || item.employee?.email || '—',
    department: item.department || item.employee?.department || '—',
    designation: item.designation || item.employee?.designation || '—',
    leaveType: normalizeLeaveTypeCode(item.leaveType || item.type),
    startDate,
    endDate,
    numberOfDays: toNumber(days, 0),
    reason: item.reason || '',
    status: normalizeLeaveStatus(item.status),
    rejectionRemarks:
      item.rejectionRemarks || item.adminRemarks || item.remarks || '',
    appliedAt: item.appliedAt || item.createdAt || '',
  };
}

export function mapEmployeeProfile(data) {
  if (!data) return null;
  const casualLeave = toNumber(
    data.casualLeaveBalance ?? data.availableCasualLeave ?? data.casualLeave,
    0
  );
  const sickLeave = toNumber(
    data.sickLeaveBalance ?? data.availableSickLeave ?? data.sickLeave,
    0
  );
  const earnedLeave = toNumber(
    data.earnedLeaveBalance ?? data.availableEarnedLeave ?? data.earnedLeave,
    0
  );
  const totalBalance =
    data.totalLeaveBalance !== undefined && data.totalLeaveBalance !== null
      ? toNumber(data.totalLeaveBalance, 0)
      : casualLeave + sickLeave + earnedLeave;

  return {
    id: data.id ?? data.userId ?? null,
    employeeId: data.employeeId ?? data.employeeCode ?? data.id ?? '—',
    name: data.name || data.fullName || '—',
    email: data.email || '—',
    department: data.department || '—',
    designation: data.designation || '—',
    role: data.role || 'EMPLOYEE',
    casualLeaveBalance: casualLeave,
    sickLeaveBalance: sickLeave,
    earnedLeaveBalance: earnedLeave,
    totalLeaveBalance: totalBalance,
  };
}

const employeeService = {
  /**
   * Fetches Employee Dashboard summary (profile, balances, and request counts).
   */
  async getDashboard() {
    const response = await apiClient.get(API_ENDPOINTS.EMPLOYEE.DASHBOARD);
    const data = response.data || {};

    const profileSource = data.employee || data.profile || data;
    const balanceSource = data.leaveBalance || data.balances || data;

    const casualLeave = toNumber(
      balanceSource.availableCasualLeave ??
        balanceSource.casualLeaveBalance ??
        balanceSource.casualLeave,
      0
    );
    const sickLeave = toNumber(
      balanceSource.availableSickLeave ??
        balanceSource.sickLeaveBalance ??
        balanceSource.sickLeave,
      0
    );
    const earnedLeave = toNumber(
      balanceSource.availableEarnedLeave ??
        balanceSource.earnedLeaveBalance ??
        balanceSource.earnedLeave,
      0
    );
    const totalLeaveBalance =
      balanceSource.totalLeaveBalance !== undefined &&
      balanceSource.totalLeaveBalance !== null
        ? toNumber(balanceSource.totalLeaveBalance, 0)
        : casualLeave + sickLeave + earnedLeave;

    const recentRequestsRaw = Array.isArray(data.recentRequests)
      ? data.recentRequests
      : Array.isArray(data.leaveRequests)
        ? data.leaveRequests
        : [];

    return {
      profile: mapEmployeeProfile(profileSource),
      totalLeaveBalance,
      availableCasualLeave: casualLeave,
      availableSickLeave: sickLeave,
      availableEarnedLeave: earnedLeave,
      pendingRequests: toNumber(
        data.pendingRequests ?? data.pendingLeaveRequests ?? data.pendingCount,
        0
      ),
      approvedRequests: toNumber(
        data.approvedRequests ?? data.approvedLeaveRequests ?? data.approvedCount,
        0
      ),
      rejectedRequests: toNumber(
        data.rejectedRequests ?? data.rejectedLeaveRequests ?? data.rejectedCount,
        0
      ),
      recentRequests: recentRequestsRaw.map(mapLeaveRequest),
    };
  },

  /**
   * Fetches the authenticated employee's full profile.
   */
  async getProfile() {
    const response = await apiClient.get(API_ENDPOINTS.EMPLOYEE.PROFILE);
    return mapEmployeeProfile(response.data);
  },

  /**
   * Submits a new leave application.
   */
  async applyLeave({ leaveType, startDate, endDate, reason }) {
    const payload = {
      leaveType,
      startDate,
      endDate,
      reason: reason.trim(),
    };
    const response = await apiClient.post(API_ENDPOINTS.EMPLOYEE.LEAVES, payload);
    return mapLeaveRequest(response.data);
  },

  /**
   * Fetches the authenticated employee's leave history.
   */
  async getLeaveHistory(params = {}) {
    const response = await apiClient.get(API_ENDPOINTS.EMPLOYEE.LEAVES, {
      params,
    });
    const list = Array.isArray(response.data)
      ? response.data
      : response.data?.content || response.data?.leaves || [];
    return list.map(mapLeaveRequest);
  },

  /**
   * Fetches the employee's leave requests for calendar view.
   */
  async getLeaveCalendar(params = {}) {
    const response = await apiClient.get(API_ENDPOINTS.EMPLOYEE.LEAVE_CALENDAR, {
      params,
    });
    const list = Array.isArray(response.data)
      ? response.data
      : response.data?.content || response.data?.leaves || [];
    return list.map(mapLeaveRequest);
  },
};

export default employeeService;
