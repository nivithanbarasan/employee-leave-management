
import { API_ENDPOINTS } from '../config/apiConfig';
import { toNumber } from '../utils/formatters';
import apiClient from './apiClient';
import { mapEmployeeProfile, mapLeaveRequest } from './employeeService';

const adminService = {
  /**
   * Fetches Admin Dashboard overview statistics.
   */
  async getDashboard() {
    const response = await apiClient.get(API_ENDPOINTS.ADMIN.DASHBOARD);
    const data = response.data || {};

    const recentRaw = Array.isArray(data.recentRequests)
      ? data.recentRequests
      : Array.isArray(data.pendingLeaveRequestsList)
        ? data.pendingLeaveRequestsList
        : [];

    return {
      totalEmployees: toNumber(data.totalEmployees ?? data.employeeCount, 0),

      // Backend response field names
      totalLeaveRequests: toNumber(
        data.totalLeaves ?? data.totalLeaveRequests ?? data.totalRequests,
        0
      ),

      pendingRequests: toNumber(
        data.pendingLeaves ??
        data.pendingRequests ??
        data.pendingLeaveRequests ??
        data.pendingCount,
        0
      ),

      approvedRequests: toNumber(
        data.approvedLeaves ??
        data.approvedRequests ??
        data.approvedLeaveRequests ??
        data.approvedCount,
        0
      ),

      rejectedRequests: toNumber(
        data.rejectedLeaves ??
        data.rejectedRequests ??
        data.rejectedLeaveRequests ??
        data.rejectedCount,
        0
      ),

      recentRequests: recentRaw.map(mapLeaveRequest),
    };
  },

  async getAllLeaveRequests(params = {}) {
    const response = await apiClient.get(API_ENDPOINTS.ADMIN.LEAVES, { params });

    const list = Array.isArray(response.data)
      ? response.data
      : response.data?.content || response.data?.leaves || [];

    return list.map(mapLeaveRequest);
  },

  async approveLeaveRequest(leaveId) {
    const response = await apiClient.put(
      API_ENDPOINTS.ADMIN.APPROVE_LEAVE(leaveId)
    );

    return mapLeaveRequest(response.data);
  },

  async rejectLeaveRequest(leaveId, rejectionRemarks) {
    const response = await apiClient.put(
      API_ENDPOINTS.ADMIN.REJECT_LEAVE(leaveId),
      { rejectionRemarks: rejectionRemarks.trim() }
    );

    return mapLeaveRequest(response.data);
  },

  async getAllEmployees(params = {}) {
    const response = await apiClient.get(API_ENDPOINTS.ADMIN.EMPLOYEES, {
      params,
    });

    const list = Array.isArray(response.data)
      ? response.data
      : response.data?.content || response.data?.employees || [];

    return list.map(mapEmployeeProfile);
  },
async createEmployee(employeeData) {
  const response = await apiClient.post(
    API_ENDPOINTS.ADMIN.EMPLOYEES,
    employeeData
  );

  return response.data;
},
  async getEmployeeById(employeeId) {
    const response = await apiClient.get(
      API_ENDPOINTS.ADMIN.EMPLOYEE_BY_ID(employeeId)
    );

    return mapEmployeeProfile(response.data);
  },

  async updateEmployeeLeaveBalance(
    employeeId,
    { casualLeaveBalance, sickLeaveBalance, earnedLeaveBalance }
  ) {
    const payload = {
      casualLeaveBalance: toNumber(casualLeaveBalance, 0),
      sickLeaveBalance: toNumber(sickLeaveBalance, 0),
      earnedLeaveBalance: toNumber(earnedLeaveBalance, 0),
    };

    const response = await apiClient.put(
      API_ENDPOINTS.ADMIN.UPDATE_LEAVE_BALANCE(employeeId),
      payload
    );

    return mapEmployeeProfile(response.data);
  },

  async getAdminLeaveCalendar(params = {}) {
    const response = await apiClient.get(API_ENDPOINTS.ADMIN.LEAVE_CALENDAR, {
      params,
    });

    const list = Array.isArray(response.data)
      ? response.data
      : response.data?.content || response.data?.leaves || [];

    return list.map(mapLeaveRequest);
  },
};

export default adminService;
