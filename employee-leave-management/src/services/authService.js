import { API_ENDPOINTS } from '../config/apiConfig';
import { normalizeRole } from '../utils/formatters';
import apiClient, { setAuthToken } from './apiClient';

function mapUserPayload(raw) {
  if (!raw) return null;
  const userSource = raw.user || raw;
  const role = normalizeRole(userSource.role, userSource.roles || userSource.authorities);

  return {
    id: userSource.id ?? userSource.userId ?? null,
    employeeId: userSource.employeeId ?? userSource.employeeCode ?? userSource.id ?? '—',
    name: userSource.name || userSource.fullName || userSource.email || 'User',
    email: userSource.email || '',
    role,
    department: userSource.department || '—',
    designation: userSource.designation || '—',
  };
}

const authService = {
  /**
   * Authenticates an Employee or Admin against the Spring Boot REST API.
   * Supports both JWT token responses and cookie-based sessions.
   */
  async login({ email, password }) {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, {
      email: email.trim(),
      password,
    });
    const data = response.data || {};
    const token = data.token || data.accessToken || data.jwt || null;

    if (token) {
      setAuthToken(token);
    }

    const user = mapUserPayload(data);
    return { token, user };
  },

  /**
   * Logs out from the Spring Boot backend (if session-based) and clears token.
   */
  async logout() {
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Clear client-side session even if server logout endpoint is stateless or unreachable
    } finally {
      setAuthToken(null);
    }
  },

  /**
   * Fetches currently authenticated user from active backend session/token.
   */
  async getCurrentUser() {
    const response = await apiClient.get(API_ENDPOINTS.AUTH.ME);
    return mapUserPayload(response.data);
  },
};

export default authService;
