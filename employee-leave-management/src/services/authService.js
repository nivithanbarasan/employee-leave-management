
import { API_ENDPOINTS } from '../config/apiConfig';
import { normalizeRole } from '../utils/formatters';
import apiClient, { setAuthToken } from './apiClient';

function mapUserPayload(raw) {
  if (!raw) return null;

  const userSource = raw.user || raw;
  const role = normalizeRole(
    userSource.role,
    userSource.roles || userSource.authorities
  );

  return {
    id: userSource.id ?? userSource.userId ?? null,
    employeeId:
      userSource.employeeId ??
      userSource.employeeCode ??
      userSource.id ??
      '—',
    name: userSource.name || userSource.fullName || userSource.email || 'User',
    email: userSource.email || '',
    role,
    department: userSource.department || '—',
    designation: userSource.designation || '—',
  };
}

const authService = {
  async login({ email, password }) {
    setAuthToken(null);

    const response = await apiClient.post(
      API_ENDPOINTS.AUTH.LOGIN,
      {
        email: email.trim(),
        password,
      },
      {
        withCredentials: true,
      }
    );

    const data = response.data || {};
    const token = data.token || data.accessToken || data.jwt || null;

    if (token) {
      setAuthToken(token);
    }

    return {
      token,
      user: mapUserPayload(data),
    };
  },

  async logout() {
    try {
      await apiClient.post(
        API_ENDPOINTS.AUTH.LOGOUT,
        {},
        { withCredentials: true }
      );
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setAuthToken(null);
    }
  },

  async getCurrentUser() {
    const response = await apiClient.get(
      API_ENDPOINTS.AUTH.ME,
      { withCredentials: true }
    );

    return mapUserPayload(response.data);
  },
};

export default authService;
