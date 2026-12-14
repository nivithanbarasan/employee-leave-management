import axios from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS } from '../config/apiConfig';

/**
 * In-memory token store (avoids localStorage per security & project requirements).
 */
let authToken = null;
let unauthorizedHandler = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export function getAuthToken() {
  return authToken;
}

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && unauthorizedHandler) {
      const requestUrl = error.config?.url || '';
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/me')) {
        unauthorizedHandler();
      }
    }
    return Promise.reject(normalizeApiError(error));
  }
);

/**
 * Normalizes Axios errors into a consistent shape for UI components.
 */
export function normalizeApiError(error) {
  if (error?.isNormalizedApiError) {
    return error;
  }

  // Network error or backend server unreachable / connection refused / timeout
  if (!error?.response) {
    const isTimeout = error?.code === 'ECONNABORTED';
    return {
      isNormalizedApiError: true,
      isBackendUnavailable: true,
      status: 0,
      message: isTimeout
        ? `Request timed out while contacting the backend server (${API_BASE_URL}). Please ensure the Spring Boot API is running and try again.`
        : `Unable to connect to the backend server (${API_BASE_URL}). Please verify that the Spring Boot server is running and CORS is enabled.`,
      fieldErrors: {},
    };
  }

  const { status, data } = error.response;
  const backendMessage =
    data?.message ||
    data?.error ||
    (typeof data === 'string' && data.trim().length > 0 ? data : null);

  let fallbackMessage = 'An unexpected error occurred while processing your request.';
  if (status === 400) fallbackMessage = 'Please check your input and try again.';
  else if (status === 401) fallbackMessage = 'Invalid credentials or your session has expired.';
  else if (status === 403) fallbackMessage = 'You do not have permission to perform this action.';
  else if (status === 404) fallbackMessage = 'The requested resource or endpoint was not found on the server.';
  else if (status >= 500) fallbackMessage = 'The Spring Boot backend encountered an internal server error.';

  return {
    isNormalizedApiError: true,
    isBackendUnavailable: status >= 502 && status <= 504,
    status,
    message: backendMessage || fallbackMessage,
    fieldErrors: data?.fieldErrors || data?.errors || {},
  };
}

export default apiClient;
